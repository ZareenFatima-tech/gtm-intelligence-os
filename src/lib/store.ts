import type { Activity, Company, Integration, Lead, Meeting, Message, Signal } from './types';
import { scoreLead, enrichCompany, generateOutreach, classifyReply, meetingBrief, signalRelevance } from './engine';

/**
 * Demo data layer. When Supabase credentials are absent the app runs on this
 * in-memory store seeded with CLEARLY LABELLED synthetic data. Production
 * persistence is Supabase PostgreSQL (see supabase/migrations).
 */
const now = () => new Date().toISOString();
let seq = 100;
const id = (p: string) => `${p}_${++seq}`;

export const db = {
  companies: [
    { id:'co_1', name:'Northwind SaaS (synthetic)', website:'https://example.com/northwind', industry:'B2B SaaS', size:'51-200', location:'Austin, US', fundingStage:'Series A', techStack:['HubSpot','Salesforce'], description:'Synthetic B2B SaaS company used only for demo.', synthetic:true },
    { id:'co_2', name:'Acme Fintech (synthetic)', website:'https://example.com/acme', industry:'Fintech', size:'11-50', location:'London, UK', fundingStage:'Seed', techStack:['HubSpot'], description:'Synthetic fintech company used only for demo.', synthetic:true },
  ] as Company[],
  leads: [
    { id:'ld_1', name:'Demo Founder', email:'founder@example.com', title:'Founder', companyId:'co_1', source:'Website Form', stage:'Qualified', score:85, consent:true, createdAt:now(), synthetic:true },
    { id:'ld_2', name:'Demo VP Sales', email:'vp@example.com', title:'VP Sales', companyId:'co_2', source:'CSV Import', stage:'New Lead', score:null, consent:false, createdAt:now(), synthetic:true },
  ] as Lead[],
  messages: [] as Message[], activities: [] as Activity[], meetings: [] as Meeting[],
  signals: [{ id:'sg_1', companyId:'co_1', type:'hiring', detail:'Synthetic signal: hiring 3 SDRs', source:'demo-seed', date:'2026-12-22', confidence:0.8 }] as Signal[],
};

export const defaultIcp = { industries:['SaaS'], sizes:['51-200'], titles:['Founder','VP Sales','Head of Growth'], technologies:['HubSpot'], fundingStages:['Series A','Seed'] };

export function metrics(leads: Lead[] = db.leads, live = false) {
  const qualified = leads.filter(l => (l.score ?? 0) >= 70).length;
  // Meetings/messages/activities are only tracked in the demo store today;
  // in live (Supabase) mode report 0 rather than leaking demo numbers.
  const meetings = live ? leads.filter(l => l.stage === 'Meeting Booked').length : db.meetings.length;
  const sent = live ? 0 : db.messages.filter(m => m.status === 'sent' || m.status === 'simulated').length;
  const replies = live ? 0 : db.activities.filter(a => a.type === 'reply').length;
  return {
    totalLeads: leads.length, newLeads: leads.filter(l => l.stage === 'New Lead').length,
    qualifiedLeads: qualified, activeCampaigns: live ? 0 : db.messages.filter(m => m.status === 'pending_approval').length,
    meetingsBooked: meetings, replyRate: sent ? Math.round((replies/sent)*100) : 0,
    pipelineValue: leads.filter(l => ['Opportunity','Meeting Booked'].includes(l.stage)).length * 10000,
    conversionRate: leads.length ? Math.round((meetings/leads.length)*100) : 0,
  };
}

export function integrationHealth(): Integration[] {
  const has = (k: string) => Boolean(process.env[k]);
  const row = (name: string, envVar: string): Integration => ({
    name, envVar, status: has(envVar) ? 'Test Mode' : 'Configuration Required',
  });
  return [
    row('Supabase Database + Auth','NEXT_PUBLIC_SUPABASE_URL'),
    row('OpenRouter LLM','OPENROUTER_API_KEY'), row('OpenAI (optional)','OPENAI_API_KEY'), row('Email (Resend)','RESEND_API_KEY'),
    row('SMS (Twilio)','TWILIO_AUTH_TOKEN'), row('Google Calendar','GOOGLE_CLIENT_ID'),
    row('HubSpot CRM','HUBSPOT_ACCESS_TOKEN'), row('LinkedIn (approved provider)','LINKEDIN_PROVIDER_API_KEY'),
  ];
}

