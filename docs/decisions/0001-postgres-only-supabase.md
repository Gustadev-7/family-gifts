# 1. Supabase as plain Postgres, without Auth or the Data API

- Status: accepted
- Date: 2026-12-05

## Context

We need a hosted Postgres close to the users (Brazil) on a free plan. Supabase offers that, plus extras we don't need: Supabase Auth (email, OAuth, magic links) and an automatic REST API (the Data API) that browsers call with a public `anon` key.

Our login is a 6-digit access code with our own session cookie. Supabase Auth has no such flow. And the core privacy rule of the app (nobody sees the full draw, preferences only visible to their owner and their giver) is easier to get right in one place, on our server, than in row-level policies.

## Decision

- Use Supabase **only as a Postgres database**. The browser talks only to our Next.js API routes; the server connects to Postgres with `postgres` (postgres.js) through the transaction pooler (port 6543, `prepare: false`).
- **No Supabase Auth.** No `anon` key in the browser.
- **Data API disabled** on every project.
- **RLS enabled on every table, with no policies**, and all privileges revoked from `anon` and `authenticated`. This is a second layer: if the Data API is ever turned on by mistake, it returns nothing.
- All access control lives in server code (see the access table in `docs/REQUISITOS.md`, section 8.3).
- Schema changes are versioned in `supabase/migrations/` and applied with `supabase db push --remote`.

## Consequences

- One place to reason about access: the API routes. Tests can cover it without a running Supabase.
- A leaked project URL or `anon` key exposes nothing.
- The database password and connection strings are the real secret; they live only in environment variables.
- We don't get Supabase's client SDK conveniences (realtime, auto-generated REST). The app doesn't need them.
- The free plan pauses idle projects after a week; a daily cron hits the database to keep it awake.
