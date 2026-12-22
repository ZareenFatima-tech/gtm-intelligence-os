# GTM Intelligence OS

AI-powered Go-To-Market automation: lead capture → enrichment → ICP scoring → approval-gated outreach → follow-ups → meeting intelligence → buying signals → AI reply assistant, in one CRM.

## Run locally
```bash
npm install
npm run dev   # http://localhost:3000
npm test
npm run build
```
Without credentials the app runs a **clearly labelled synthetic demo workspace** (in-memory store, simulated sends). Copy `.env.example` to `.env.local` and add Supabase/OpenAI/provider keys for production mode.

## Status honesty
- Verified locally: UI, API routes, demo scenario, scoring/classification engines, tests, build.
- Awaiting credentials: Supabase auth/DB, OpenAI generation, email/SMS/calendar/CRM delivery, GitHub push, Vercel deploy.
- Never sends external messages without human approval; no LinkedIn scraping.
