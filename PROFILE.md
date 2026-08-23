# Devs Arena — project profile

Extracted from this repo's own `AGENTS.md`, `app/globals.css`,
`components/home/*` and `docs/PRODUCT_REQUIREMENTS_DOCUMENT.md`. Format:
`../PROFILE-TEMPLATE.md`.

**`AGENTS.md` remains the authority.** Where this file and that one disagree,
that one wins and this one is stale. This exists so an agent can get the whole
picture — product, look, and system state — from one read.

---

# Part A — the product

## 1. What this product actually is

**A community coding-challenge platform first, and a hiring marketplace second
— in that order, and the order is load-bearing.**

In one line: *Codeforces, for playful build challenges, community-run.* Anyone
creates an arena. The platform supplies the format, clock, teams, judging and
board; the community supplies the briefs and the entries.

The repo's history is written around proof packets, Glicko ratings and hiring
credentials, because that was the hard engineering and therefore got
documented. That weighting has repeatedly misled agents into putting the
year-two revenue pitch on the year-one front door.

**Who actually shows up:** developers who want a fun Saturday — the Codeforces
/ Kaggle / Advent of Code audience. They are not job hunting. Fun, people,
prize money and a rating to climb are why they enter. Networking is an explicit
goal, not a side effect.

**Developers never pay. Companies are the only revenue.** Developers are the
supply. Every developer-facing decision optimises for participation, never
conversion — there is nothing to convert to, and copy that suppresses
participation destroys revenue upstream.

**Sell fun to developers. Sell developers to companies. Never both on the same
page.**

## 2. What we never say

- **There is no YouTube channel and no episodes.** An earlier PRD draft claimed
  one; it is retracted. Never imply a show, footage or a back catalogue.
- **Never state a duration as a platform-wide claim.** "30 minutes to plan, 4
  hours to build" is the reference show's example, not the spec — a creator
  sets their own clock. An earlier draft stated it as fact and it propagated
  into nineteen user-facing strings: title, meta description, OG image,
  JSON-LD, keywords, `<h1>` subline and the largest sentence on the homepage.
- **Never describe the platform to a developer as a hiring or assessment tool.**
- **No `sameAs` in structured data.** The footer's social links are
  placeholders because the accounts do not exist, and asserting profiles that
  are not there is the kind of claim this product exists to make unnecessary.
- **No `SearchAction`** — `/arena` takes no search query parameter.

## 3. Voice

Match the reference format's register: the briefs are jokes — *"the most
devious video player"*, *"a site with zero business value"*. Current copy says
"unforgeable hiring credentials" and "conflict-of-interest database trigger":
same activity, opposite universes.

The integrity machinery is real and stays, but it is **plumbing** — it belongs
in docs and on employer surfaces, not in the voice used with entrants.

The format barely emphasises winning. **It ends in a demo, and the demo is the
point.**

## 4. The object

**The fox.** A WebGL mascot (`components/home/FoxBackground.tsx`, shaders in
`home/fox/`), loaded via `next/dynamic` with `ssr: false`.

Supporting apparatus: the **cube** (the arena deck closed into one, section 4),
and **HUD corner reticles** (`HUDCornerReticle.tsx`).

## 5. The arc

Six sections, in `components/home/HeroAndArenas.tsx`:

```
1  HeroSection           the pitch, with the arena card stack
2  ArenasSection         the live board — real arenas, real clocks
3  DirectiveSection      the fox; three.js background
4  ThreeSidedPerspective the arena deck, closed into a cube. near-black
5  ASaturday             what actually happens if you enter one
6  ConversionTerminal    the close
```

Each component's doc comment names its number and its job. **Section 5 replaced
`ForCompanies`**, which put a hiring pitch in front of developers who arrived to
find something to build; that argument moved to `/companies`. The *layout* was
deliberately kept — a numbered two-column list, a three-up grid, a docking CTA
— and only the content changed: the list became a clock rather than a pipeline.

Colour is a structural device: section 4 arrives near-black and section 5 warms
back to paper as it enters.

## 6. Palette

Paper ground, near-black ink, one hot accent.

| Token | Hex | Role |
|---|---|---|
| `--background` | `#F1EFE9` | Paper ground |
| `--card` | `#FAF8F5` | Raised surface |
| `--secondary` / `--muted` | `#E4E1D9` | Sunk surface |
| `--foreground` / `--primary` | `#0E0E0D` | Ink |
| `--muted-foreground` | `#6A6860` | Muted text |
| `--accent` / `--destructive` / `--ring` | `#C11A1A` | Accent |
| `--orange` | `#E05E18` | Fills, buttons, display type 24px+ |
| `--orange-ink` | `#B0450A` | Small orange text on paper |
| `--border` | `rgba(14,14,13,0.13)` | Hairlines |
| `--radius` | `0.125rem` | Near-square |

