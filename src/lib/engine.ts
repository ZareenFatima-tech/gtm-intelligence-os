import type { Company, Lead, Signal } from './types';
import type { Icp } from './schemas';

/** Explainable ICP scoring. Deterministic; no invented data — unknown fields score 0 and are reported missing. */
export function scoreLead(lead: Lead, company: Company | undefined, icp: Icp) {
  const reasons: string[] = []; const missing: string[] = []; let score = 0;
  if (!company) return { score: 0, reasons, missing: ['company'] };
  const check = (label: string, value: string, list: string[], pts: number) => {
    if (!value || value === 'unknown') { missing.push(label); return; }
    if (list.length === 0) { score += Math.round(pts/2); return; }
    if (list.some(v => value.toLowerCase().includes(v.toLowerCase()))) { score += pts; reasons.push(`${label} match: ${value}`); }
  };
  check('industry', company.industry, icp.industries, 25);
  check('company size', company.size, icp.sizes, 15);
  check('funding stage', company.fundingStage, icp.fundingStages, 15);
  check('title', lead.title, icp.titles, 25);
  const techHits = company.techStack.filter(t => icp.technologies.some(x => t.toLowerCase() === x.toLowerCase()));
  if (icp.technologies.length && techHits.length) { score += 20; reasons.push(`tech match: ${techHits.join(', ')}`); }
  else if (!icp.technologies.length) score += 10;
  if (!company.techStack.length) missing.push('techStack');
  return { score: Math.min(100, score), reasons, missing };
}

export function enrichCompany(company: Company) {
  const missing = (['industry','size','location','fundingStage','description'] as const)
    .filter(k => !company[k] || company[k] === 'unknown');
  return {
    summary: company.description || 'unknown',
    likelyNeeds: company.industry.toLowerCase().includes('saas')
      ? ['pipeline generation','outbound personalization','follow-up consistency'] : ['lead qualification','sales visibility'],
    missing, confidence: missing.length === 0 ? 0.9 : Math.max(0.3, 0.9 - missing.length * 0.15),
    evidence: [company.website].filter(Boolean),
  };
}

export function generateOutreach(lead: Lead, company: Company, channel: 'email'|'sms') {
  const first = lead.name.split(' ')[0];
  if (channel === 'sms') return { body: `Hi ${first}, saw ${company.name} is growing in ${company.industry}. Open to a short chat on improving outbound pipeline? Reply STOP to opt out.` };
  return {
    subject: `${company.name} + faster qualified pipeline`,
    body: `Hi ${first},\n\nAs ${lead.title} at ${company.name} (${company.industry}, ${company.size}), teams like yours usually struggle with manual prospect research and inconsistent follow-ups.\n\nGTM Intelligence OS centralizes lead capture, enrichment, ICP scoring, and approval-gated outreach in one place.\n\nOpen to a 20-minute look this week?\n\n— Sent only after human approval. Unsubscribe anytime.`,
  };
}

export type Intent = 'Interested'|'Not interested'|'Requesting information'|'Pricing inquiry'|'Meeting request'|'Objection'|'Follow-up later'|'Unsubscribe'|'Unknown';
export function classifyReply(body: string): { intent: Intent; nextAction: string; draft: string } {
  const b = body.toLowerCase();
  const rules: [RegExp, Intent, string][] = [
    [/unsubscribe|stop|remove me/, 'Unsubscribe', 'Suppress contact immediately; do not reply with marketing.'],
    [/price|pricing|cost|how much/, 'Pricing inquiry', 'Send pricing overview after approval.'],
    [/meeting|call|book|calendar|demo/, 'Meeting request', 'Propose two time slots and create meeting.'],
    [/not interested|no thanks|pass/, 'Not interested', 'Close politely; move lead to Lost/nurture.'],
    [/later|next quarter|busy|follow up/, 'Follow-up later', 'Schedule follow-up sequence.'],
    [/send|info|details|deck|more/, 'Requesting information', 'Send requested information after approval.'],
    [/already|using|competitor|budget/, 'Objection', 'Acknowledge objection; offer comparison.'],
    [/interested|sounds good|yes|great/, 'Interested', 'Reply with next step and meeting options.'],
  ];
  for (const [re, intent, nextAction] of rules) if (re.test(b))
    return { intent, nextAction, draft: `Thanks for the reply. ${nextAction} Happy to help — what works best for you?` };
  return { intent: 'Unknown', nextAction: 'Human review required.', draft: 'Thanks for getting back to me — could you share a bit more so I can help?' };
}

export function signalRelevance(signal: Signal, company: Company, lead?: Lead) {
  let score = Math.round(signal.confidence * 60);
  if (signal.type === 'funding' || signal.type === 'hiring') score += 25;
  if (lead && ['Lost','New Lead'].includes(lead.stage)) score += 15;
  return { score: Math.min(100, score), suggestion: `Re-engage ${company.name}: ${signal.detail} (source: ${signal.source}, ${signal.date}). Approval required before outreach.` };
}

export function meetingBrief(lead: Lead, company: Company) {
  const e = enrichCompany(company);
  return [
    `# Meeting Brief — ${company.name}`, ``,
    `## Company summary`, e.summary,
    `## Prospect`, `${lead.name}, ${lead.title} (${lead.email})`,
    `## Likely pain points`, ...e.likelyNeeds.map(n => `- ${n}`),
    `## Discovery questions`, `- How do you capture and qualify leads today?`, `- Where do follow-ups break down?`, `- What would qualified pipeline growth unlock?`,
    `## Sources`, ...e.evidence.map(s => `- ${s}`),
    `## Confidence`, `${Math.round(e.confidence*100)}% (missing: ${e.missing.join(', ') || 'none'})`,
  ].join('\n');
}

export function followUpPlan(stage: string, attempts: number, maxAttempts = 4) {
  if (attempts >= maxAttempts) return { action: 'stop', reason: 'Maximum attempts reached' };
  if (stage === 'Engaged' || stage === 'Meeting Booked') return { action: 'stop', reason: 'Reply/meeting stops sequence' };
  return { action: 'schedule', delayDays: [2,4,7,10][attempts] ?? 10, reason: 'No response yet' };
}
