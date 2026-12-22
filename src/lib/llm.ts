import { z } from 'zod';
import { generateOutreach, classifyReply, type Intent } from './engine';
import type { Company, Lead } from './types';

/**
 * OpenRouter LLM integration (server-side only).
 * OPENROUTER_API_KEY + OPENROUTER_MODEL (any OpenRouter model id, including
 * free-tier models ending in ":free"). Structured JSON output validated with
 * Zod; any failure falls back to deterministic demo generation, labelled.
 * The API key is sent only in the Authorization header and never logged.
 */
export function openRouterConfigured(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY);
}
const model = () => process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';

async function chatJson<T>(system: string, user: string, schema: z.ZodType<T>): Promise<T> {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'GTM Intelligence OS',
    },
    body: JSON.stringify({
      model: model(),
      messages: [
        { role: 'system', content: `${system}\nRespond with a single valid JSON object only, no markdown fences.` },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.4,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}`);
  const json: any = await res.json();
  const content: string = json?.choices?.[0]?.message?.content ?? '';
  const cleaned = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  return schema.parse(JSON.parse(cleaned));
}

const outreachSchema = z.object({ subject: z.string().min(1).optional(), body: z.string().min(10) });
export async function generateOutreachLLM(lead: Lead, company: Company, channel: 'email' | 'sms') {
  if (!openRouterConfigured()) {
    return { ...generateOutreach(lead, company, channel), provider: 'demo-deterministic' as const };
  }
  try {
    const out = await chatJson(
      'You write concise, personalized B2B outbound messages. Never invent facts about the prospect; use only provided context. Include an opt-out line.',
      JSON.stringify({
        channel, lead: { name: lead.name, title: lead.title },
        company: { name: company.name, industry: company.industry, size: company.size, fundingStage: company.fundingStage, techStack: company.techStack, description: company.description },
        output: channel === 'email' ? { subject: 'string', body: 'string' } : { body: 'string (<=320 chars, include STOP opt-out)' },
      }),
      outreachSchema,
    );
    return { ...out, provider: 'openrouter' as const, model: model() };
  } catch {
    return { ...generateOutreach(lead, company, channel), provider: 'demo-deterministic-fallback' as const };
  }
}

const intents = ['Interested', 'Not interested', 'Requesting information', 'Pricing inquiry', 'Meeting request', 'Objection', 'Follow-up later', 'Unsubscribe', 'Unknown'] as const;
const replySchema = z.object({ intent: z.enum(intents), nextAction: z.string().min(1), draft: z.string().min(1) });
export async function classifyReplyLLM(body: string): Promise<{ intent: Intent; nextAction: string; draft: string; provider: string; model?: string }> {
  if (!openRouterConfigured()) return { ...classifyReply(body), provider: 'demo-deterministic' };
  try {
    const out = await chatJson(
      'You are a sales reply assistant. Classify intent and draft a contextual reply. Draft only; a human approves before sending.',
      JSON.stringify({ message: body, allowedIntents: intents, output: { intent: 'one allowed intent', nextAction: 'string', draft: 'string' } }),
      replySchema,
    );
    return { ...out, provider: 'openrouter', model: model() };
  } catch {
    return { ...classifyReply(body), provider: 'demo-deterministic-fallback' };
  }
}