**Two orange tokens, and the split is the point.** `--orange` was nudged from
`#E8621A` because the old value measured **2.95:1** and failed the 3:1
large-text bar by a hair. At `#E05E18` it is 3.1:1 — passes for large text,
fails the 4.5:1 normal-text bar. So eyebrows, mono labels and inline links use
`--orange-ink` at **4.9:1** on paper instead. **Do not use `--orange-ink` on
the dark sections** — `--orange` is already 5.7:1 there.

## 7. Type

| Role | Family |
|---|---|
| Display | Instrument Serif |
| Body | DM Sans |
| Mono / labels | JetBrains Mono |

All three via `next/font/google` in `app/layout.tsx`, which self-hosts from our
own origin.

**Never restore the `@import url(fonts.googleapis.com)` this replaced.** A CSS
`@import` is render-blocking *and* serialized: the browser could not discover
the font files until it had fetched and parsed the imported stylesheet, so the
critical path ran connect → CSS → parse → connect again → font, across a
third-party origin with no preconnect. `next/font` emits the `@font-face` rules
inline and preloads the files, and computes a size-adjusted fallback, which is
what stops the swap shifting layout.

## 8. Motion

GSAP + ScrollTrigger, with pinned scroll-driven sections. three.js for the fox.

**`scroll-behavior: smooth` is deliberately NOT set**, and `html` sets
`scroll-behavior: auto` to make that explicit. ScrollTrigger is incompatible
with it — the browser animates the scroll position behind ScrollTrigger's back,
so pinned sections resolve start/end against an offset still in flight. That
left the directive section pinned to stale coordinates and stuck at the end of
its own timeline. Use GSAP's ScrollToPlugin for smooth anchor jumps.

three.js is **645KB uncompressed, 40% of this page's initial JS**. It is
`next/dynamic` with `ssr: false` — it renders nothing on the server, and the
section reads correctly with no fox at all, which is why there is no loading
placeholder.

## 9. Surfaces

- Radius `0.125rem` — near-square.
- Tailwind 4 dropped the preflight `cursor: pointer` on buttons; it is restored
  once in `globals.css`, including `label`, rather than sprinkled per component.
- Don't rely on colour alone for state — the `[✓] DONE` pattern already used
  across the codebase is the model.

## 10. What has already been tried and rejected

| Concept | Why |
|---|---|
| `ForCompanies` as homepage section 5 | Hiring pitch in front of developers who came to build. Moved to `/companies` |
| Hiring credential as the lead | Worthless without critical mass, and it reads as a job interview with an audience — suppressing the participation the credential depends on |
| `@import` Google Fonts in `globals.css` | Render-blocking and serialized; replaced by `next/font` |
| `fetchInternalApi` (Server Components fetching own API) | Derived its URL from the client-controlled `Host` header while forwarding the session cookie — a request-forgery primitive. Deleted 2026-08-15 |
| `scroll-behavior: smooth` | Breaks ScrollTrigger pinning |
| Metering Mimar in tokens | Invisible to the creator and scales with repo size, so an identical tier feels random arena to arena. Unit is **judged submissions** |
| A free Mimar *trial* that expires | Makes the free track feel broken the day it ends. Recurring monthly quota instead |
| Reserving Mimar's cost at judging start | An arena that already promised 200 entrants a result cannot then fail to afford one. The allowance caps entrants at creation instead |

---

# Part B — the system

## 12. Orientation

**Read `.agents/reference/PROJECT_MAP.md` first.** Generated by `npm run map`;
lists every model, migration, API route with its auth gate, page, domain
library and test file.

It exists because a cold-context subagent otherwise rediscovers all of it by
grepping — measured at **~300k tokens across three exploration agents in one
session**, for a map discarded on exit.

**Never hand-edit the map. Regenerate it.** A stale map is worse than none,
because it gets trusted.

## 13. Architecture and the seam

One Next.js codebase, intentionally kept ready to split into a separate backend.
**The seam is `lib/<domain>/service.ts`** — all data logic lives there and
nothing else talks to Prisma.

Server Components call service functions **directly**. `app/api/**` is a
parallel thin adapter over the *same* functions for client components and future
external consumers. **Neither calls the other.** Pages and components must never
import `prisma`, construct a Supabase client for business data, or inline a
query.

Per domain: `schema.ts` (zod, single source of truth for validation *and* enum
values — never hardcode an option list in a component), `service.ts` (raw Prisma
shape), `dto.ts` (only where a relation would leak its join-table wrapper),
`types.ts` / `constants.ts`.

Route handlers stay thin: `requireUser()` / `getOptionalUser()` → `safeParse` →
service → `dto` → respond, all inside `withApiErrorHandling`. Reference:
`app/api/arena/route.ts`.

**Changed 2026-08-15:** Server Components used to HTTP-fetch their own `/api/*`
routes via `fetchInternalApi`. That derived its target URL from the
client-controlled `Host` header while forwarding the caller's session cookie —
a request-forgery primitive — and cost an extra hop plus a second serverless
invocation per render. Deleted. For absolute URLs that must not come from the
request, use `getSiteUrl()`.

## 14. Data

Postgres via Prisma; Supabase for auth.

