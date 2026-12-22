import { NextResponse } from 'next/server';
import { db } from '@/lib/store';
import { outreachSchema } from '@/lib/schemas';
import { generateOutreachLLM } from '@/lib/llm';
export async function POST(req: Request) {
  const parsed = outreachSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const lead = db.leads.find(l => l.id === parsed.data.leadId);
  const company = lead && db.companies.find(c => c.id === lead.companyId);
  if (!lead || !company) return NextResponse.json({ error: 'lead not found' }, { status: 404 });
  if (!lead.consent) return NextResponse.json({ error: 'consent required before outreach' }, { status: 403 });
  const draft = await generateOutreachLLM(lead, company, parsed.data.channel);
  const msg = { id: `ms_${Date.now()}`, leadId: lead.id, channel: parsed.data.channel, ...draft, status: 'pending_approval' as const, createdAt: new Date().toISOString() };
  db.messages.push(msg);
  return NextResponse.json({ message: msg, note: 'Human approval required before any external send.' });
}
