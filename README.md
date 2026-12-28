# Devs Arena

Community coding challenges. Pick a strange brief, enter solo or with a small team, and build it against the clock. Then a human judge tells you what they thought of it, and why.

**[Open the site](https://magazine-mauve.vercel.app)**

![The Devs Arena home page](docs/preview.webp)

## How it works

1. Anyone can create an arena: a brief, a schedule and its rules.
2. People enter solo or in teams, online or in person.
3. There is a window to plan and a window to build. Whoever creates the arena sets both.
4. Human judges score the entries and write down their reasons.

## Built with

Next.js, React, TypeScript, Prisma on PostgreSQL, Supabase, Tailwind CSS, GSAP and Three.js.

## Run it

You need Node.js 20 or newer, a PostgreSQL database and a Supabase project.

```bash
npm ci
npx prisma generate
npm run db:deploy
npm run dev
```

Put these in `.env` first:

| Variable | What it is |
| --- | --- |
| `DATABASE_URL`, `DIRECT_URL` | PostgreSQL connections |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project |
| `SUPABASE_SERVICE_ROLE_KEY` | Image uploads, on the server only |

## Where things are

| Folder | What it holds |
| --- | --- |
| `app/` | Pages and API routes |
| `components/` | Interface components |
| `lib/` | Arenas, rating, judging, profiles and companies |
| `prisma/` | Schema, migrations and seed data |
| `docs/` | The product requirements |

`npm test` runs the tests, and `npm run lint` checks the code.
