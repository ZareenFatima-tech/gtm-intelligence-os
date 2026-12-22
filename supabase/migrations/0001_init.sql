-- GTM Intelligence OS schema. Apply with: supabase db push (or psql -f).
create extension if not exists pgcrypto;
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table organizations enable row level security;
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table users enable row level security;
create table if not exists organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table organization_members enable row level security;
create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table contacts enable row level security;
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table companies enable row level security;
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table leads enable row level security;
create table if not exists opportunities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table opportunities enable row level security;
create table if not exists lead_sources (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table lead_sources enable row level security;
create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table integrations enable row level security;
create table if not exists enrichment_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table enrichment_records enable row level security;
create table if not exists prospect_searches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table prospect_searches enable row level security;
create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table campaigns enable row level security;
create table if not exists campaign_recipients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table campaign_recipients enable row level security;
create table if not exists message_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table message_templates enable row level security;
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table messages enable row level security;
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table conversations enable row level security;
create table if not exists follow_up_sequences (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table follow_up_sequences enable row level security;
create table if not exists workflow_executions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table workflow_executions enable row level security;
create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table meetings enable row level security;
create table if not exists meeting_briefs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table meeting_briefs enable row level security;
create table if not exists buying_signals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table buying_signals enable row level security;
create table if not exists sales_tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table sales_tasks enable row level security;
create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table activity_logs enable row level security;
create table if not exists approval_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table approval_requests enable row level security;
create table if not exists notification_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table notification_events enable row level security;
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table audit_logs enable row level security;

-- Tenant isolation: members may access rows of their organizations only.
create or replace function public.is_org_member(org uuid) returns boolean
language sql stable security definer as $$
  select exists (select 1 from organization_members m
                 where m.organization_id = org and m.data->>'user_id' = auth.uid()::text);
$$;

create policy "organization_members_tenant" on organization_members for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_organization_members_org on organization_members(organization_id);
create policy "contacts_tenant" on contacts for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_contacts_org on contacts(organization_id);
create policy "companies_tenant" on companies for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_companies_org on companies(organization_id);
create policy "leads_tenant" on leads for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_leads_org on leads(organization_id);
create policy "opportunities_tenant" on opportunities for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_opportunities_org on opportunities(organization_id);
create policy "lead_sources_tenant" on lead_sources for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_lead_sources_org on lead_sources(organization_id);
create policy "integrations_tenant" on integrations for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_integrations_org on integrations(organization_id);
create policy "enrichment_records_tenant" on enrichment_records for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_enrichment_records_org on enrichment_records(organization_id);
create policy "prospect_searches_tenant" on prospect_searches for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_prospect_searches_org on prospect_searches(organization_id);
create policy "campaigns_tenant" on campaigns for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_campaigns_org on campaigns(organization_id);
create policy "campaign_recipients_tenant" on campaign_recipients for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_campaign_recipients_org on campaign_recipients(organization_id);
create policy "message_templates_tenant" on message_templates for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_message_templates_org on message_templates(organization_id);
create policy "messages_tenant" on messages for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_messages_org on messages(organization_id);
create policy "conversations_tenant" on conversations for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_conversations_org on conversations(organization_id);
create policy "follow_up_sequences_tenant" on follow_up_sequences for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_follow_up_sequences_org on follow_up_sequences(organization_id);
create policy "workflow_executions_tenant" on workflow_executions for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_workflow_executions_org on workflow_executions(organization_id);
create policy "meetings_tenant" on meetings for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_meetings_org on meetings(organization_id);
create policy "meeting_briefs_tenant" on meeting_briefs for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_meeting_briefs_org on meeting_briefs(organization_id);
create policy "buying_signals_tenant" on buying_signals for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_buying_signals_org on buying_signals(organization_id);
create policy "sales_tasks_tenant" on sales_tasks for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_sales_tasks_org on sales_tasks(organization_id);
create policy "activity_logs_tenant" on activity_logs for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_activity_logs_org on activity_logs(organization_id);
create policy "approval_requests_tenant" on approval_requests for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_approval_requests_org on approval_requests(organization_id);
create policy "notification_events_tenant" on notification_events for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_notification_events_org on notification_events(organization_id);
create policy "audit_logs_tenant" on audit_logs for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));
create index if not exists idx_audit_logs_org on audit_logs(organization_id);
-- Rollback: drop tables in reverse dependency order; see docs/DATABASE.md
