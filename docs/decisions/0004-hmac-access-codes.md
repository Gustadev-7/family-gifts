# 4. Store access codes as HMAC, never in clear

- Status: accepted
- Date: 2026-12-18

## Context

Access codes are the only credential. If the database leaked (a dump, a backup, a mistaken permission), plain codes would let anyone sign in as anyone. A plain SHA-256 doesn't help: with only 1 million possible codes, every hash can be precomputed in a second. Per-row salts with a slow hash (bcrypt, argon2) would protect them, but then a login must compare the input against every participant, which doesn't fit a lookup by code.

## Decision

Store `HMAC-SHA256(code, CODIGO_SEGREDO)` in `participante.codigo_hmac` (unique). The secret lives only in environment variables (Vercel and each developer's `.env.local`), never in the database or the repository.

- Login computes the HMAC of the typed code and looks it up directly.
- The code is shown in clear only once, to the organizer, right after it is generated. It is never logged.
- "Send again" always generates a **new** code, since the old one can't be recovered; this also ends the participant's sessions.

## Consequences

- A database leak alone reveals no codes: without the secret, the HMACs can't be reversed or precomputed.
- Leaking the secret together with the database would allow brute-forcing the codes, so the secret is treated like the database password.
- Rotating `CODIGO_SEGREDO` invalidates every code; everyone would need a new one. Developers sharing the dev database must use the same secret.
