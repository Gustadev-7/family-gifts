# 2. Draw as a single chain

- Status: accepted
- Date: 2026-12-18

## Context

A Secret Santa draw must give everyone exactly one person to buy for, never themselves. A naive random permutation can also create reciprocal pairs (A draws B and B draws A), which spoils the surprise, and small closed loops that make the reveal at the party feel disjointed. Some pairs (couples) must never draw each other.

## Decision

Generate a **single Hamiltonian cycle**: shuffle the participants with Fisher–Yates using a CSPRNG (`crypto.randomInt`), and each person gives to the next one in the shuffled order, the last giving to the first. If any adjacent pair is a restriction (checked in both directions), shuffle again, up to 5000 times; after that, report that the draw is impossible with these rules.

The draw runs only on the server (`lib/sorteio.ts`, a pure function) and is stored in one transaction. The client only ever receives its own pair.

## Consequences

- No self-draws and no reciprocal pairs, by construction, for any group of 3 or more.
- The reveal on the TV can follow the chain: whoever just received gives next, until it loops back to the first person.
- Retrying on restrictions is simple and fast for a family-sized group; a heavily restricted group may hit the 5000-try limit even if a solution exists. That's acceptable: the organizer is asked to remove a restriction.
- Tested with 1000 draws per run (single chain, no self, no reciprocal, couples apart).
