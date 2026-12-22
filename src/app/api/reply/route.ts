import { NextResponse } from 'next/server';
import { replySchema } from '@/lib/schemas';
import { classifyReplyLLM } from '@/lib/llm';
export async function POST(req: Request) {
  const parsed = replySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  return NextResponse.json({ ...(await classifyReplyLLM(parsed.data.body)), note: 'Draft only — never auto-sent.' });
}
