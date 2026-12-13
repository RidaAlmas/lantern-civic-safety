# Lantern
Lantern is a civic accountability and bystander platform for safer streets. Runs with no API keys.

## Run
    npm install
    npm run dev      # http://localhost:3000

Reports are stored in data/reports.json (created on first run, sample data included).

## Where things live
- lib/classify.ts: rule-based report classifier. Replace classify() with an LLM call later (same Ticket shape).
- lib/store.ts: JSON file storage. Replace with Supabase later.
- app/api/reports/route.ts: create report, "I see this too", duplicate check.
- app/page.tsx: Map, Safety, Report, Step up, Wards screens.

## Known limits
Keyword classifier only; area is picked from a list; helpline numbers should be tested before presenting.

## Deploy (Vercel + Supabase)
1. Supabase: create a project, run supabase.sql in the SQL Editor.
2. Push this folder to GitHub.
3. Vercel: import the repo, add SUPABASE_URL and SUPABASE_SECRET_KEY as environment variables, deploy.

## Limits
Storage is a simple key-value table, so two people writing at the exact same moment can overwrite each other. Fine for a demo; a production version should use proper tables.

## Women-first features
- Report form: "I experienced this / I witnessed this" and incident types.
- Trusted contacts and trip sharing: stored only in the browser; the user sends the SMS/WhatsApp message herself. No live tracking, no automatic alerts (future scope, needs a server and notifications).
- Support screen: after-harassment steps. General information only. Get it reviewed by a women's legal-aid group, then translate to Telugu and Hindi (currently English only).
