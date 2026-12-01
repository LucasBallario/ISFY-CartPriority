# ISFY CallWorthy

Unofficial demo I built while applying to iSellForYou. Fake carts only; not an official product.

ISFY gets paid when a cart converts, so closer time has a real cost. This app has two screens for that tradeoff.

**Prioritization** (`/prioritization`) ranks abandoned carts and recommends call, SMS, or email. You can drag the weights, expand why a cart scored the way it did, and select a work set to see expected recovery per closer hour (~10 min/call).

**ROI** (`/roi`) takes traffic, abandon rate, ticket size, and commission, then shows conservative / expected / optimistic outcomes.

## Stack

Next.js (App Router), TypeScript, Tailwind. Scoring is implemented in TypeScript and again as `score_carts` in `supabase/migrations/001_abandoned_carts_and_score_rpc.sql`. Visual tokens live in `DESIGN.md`.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

```bash
npm test
npm run build
```

## Scoring assumptions

Default weights (normalized): value 0.35, recency 0.25, SMS 0.25, history 0.15.

```
priority = 100 × weighted factors
p(recover) = clamp(0.05 + 0.55 × weighted, 0.05, 0.65)
expected value = cart_value × p(recover)
```

High score + high EV → call. Mid → SMS. Stale / low EV → email. These are demo heuristics, not a trained model.

ROI is the usual funnel math: abandoned carts × recovery rate × ticket, minus commission. Default recovery rates are 3%, 6%, and 10%.

## Optional Supabase

1. Run the SQL migration in a Supabase project.
2. Copy `.env.example` → `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Restart `npm run dev`.

If env vars are missing or the RPC fails, the UI falls back to the local scorer.
