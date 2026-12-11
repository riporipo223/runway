# Runway

Financial runway and income forecasting for freelancers. Phase 1 (foundation) is in place.

## Setup

Requirements: Node.js 20.9 or later, npm, a Docker-compatible runtime for the local database.

```bash
npm install
cp .env.example .env.local
npx supabase start
npx supabase status
```

Copy the API URL and publishable key from `supabase status` into `.env.local`, then run `npm run dev`.

If `docker-credential-desktop` is reported missing (Colima without Docker Desktop),
remove `"credsStore": "desktop"` from `~/.docker/config.json`.

## Hosted Supabase

1. Create a project at supabase.com (Postgres 17, a region near your users).
2. `npx supabase login`
3. `npx supabase link --project-ref <ref>`
4. `npx supabase db push`
5. In Authentication > URL Configuration, set the site URL to your domain.
6. In Authentication, set the minimum password length to 8 and choose whether to require email confirmation.
7. Put the project URL and publishable key into the Vercel environment variables.

`supabase db push` applies migrations only. It does not apply `supabase/config.jsonc` auth settings.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` / `lint` / `test` | Checks |
| `npm run db:start` / `db:reset` | Local database only |
| `npm run db:test` | Row Level Security tests |
| `npm run db:types` | Regenerate `src/types/database.types.ts` |

## Structure

```
src/app          routes
src/components   shared UI (shadcn/ui in ui/)
src/features     one folder per feature: UI, server actions, validation
src/domain       pure financial calculations, no React or database access
src/lib          Supabase clients, environment, formatting
supabase         migrations and database tests
```

## Data rules

- Money is whole rupiah (`bigint`). Month boundaries use Asia/Jakarta.
- Balance = opening balance + income - expenses. It is never stored.
- A project payment is received when an income transaction points at it.
  Received and outstanding amounts are computed from those transactions.
- Runway (Phase 5): active recurring obligations plus the average of other expenses
  over the lookback window. Transactions linked to an obligation are left out of
  the average so nothing is counted twice.
- Users can read their subscription but cannot change it. Only trusted server code can.