export function createLead(input: {name:string;email:string;title:string;companyName:string;source:string;consent:boolean}) {
  const dup = db.leads.find(l => l.email.toLowerCase() === input.email.toLowerCase());
  if (dup) return { lead: dup, duplicate: true };
  let company = db.companies.find(c => c.name.toLowerCase() === input.companyName.toLowerCase());
  if (!company) { company = { id:id('co'), name:input.companyName, website:'', industry:'unknown', size:'unknown', location:'unknown', fundingStage:'unknown', techStack:[], description:'', synthetic:false }; db.companies.push(company); }
  const lead: Lead = { id:id('ld'), name:input.name, email:input.email, title:input.title, companyId:company.id, source:input.source, stage:'New Lead', score:null, consent:input.consent, createdAt:now(), synthetic:false };
  db.leads.push(lead);
  db.activities.push({ id:id('ac'), leadId:lead.id, type:'lead_created', detail:`Captured via ${input.source}`, createdAt:now() });
  return { lead, duplicate: false };
}

/** End-to-end DEMO scenario. Every step is a simulation, labelled as such. */
export function runDemoScenario() {
  const steps: string[] = [];
  const { lead } = createLead({ name:'Synthetic Prospect', email:`synthetic-${Date.now()}@example.com`, title:'Head of Growth', companyName:'Northwind SaaS (synthetic)', source:'Demo Scenario', consent:true });
  steps.push(`1. Created synthetic prospect ${lead.name} (${lead.email})`);
  const company = db.companies.find(c => c.id === lead.companyId)!;
  const enrichment = enrichCompany(company);
  lead.stage = 'Enriched'; steps.push(`2. Enriched company (confidence ${Math.round(enrichment.confidence*100)}%, missing: ${enrichment.missing.join(', ')||'none'})`);
  const scored = scoreLead(lead, company, defaultIcp);
  lead.score = scored.score; lead.stage = scored.score >= 70 ? 'Qualified' : 'Enriched';
  steps.push(`3. ICP score ${scored.score}/100 — ${scored.reasons.join('; ')||'no matches'}`);
  const draft = generateOutreach(lead, company, 'email');
  const msg: Message = { id:id('ms'), leadId:lead.id, channel:'email', subject:draft.subject, body:draft.body, status:'pending_approval', createdAt:now() };
  db.messages.push(msg); steps.push('4-5. Generated personalized email, submitted for human approval');
  msg.status = 'simulated'; lead.stage = 'Outreach';
  steps.push('6. Approved in DEMO mode — simulated send (no real email delivered)');
  const reply = classifyReply('Interested — can we book a demo call next week?');
  db.activities.push({ id:id('ac'), leadId:lead.id, type:'reply', detail:`Simulated inbound reply classified: ${reply.intent}`, createdAt:now() });
  lead.stage = 'Engaged'; steps.push(`7-8. Simulated inbound reply classified "${reply.intent}"; AI reply draft generated (approval required)`);
  const brief = meetingBrief(lead, company);
  db.meetings.push({ id:id('mt'), leadId:lead.id, title:`Discovery — ${company.name}`, startsAt:now(), brief });
  lead.stage = 'Meeting Booked'; steps.push('9-10. Meeting created (simulated) and briefing generated');
  const sig = db.signals[0]; const rel = signalRelevance(sig, company, lead);
  steps.push(`11. Buying signal processed: relevance ${rel.score}/100 — ${rel.suggestion}`);
  db.activities.push({ id:id('ac'), leadId:lead.id, type:'demo_complete', detail:'End-to-end demo scenario completed (all simulated)', createdAt:now() });
  steps.push('12. Activity timeline updated');
  return { steps, lead, replyDraft: reply.draft, brief, simulated: true };
}
