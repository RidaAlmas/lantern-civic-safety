# Lantern

A women-first civic accountability and bystander platform for safer streets.
Women report problems and get support. Residents confirm whether a fix really happened. A ward dashboard shows what has been left unfixed the longest.

**Live demo:** https://lantern-rida.vercel.app (sample data; sign-in is limited to approved testers, see "Known limits")

## Features
- **Report:** say whether you experienced or witnessed it, choose what happened (harassment, being followed, unwanted touching, unsafe transport, poor lighting, isolated area) and optionally add text in English, Hindi, Telugu or a mix. Anonymous by default.
- **Review queue:** a report where the person chose a type appears on the map straight away. A report with only free text is held until an admin approves it.
- **Map:** open problems and verified safe spaces on OpenStreetMap. "I see this too" confirms a problem (needs sign-in, once per person).
- **Fix verification:** a ticket closes only after three residents confirm the fix works. Two "still broken" votes reopen it.
- **Ward dashboard:** unresolved issues, median days open, oldest issue per ward.
- **Safety:** 112 and 181 call buttons, trusted contacts and trip sharing (stored only on the device), verified safe spaces.
- **Support and Allies:** general after-harassment steps, and bystander guidance that puts the woman's choices first.
- **Languages:** English, Telugu and Hindi.

## Tech
Next.js 15 (App Router) and TypeScript. Supabase: PostgreSQL, row-level security, Google sign-in (Supabase Auth). Leaflet and OpenStreetMap. Deployed on Vercel.

## How it fits together
- The browser signs in with Google through Supabase and receives a session token.
- Every request to the app's own API carries that token. The server asks Supabase who it belongs to (`lib/db.ts`, `getUser`).
- Only the server talks to the database, using the secret key. Tables have row-level security on and no public policies.
- Rules that must never break (one vote per person, anonymity, vote counting) live in the database: primary keys, a check constraint and SQL functions (`supabase/001_schema.sql`, `002_moderation.sql`).

## Run locally
    npm install
    npm run dev      # http://localhost:3000
Copy `.env.example` to `.env.local` and fill in the values. Local runs use the same Supabase project, so be careful with test data.

## Set up from scratch
1. **Supabase:** create a project. In the SQL Editor run `supabase/001_schema.sql`, then `supabase/002_moderation.sql`.
2. **Google sign-in:** in Google Cloud create an OAuth client (Web application) with the redirect address `https://YOUR-PROJECT-ID.supabase.co/auth/v1/callback`. In Supabase, Authentication, Providers, enable Google and paste the client ID and secret. In URL Configuration, set the Site URL and add your site address with `/**` as a redirect URL (also `http://localhost:3000/**`).
3. **Make yourself an admin:** sign in once, then in the SQL Editor:
       insert into user_roles(user_id, role) select id, 'admin' from auth.users where email = 'YOUR-EMAIL' on conflict (user_id) do update set role = 'admin';
4. **Vercel:** import the repo and add the variables from `.env.example`. Deploy. Environment variable changes only apply after a redeploy.

## Tests and evaluation
- `npm test` runs unit tests for the classifier (`tests/`, needs Node 22.6 or newer). Run it from the project folder.
- `classifier/` holds a labelled test set, an evaluation script and an ablation script. See `classifier/README.md`.
- Classifier results: on 60 held-out reports version 1 scored 43% exact match and version 2 scored 55%; on the 51 reports used for tuning it scored 100%, which was overfitting. The held-out set was written by the project author and an AI assistant, so treat the numbers as optimistic.

## Safe spaces (maintainers only)
There is no public form. Add a row to the `safe_spaces` table in Supabase, only for a place someone has visited and checked:

    insert into safe_spaces(name, kind, area_id, lat, lng, hours, women_friendly, status)
    values ('Campus security desk', 'Campus', 3, 17.5395, 78.382, '24 hours', true, 'verified');

The two "Sample" places and the sample reports are demo data. Remove them before real use.

## Privacy choices
- Reports can be anonymous, and the database itself forbids linking an anonymous report to a person.
- The public list never includes report text, the reporter, the role or the incident type.
- Trusted contacts, trips and language are stored only in the user's browser. Trip sharing opens the user's own SMS or WhatsApp.
- Location is requested only when a trip starts, to put a map link in the message. It is not stored.
- A rate limit stores a hash of the network address, never the address itself.
- See `/privacy` in the app.

## Known limits
- **Sign-in is limited to approved test users.** Google only allows a public app if its home page and privacy links are on a domain you own, and `vercel.app` does not count. Fixing that needs a custom domain.
- The classifier is rule-based and misses many real reports (recall 0.47 to 0.62 on held-out data). That is why free-text-only reports go to review.
- Rate limiting is simple: people on one network share an allowance, and a determined person can avoid it.
- The ward-team "Mark as fixed" buttons still use a demo switch (`ALLOW_DEMO_ADMIN`), not a real ward-officer login.
- No automated tests for the database rules yet.
- Telugu and Hindi text was machine-written and unreviewed. The Support screen is English only.
- Support guidance is general information, not legal advice, and needs review by a legal-aid group.
- Trip sharing works only while the page is open and does not alert anyone automatically.
- Areas come from a fixed list with placeholder coordinates.
- Supabase free projects can pause when inactive.

## Future scope
A ward-officer role and sign-in, database-level tests, a fresh and independently written test set, an LLM classifier compared against the rules, a custom domain with public sign-in, live trip alerts with consent, and voice reports.
