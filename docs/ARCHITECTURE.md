# Architecture

Next.js App Router (UI + API routes), modular services in src/lib, agent registry in src/agents, Supabase PostgreSQL + Auth + RLS for production, in-memory synthetic demo store when credentials absent. Human approval gates all external sends. Background jobs: use external queue (e.g. Trigger.dev/Inngest) in production due to Vercel limits.
