import { NextResponse } from 'next/server';
import { db, createLead, metrics } from '@/lib/store';
import { leadCreateSchema } from '@/lib/schemas';
export async function GET() { return NextResponse.json({ leads: db.leads, companies: db.companies, metrics: metrics(), mode: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'supabase' : 'demo-synthetic' }); }
export async function POST(req: Request) {
  const parsed = leadCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  return NextResponse.json(createLead(parsed.data), { status: 201 });
}
