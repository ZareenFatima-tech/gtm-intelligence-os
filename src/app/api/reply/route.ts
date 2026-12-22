import { NextResponse } from 'next/server';
import { replySchema } from '@/lib/schemas';
import { classifyReply } from '@/lib/engine';
export async function POST(req: Request) {
  const parsed = replySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  return NextResponse.json({ ...classifyReply(parsed.data.body), note: 'Draft only — never auto-sent.' });
}
