import { NextResponse } from 'next/server';
import { db, createLead, metrics } from '@/lib/store';
import { leadCreateSchema } from '@/lib/schemas';
import { listLeadsAndCompanies, createLeadSupabase, supabaseConfigured } from '@/lib/supabase';

export async function GET() {
  if (supabaseConfigured()) {
    try {
      const live = await listLeadsAndCompanies();
      if (live) return NextResponse.json({ ...live, metrics: metrics(live.leads, true), mode: 'supabase' });
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'supabase read failed' }, { status: 502 });
    }
  }
  return NextResponse.json({ leads: db.leads, companies: db.companies, metrics: metrics(), mode: 'demo-synthetic' });
}
export async function POST(req: Request) {
  const parsed = leadCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  if (supabaseConfigured()) {
    try {
      const live = await createLeadSupabase(parsed.data);
      if (live) return NextResponse.json({ ...live, mode: 'supabase' }, { status: 201 });
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'supabase write failed' }, { status: 502 });
    }
  }
  return NextResponse.json({ ...createLead(parsed.data), mode: 'demo-synthetic' }, { status: 201 });
}
