# Lantern

A civic accountability and bystander platform for safer streets, built women-first.
Women report problems and get support. Authorities are held to account. Bystanders learn how to step up safely.

**Live demo:** https://lantern-rida.vercel.app/

## Features
- **Report:** choose "I experienced this" or "I witnessed this", pick what happened, add details in English, Hindi, Telugu or a mix. Reports can be anonymous.
- **Map:** open problems and safe spaces on an OpenStreetMap map. "I see this too" confirms an existing report instead of duplicating it.
- **Fix verification:** a ticket closes only after residents confirm the fix works. If they say it still fails, it reopens.
- **Ward dashboard:** unresolved issues, days open and the oldest problems by ward.
- **Safety:** 112 and 181 call buttons, trusted contacts, trip sharing, and a list of verified safe spaces (women-friendly label).
- **Support:** general steps to follow after harassment.
- **Allies:** guidance for bystanders that puts the woman's choices first.
- **Languages:** English, Telugu and Hindi.

## Tech
Next.js 15 (App Router), TypeScript, Leaflet and OpenStreetMap, Supabase (Postgres) for storage, deployed on Vercel.
The classifier is rule-based (keywords plus the incident type chosen by the user). It is built to be swapped for an LLM later.

## Run locally
    npm install
    npm run dev      # http://localhost:3000
With no settings it stores data in local JSON files, with sample data.

## Deploy
1. Supabase: create a project and run `supabase.sql` in the SQL Editor.
2. Vercel: import this repo and add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` as environment variables.
Never commit real keys. See `.env.example`.

## Privacy choices
- Trusted contacts and trips are stored only in the user's browser. The user sends any message herself.
- The map shows area-level problems only. No one's live location is shown or stored.
- Reports can be anonymous.

## Known limits
- Keyword classifier only, not yet measured for accuracy. Areas are picked from a fixed list with placeholder coordinates.
- Votes are limited per browser only. There are no accounts, so a determined person could vote more than once.
- Trip sharing works only while the page is open and does not alert anyone automatically.
- Storage is a simple key-value table, so simultaneous writes can overwrite each other.
- Safe spaces are added only by maintainers after verification. There is no public form, so nobody can list themselves.
- The Support text is general information, not legal advice, and needs review by a women's legal-aid group. Telugu and Hindi translations of the new screens are still to do.
- Helpline numbers should be tested before use.

## Future scope
Live trip tracking with notifications, voice reports, an LLM classifier, proper user accounts and verification, and measured accuracy on a labelled test set.

## Safe spaces (maintainers only)
In Supabase > Table Editor > `kv`, open the row `spaces` and add an object to the `value` list, only for a place you have checked:
    {"id":"p3","name":"Campus security desk","kind":"Campus","area":"College gate","lat":17.5395,"lng":78.382,"hours":"24 hours","womenFriendly":true,"status":"verified"}
`area` must be one of the areas in `lib/store-areas.ts`. The two "Sample" places are demo data: remove them before real use.

## Demo controls
The ward-team "Mark as fixed" buttons are hidden, and the server refuses them, unless `ALLOW_DEMO_ADMIN=true` is set in Vercel. Turn it on only while demonstrating, then remove it and redeploy.

