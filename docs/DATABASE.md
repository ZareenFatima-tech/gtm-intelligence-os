# Database

26 tables (organizations, users, members, contacts, companies, leads, opportunities, sources, integrations, enrichment, searches, campaigns, recipients, templates, messages, conversations, sequences, workflow executions, meetings, briefs, signals, tasks, activity, approvals, notifications, audit). UUID PKs, timestamps, org FK + indexes, RLS tenant policies via is_org_member(). Migration: supabase/migrations/0001_init.sql. Rollback: drop policies then tables in reverse order on a branch DB first.
