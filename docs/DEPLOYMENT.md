# Deployment

1) Create Supabase project, run migration, copy URL/anon/service keys. 2) Push repo to GitHub. 3) Import in Vercel, set env vars from .env.example, deploy. 4) Set OAuth callback + webhook URLs to production domain. 5) Verify auth, DB writes, routes, logs. Long jobs go to an external queue, not Vercel functions.