- **Local and Vercel share one database.** This is the fact worth internalising.
  A destructive migration applied from a laptop breaks the deployed site
  immediately, because that build is still selecting what you just removed. It
  happened **2026-08-19**: dropping `arenas.rulesText` took every
  `/arena/[id]` down with `P2022 ColumnNotFound` while Vercel served a build
  sixteen commits old. A destructive migration is only half a change — ship the
  matching code in the same sitting, or expand-then-contract.
- **Migrations are hand-assembled.** Generate the DDL, never type it:
  `npx prisma migrate diff --from-empty --to-schema prisma/schema --script`.
  Hand-write only DROP, RENAME, backfill, CHECK and trigger statements. **Never
  edit an applied migration.**
- **Never run `prisma db push`.** It silently drops the conflict-of-interest
  trigger in `20260815190000_*`, which is what stops a judge scoring their own
  team. `lib/server/db-integrity.ts` asserts the trigger still exists.
- **Arena status is DERIVED, never stored.** No `status` column, no scheduler.
  `deriveArenaStatus(windows, now)` takes `now` as a parameter — never call
  `Date.now()` inside it, or arenas near a phase boundary hydration-mismatch.
  List filtering uses `arenaStatusWhere`.
- **Money is `Decimal`, never `Float`. Rank is computed at read time**, never
  stored.
- **Anonymity and identity are enforced in the DTO layer**, never in
  components. `USER_PROFILE_SELECT` deliberately omits `email`.

## 15. Facts that are easy to get wrong

*When one of these changes, rewrite it with the date and say what it used to
say. Do not silently edit — a stale line here hid a live outage for weeks.*

- **The local database works.** `DATABASE_URL` in `.env` connects;
  `npx prisma migrate status` reports up to date. Runtime behaviour **can** be
  verified locally. *(This entry used to say the database was unreachable
  everywhere. Stale.)*
- **Vercel's `DATABASE_URL` works.** *(Used to say it held a stale password and
  every runtime query failed with P1000. True when written, not now — runtime
  errors for 2026-08-19 show queries reaching Postgres and failing on a missing
  column, which only happens after the connection succeeds. Whoever fixed the
  env var did not update the file.)*
- **`npm run build` never touches the database.** It is
  `prisma generate && next build --webpack`, which is why Vercel deployments
  succeed even while every request there fails.
- **`npm test` runs `scripts/run-tests.mjs`**, which walks `lib/` — Node 20 here
  cannot glob in `node --test`. Test files import with **no** `.ts` extension.

## 16. What is incomplete

**Nothing can be judged.** `ArenaJudge` and `JudgeAssignment` exist in the
schema and `/api/arena/[id]/judge/assignments` is GET-only: no code path
anywhere creates a judge roster entry or an assignment. `submitJudgeVerdict`
opens with a `findUnique`, so it can never succeed.

Join, teams, submit, rubric, scoring, commits, defense, leaderboard and comments
are all wired. **This one missing write surface holds the whole chain shut** —
which is why production has zero verdicts, zero ratings and zero proof packets.
It is the precondition for everything the employer side sells.

### Mimar — the way out, in progress

Design: `docs/superpowers/specs/2026-08-23-mimar-ai-judging-design.md`.

**Mimar is not a model.** It is Gemini plus this repo's prompt layer, output
schemas, repo ingestion and quota accounting. Named, because "judged by Mimar"
and "judged by @someone" are different actors on a board and entrants are owed
that distinction.

Two tracks, and the split is what keeps the product rule intact:

- **Community track (default, free, unlimited).** The creator — plus judges he
  invites — reads submissions, scores them and **orders** them. That order *is*
  the leaderboard. Human judging never needed a recruited stranger; it needed a
  surface, and the creator is it.
- **Mimar track (opt-in, metered).** Metered in **judged submissions per month**,
  never tokens. The remaining allowance **caps the arena's entrant count at
  creation**, so a public board can never strand half-judged.

**Suggesting rubric criteria is free on both tracks.** It is one call on the
creator's own brief, it is how a creator meets Mimar, and giving it away makes
the free track better rather than worse.

**This does not break "developers never pay."** Nothing a developer *needs* is
behind the wall: creating, entering, being judged, getting feedback and appearing
on the board are all free forever via the community track. Mimar is a convenience
for whoever *runs* an arena. The moment a paid tier becomes the only way to
finish an arena, the rule is broken and participation takes the hit.

Built so far: `lib/mimar/` (Slice 1) — the adapter seam, modelled on
`lib/runner/`, with a stub that can never silently impersonate the real thing.
Nothing calls it yet.

## 17. Environments and deployment

Vercel. **The deployed build is the review surface** — there is no automated
test suite, by design.

Local and production share one database (see §14). The build does not run
migrations.

## 18. Verification

```bash
npx prisma generate && npx tsc --noEmit && npx eslint && npx next build && npm test
```

For a touched-files check: `npx tsc --noEmit` and `npx eslint <paths>`.

Report what the output said. Conventional Commits, imperative mood, **no
AI/Claude/Gemini/Antigravity attribution trailer of any kind.**
