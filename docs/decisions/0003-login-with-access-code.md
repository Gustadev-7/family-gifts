# 3. Login with a 6-digit access code only

- Status: accepted
- Date: 2026-12-18

## Context

The users are one family, including grandparents who are not comfortable with sign-ups, passwords or email links. Everyone already uses WhatsApp. The organizer knows who is taking part.

## Decision

- The organizer adds each participant; the server generates a **6-digit code** (CSPRNG, skipping trivial ones like `111111` or `123456`) and the organizer sends it privately, via a `wa.me` link or copy and paste.
- `POST /api/entrar` checks the code and creates a **server-side session**: a random 32-byte token goes in an `httpOnly`, `Secure`, `SameSite=Lax` cookie; the database stores only its SHA-256. Sessions last until 30 days after the exchange.
- **Rate limit:** 5 wrong codes from the same IP in 15 minutes blocks further attempts for that window. IPs are stored as SHA-256, never in clear.
- Every page and API route checks the session on the server (`getSessao()`). `proxy.ts` only redirects visitors without a cookie, as a fast path.
- Regenerating a code deletes all of that participant's sessions.

## Consequences

- Zero friction: no account, no password, no email.
- A 6-digit code has 1 million combinations; without the rate limit it could be guessed. With 5 tries per 15 minutes per IP, guessing a specific code is impractical for a short-lived family event.
- Whoever has the code is that person. The home screen shows "last access: date, device" so a participant notices if someone else used their code.
- Sessions can be revoked one by one because they live in the database, unlike stateless signed cookies.
