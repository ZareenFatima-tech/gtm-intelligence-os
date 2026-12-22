import { db, metrics, integrationHealth } from '@/lib/store';
import { listLeadsAndCompanies, supabaseConfigured } from '@/lib/supabase';
import type { Lead } from '@/lib/types';
import { agents } from '@/agents';
import DemoPanel from '@/components/DemoPanel';

export const dynamic = 'force-dynamic';

const nav = ['Overview','Lead Sources','Prospect Discovery','Lead Database','Companies','Enrichment','Outreach Campaigns','Follow-up Automation','Meetings & Intelligence','Buying Signals','AI Inbox','CRM Pipeline','Analytics','Integrations','Team Management','Settings'];
const stages = ['New Lead','Enriched','Qualified','Outreach','Engaged','Meeting Booked','Opportunity','Won','Lost'];

export default async function Home() {
  let leads: Lead[] = db.leads;
  let live = false;
  let liveError = false;
  if (supabaseConfigured()) {
    try {
      const data = await listLeadsAndCompanies();
      if (data) { leads = data.leads; live = true; }
    } catch { liveError = true; }
  }
  const m = metrics(leads, live); const health = integrationHealth();
  const cards: [string, string|number][] = [['Total Leads',m.totalLeads],['New Leads',m.newLeads],['Qualified Leads',m.qualifiedLeads],['Pending Approvals',m.activeCampaigns],['Meetings Booked',m.meetingsBooked],['Reply Rate',`${m.replyRate}%`],['Pipeline Value',`$${m.pipelineValue.toLocaleString()}`],['Conversion Rate',`${m.conversionRate}%`]];
  const modules: [string,string][] = [
    ['01 Lead Source Integration','Website forms, CSV, manual, webhooks (POST /api/webhooks/leads), CRM adapters. Dedupe + attribution built in.'],
    ['02 Prospect Discovery','ICP filters (industry/size/title/tech/funding) with explainable scoring; provider search activates with research API keys.'],
    ['03 Lead Enrichment','Company summary, likely needs, missing-field detection, confidence, evidence URLs. Unknown stays unknown.'],
    ['04 Personalized Outreach','Email/SMS drafts personalized by role + company context. Consent check + human approval before any send.'],
    ['05 Follow-up Automation','Rule engine: no-response scheduling, max attempts, stop on reply/opt-out, timezone-aware in production.'],
    ['06 Pre-Meeting Research','Structured briefing: summary, pain points, discovery questions, sources, confidence.'],
    ['07 Buying Signals','Funding/hiring/leadership/tech signals with source, date, confidence, relevance score.'],
    ['08 AI Reply Assistant','Intent classification (9 categories) + contextual draft. Never auto-sent.'],
  ];
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 bg-[#0b1230] text-white p-5 hidden md:block">
        <h1 className="text-xl font-bold">GTM Intelligence OS</h1>
        <p className="text-xs text-indigo-300 mt-1">AI Revenue Operations</p>
        <nav className="mt-6 space-y-1">{nav.map(n => <div key={n} className="px-3 py-2 rounded-lg text-sm hover:bg-white/10">{n}</div>)}</nav>
      </aside>
      <main className="flex-1 p-6 space-y-6 max-w-7xl">
        <header>
          <h2 className="text-2xl font-bold">Overview</h2>
          <p className="text-sm text-slate-500">{live
            ? 'Live workspace — leads and metrics below come from your Supabase database. The demo scenario panel remains a labelled simulation and sends nothing real.'
            : liveError
              ? 'Supabase is configured but could not be read just now, so the clearly labelled synthetic demo workspace is shown instead.'
              : 'Demo workspace — synthetic data clearly labelled until Supabase credentials are configured. Metrics below are computed from actual records in the store.'}</p>
        </header>
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(([k,v]) => <div key={k} className="bg-white rounded-2xl p-4 shadow-sm"><div className="text-xs text-slate-500">{k}</div><div className="text-2xl font-bold mt-1">{v}</div></div>)}
        </section>
        <DemoPanel />
        <section className="grid md:grid-cols-2 gap-4">
          {modules.map(([t,d]) => <div key={t} className="bg-white rounded-2xl p-4 shadow-sm"><h3 className="font-semibold">{t}</h3><p className="text-sm text-slate-600 mt-1">{d}</p></div>)}
        </section>
        <section className="bg-white rounded-2xl p-4 shadow-sm overflow-x-auto">
          <h3 className="font-semibold mb-3">CRM Pipeline</h3>
          <div className="flex gap-3 min-w-[900px]">{stages.map(s => (
            <div key={s} className="flex-1 bg-slate-50 rounded-xl p-3">
              <div className="text-xs font-semibold text-slate-500">{s}</div>
              {leads.filter(l => l.stage === s).map(l => <div key={l.id} className="bg-white rounded-lg p-2 mt-2 text-sm shadow-sm">{l.name}<div className="text-xs text-slate-500">{l.title} · score {l.score ?? '—'}{l.synthetic ? ' · synthetic' : ''}</div></div>)}
            </div>))}</div>
        </section>
        <section className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h3 className="font-semibold mb-2">Integration Health</h3>
            {health.map(h => <div key={h.name} className="flex justify-between text-sm py-1 border-b last:border-0"><span>{h.name}</span><span className={h.status==='Configuration Required'?'text-amber-600':'text-emerald-600'}>{h.status}</span></div>)}
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h3 className="font-semibold mb-2">AI Agents (orchestrated, approval-gated)</h3>
            {agents.map(a => <div key={a.name} className="text-sm py-1 border-b last:border-0"><b>{a.name}</b><div className="text-xs text-slate-500">{a.input} → {a.output} · approval: {a.approval}</div></div>)}
          </div>
        </section>
        <section className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-semibold mb-2">Lead Database</h3>
          {leads.length === 0 ? <p className="text-sm text-slate-500">No leads yet — add one via the lead form or POST /api/webhooks/leads and it will appear here from Supabase.</p> : leads.map(l => <div key={l.id} className="flex justify-between text-sm py-1 border-b last:border-0"><span>{l.name} — {l.email}</span><span className="text-slate-500">{l.source} · {l.stage}</span></div>)}
        </section>
      </main>
    </div>
  );
}
