# Cart Priority — Abandonment Prioritization & ROI Simulator

Unofficial **application prototype** for the [iSellForYou Full-Stack Developer](https://wellfound.com/jobs/5138149-full-stack-developer-typescript-next-js-supabase) role.

Not affiliated with or endorsed by iSellForYou. All cart data is fictional.

## Why this exists

ISFY charges on recovered revenue. That means:

- Calling every abandoned cart burns closer time (and margin) on low-EV leads.
- Calling nobody leaves recoverable revenue on the table.
- Merchants evaluating “pay only for results” need a concrete estimate, not a slogan.

This prototype shows how I would productize that decision: **rank carts for human outreach**, and **simulate merchant ROI** under a commission model.

## What’s included

1. **Prioritization (`/prioritization`)**  
   Scores abandoned carts → priority, expected value, channel (`call` / `sms` / `email`), factor explanations, adjustable weights, selection summary (EV per closer hour).

2. **ROI simulator (`/roi`)**  
   Traffic × abandon rate × ticket × commission → conservative / expected / optimistic scenarios with a simple comparison chart.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Supabase-ready Postgres migration with `score_carts(weights jsonb)` PL/pgSQL RPC
- Local TypeScript scoring mirror so the demo runs without env setup
- Vitest for scoring + ROI math

Visual system follows `DESIGN.md` (iSellForYou Growth Dark tokens).

## Scoring model (assumptions)

Weights (defaults, normalized to 1):

| Factor | Default | Signal |
| --- | --- | --- |
| Cart value | 0.35 | √(value / 300), capped at 1 |
| Recency | 0.25 | Fresh abandons score higher; sharp drop after 48–72h |
| SMS engagement | 0.25 | Replied ≫ sent-no-reply ≫ untouched |
| Purchase history | 0.15 | Prior orders + prior revenue |

Then:

- `priority_score = 100 × weighted factors`
- `recovery_probability = clamp(0.05 + 0.55 × weighted, 0.05, 0.65)`
- `expected_value = cart_value × recovery_probability`
- Channel rules prioritize high score + high EV for calls; stale low-EV → email

Closer workload math assumes **~10 minutes per call**.

These are transparent heuristics for a demo — not a trained model.

## ROI model (assumptions)

```
abandoned = traffic × abandon_rate
recovered_orders = abandoned × scenario_recovery_rate
recovered_revenue = recovered_orders × average_ticket
commission = recovered_revenue × commission_rate
net_to_merchant = recovered_revenue − commission
```

Default scenario recovery rates: **3% / 6% / 10%** (conservative / expected / optimistic). Illustrative only.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run build
```

## Optional: live Supabase scoring

1. Create a Supabase project.
2. Run `supabase/migrations/001_abandoned_carts_and_score_rpc.sql` in the SQL editor.
3. Copy `.env.example` → `.env.local` and set:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

4. Restart `npm run dev`. The prioritization page will call `score_carts` and show `Source: supabase`.

If the RPC fails or env vars are missing, the UI falls back to the local scoring mirror automatically.

## Deploy

Deploy to Vercel. Add the same env vars if you want live Supabase; otherwise the seed + TS scorer is enough for a public demo link.

## Product notes for reviewers

- **Margin lever:** expected value per closer hour is the primary operational KPI surfaced in the selection summary.
- **Explainability:** every cart can expand into human-readable reasons — important when closers (and founders) need to trust the queue.
- **Full-stack signal:** SQL RPC mirrors the TypeScript scorer so Postgres ownership is visible without requiring auth, webhooks, or fake multi-tenancy.

## Disclaimer

Built as a job-application portfolio piece. Brand styling references publicly visible ISFY marketing aesthetics via `DESIGN.md`. It is not a production product, integration, or official ISFY tool.
