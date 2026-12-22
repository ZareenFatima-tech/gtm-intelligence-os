import { describe, it, expect } from 'vitest';
import { scoreLead, classifyReply, generateOutreach, followUpPlan, enrichCompany } from '../src/lib/engine';
import { runDemoScenario, metrics, createLead } from '../src/lib/store';
import { leadCreateSchema } from '../src/lib/schemas';

const company:any = { id:'c1', name:'Northwind SaaS', website:'https://example.com', industry:'B2B SaaS', size:'51-200', location:'Austin', fundingStage:'Series A', techStack:['HubSpot'], description:'SaaS', synthetic:true };
const lead:any = { id:'l1', name:'Demo Founder', email:'f@example.com', title:'Founder', companyId:'c1', source:'Manual', stage:'New Lead', score:null, consent:true, createdAt:'', synthetic:true };
const icp = { industries:['SaaS'], sizes:['51-200'], titles:['Founder'], technologies:['HubSpot'], fundingStages:['Series A'] };

describe('ICP scoring', () => {
  it('scores a full match high with reasons', () => { const r = scoreLead(lead, company, icp); expect(r.score).toBeGreaterThanOrEqual(90); expect(r.reasons.length).toBeGreaterThan(0); });
  it('reports missing data instead of inventing it', () => { const r = scoreLead(lead, { ...company, industry:'unknown', techStack:[] }, icp); expect(r.missing).toContain('industry'); });
});
describe('reply assistant', () => {
  it('classifies pricing and unsubscribe', () => {
    expect(classifyReply('How much does it cost?').intent).toBe('Pricing inquiry');
    expect(classifyReply('Please unsubscribe me').intent).toBe('Unsubscribe');
    expect(classifyReply('Can we book a demo?').intent).toBe('Meeting request');
  });
});
describe('outreach + follow-up', () => {
  it('personalizes email and includes opt-out', () => { const d = generateOutreach(lead, company, 'email'); expect(d.body).toContain('Northwind'); expect(d.body.toLowerCase()).toContain('unsubscribe'); });
  it('stops sequence on engagement / max attempts', () => {
    expect(followUpPlan('Engaged', 1).action).toBe('stop');
    expect(followUpPlan('Outreach', 4).action).toBe('stop');
    expect(followUpPlan('Outreach', 0).action).toBe('schedule');
  });
});
describe('enrichment + validation + demo', () => {
  it('enrichment confidence drops with missing fields', () => { expect(enrichCompany({ ...company, description:'' }).confidence).toBeLessThan(0.9); });
  it('rejects invalid lead email', () => { expect(leadCreateSchema.safeParse({ name:'A B', email:'nope', title:'Founder', companyName:'X' }).success).toBe(false); });
  it('dedupes leads by email', () => { const a = createLead({ name:'Dup Test', email:'dup@example.com', title:'Founder', companyName:'DupCo', source:'Manual', consent:true }); const b = createLead({ name:'Dup Test', email:'dup@example.com', title:'Founder', companyName:'DupCo', source:'Manual', consent:true }); expect(b.duplicate).toBe(true); expect(a.lead.id).toBe(b.lead.id); });
  it('runs full simulated demo and metrics reflect records', () => { const r = runDemoScenario(); expect(r.simulated).toBe(true); expect(r.steps.length).toBeGreaterThanOrEqual(8); expect(metrics().totalLeads).toBeGreaterThan(0); expect(metrics().meetingsBooked).toBeGreaterThan(0); });
});
