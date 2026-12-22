import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Company, Lead } from './types';

/**
 * Live Supabase data layer (server-side only).
 * Uses the service-role key when present (bypasses RLS for trusted server
 * routes), otherwise the anon key. When env is absent, callers fall back to
 * the clearly labelled in-memory demo store in ./store.
 * Keys are read from env only and never logged.
 */
export function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL &&
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
}

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }
  return client;
}

const ORG_NAME = 'GTM Intelligence OS (default workspace)';
let orgIdCache: string | null = null;

/** Resolve (or create) the default organization row required by FK constraints. */
export async function defaultOrgId(sb: SupabaseClient): Promise<string> {
  if (process.env.GTM_ORGANIZATION_ID) return process.env.GTM_ORGANIZATION_ID;
  if (orgIdCache) return orgIdCache;
  const { data: existing } = await sb.from('organizations').select('id,data').limit(50);
  const found = (existing ?? []).find((r: any) => r.data?.name === ORG_NAME);
  if (found) { orgIdCache = found.id; return found.id; }
  const { data, error } = await sb.from('organizations')
    .insert({ data: { name: ORG_NAME } }).select('id').single();
  if (error) throw new Error(`organization create failed: ${error.message}`);
  orgIdCache = data.id;
  return data.id;
}

type Row = { id: string; data: any; created_at: string };
const toLead = (r: Row): Lead => ({ ...r.data, id: r.id, createdAt: r.data.createdAt ?? r.created_at });
const toCompany = (r: Row): Company => ({ ...r.data, id: r.id });

export async function listLeadsAndCompanies(): Promise<{ leads: Lead[]; companies: Company[] } | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const orgId = await defaultOrgId(sb);
  const [{ data: leads, error: e1 }, { data: companies, error: e2 }] = await Promise.all([
    sb.from('leads').select('id,data,created_at').eq('organization_id', orgId).order('created_at', { ascending: false }).limit(500),
    sb.from('companies').select('id,data,created_at').eq('organization_id', orgId).limit(500),
  ]);
  if (e1) throw new Error(`leads read failed: ${e1.message}`);
  if (e2) throw new Error(`companies read failed: ${e2.message}`);
  return { leads: (leads ?? []).map(toLead), companies: (companies ?? []).map(toCompany) };
}

export async function createLeadSupabase(input: {
  name: string; email: string; title: string; companyName: string; source: string; consent: boolean;
}): Promise<{ lead: Lead; duplicate: boolean } | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const orgId = await defaultOrgId(sb);
  const { data: existing } = await sb.from('leads').select('id,data,created_at')
    .eq('organization_id', orgId).ilike('data->>email', input.email).limit(1);
  if (existing && existing.length) return { lead: toLead(existing[0]), duplicate: true };

  const { data: companies } = await sb.from('companies').select('id,data,created_at')
    .eq('organization_id', orgId).ilike('data->>name', input.companyName).limit(1);
  let company: Company;
  if (companies && companies.length) {
    company = toCompany(companies[0]);
  } else {
    const payload = { name: input.companyName, website: '', industry: 'unknown', size: 'unknown', location: 'unknown', fundingStage: 'unknown', techStack: [], description: '', synthetic: false };
    const { data, error } = await sb.from('companies')
      .insert({ organization_id: orgId, data: payload }).select('id,data,created_at').single();
    if (error) throw new Error(`company create failed: ${error.message}`);
    company = toCompany(data);
  }

  const leadData = {
    name: input.name, email: input.email, title: input.title, companyId: company.id,
    source: input.source, stage: 'New Lead', score: null, consent: input.consent,
    createdAt: new Date().toISOString(), synthetic: false,
  };
  const { data, error } = await sb.from('leads')
    .insert({ organization_id: orgId, data: leadData }).select('id,data,created_at').single();
  if (error) throw new Error(`lead create failed: ${error.message}`);
  const lead = toLead(data);
  await sb.from('activity_logs').insert({
    organization_id: orgId,
    data: { leadId: lead.id, type: 'lead_created', detail: `Captured via ${input.source}`, createdAt: lead.createdAt },
  });
  return { lead, duplicate: false };
}
