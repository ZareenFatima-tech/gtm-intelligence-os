/** Modular agent registry. Agents call explicit service functions only — never arbitrary DB access.
 *  Without OPENAI_API_KEY, deterministic engines run and are labelled demo/simulation. */
export const agents = [
  { name:'Prospect Research Agent', input:'ICP criteria', output:'Scored prospects with evidence URLs', approval:'none (read-only)' },
  { name:'Company Intelligence Agent', input:'Company', output:'Summary, needs, confidence', approval:'none (read-only)' },
  { name:'Lead Enrichment Agent', input:'Lead', output:'Enrichment record + missing fields', approval:'manual review queue' },
  { name:'ICP Qualification Agent', input:'Lead + ICP', output:'Explainable score 0-100', approval:'none (advisory)' },
  { name:'Outreach Generation Agent', input:'Lead + company context', output:'Email/SMS draft', approval:'REQUIRED before send' },
  { name:'Follow-up Agent', input:'Sequence state', output:'Next follow-up or stop', approval:'REQUIRED before send' },
  { name:'Meeting Research Agent', input:'Meeting + lead', output:'Structured briefing', approval:'none (internal)' },
  { name:'Buying Signal Agent', input:'Signals + leads', output:'Relevance + re-engagement draft', approval:'REQUIRED before outreach' },
  { name:'Reply Assistant Agent', input:'Inbound message', output:'Intent + reply draft', approval:'REQUIRED before send' },
] as const;
export const orchestrator = { promptVersion:'v1', structuredOutputs:'Zod-validated', traces:'agent execution logs (audit_logs table in production)' };
