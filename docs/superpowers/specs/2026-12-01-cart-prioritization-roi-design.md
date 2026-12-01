# Cart Prioritization & ROI Simulator — Design Spec

**Date:** 2026-12-01  
**Project:** Application prototype for iSellForYou (ISFY) Full-Stack Developer role  
**Status:** Approved for implementation

## Purpose

Independent web prototype (fictional data only) that demonstrates product judgment and technical fit for ISFY’s TypeScript / Next.js / Supabase stack.

Two modules:

1. **Cart prioritization score** — rank abandoned carts for human closer calls vs automated SMS/email.
2. **ROI simulator** — estimate recovered revenue and commission under a performance-based model.

## Goals

- **Business:** Raise recovery per closer-hour by concentrating calls on high expected-value carts.
- **Merchant:** Give a clear, transparent estimate of return before hiring the service.
- **Candidate:** Show product sense, full-stack skill, and understanding of ISFY’s margin problem.

## Decisions (locked)

| Topic | Choice |
| --- | --- |
| Audience signal | Balanced product + full-stack |
| Language | English UI and README |
| Branding | Inspired by ISFY via `DESIGN.md`, with unofficial disclaimer |
| Prioritization UX | Analysis + action (list, weights, selection summary) |
| Supabase | Carts table + `score_carts(weights)` PL/pgSQL RPC |
| Home | Minimal landing with CTAs into both modules |
| Architecture | Monolithic Next.js App Router app on Vercel |

## Architecture

- **Stack:** Next.js (App Router), TypeScript, Tailwind, Supabase (Postgres), Vercel.
- **Routes:** `/` landing · `/prioritization` · `/roi`
- **Prioritization data path:** Seeded `abandoned_carts` → RPC `score_carts(weights jsonb)` → ranked UI → client selection summary.
- **ROI data path:** Pure client functions from traffic, abandon rate, AOV, commission % → conservative / expected / optimistic scenarios + simple chart.
- **No auth.** Public read + RPC only. Fictional data only.
- **Fallback:** TypeScript scoring mirror so the demo runs without live Supabase; SQL migration remains the source of truth for the Postgres path.

## Data model

`abandoned_carts`:

- `id`, `customer_name`, `cart_value`
- `hours_since_abandon`
- `sms_replied`, `sms_sent_count`
- `prior_orders`, `prior_revenue`
- `product_category`

Seed size: ~30 fictional rows.

## Scoring model

Weights (default sum = 1, adjustable in UI):

- Cart value
- Recency (fresher higher; decays after ~48–72h)
- SMS engagement (replied ≫ sent-no-reply ≫ none)
- Purchase history

Per-cart outputs:

- `priority_score` 0–100
- `expected_value` = `cart_value × estimated_recovery_probability`
- `channel`: `call` | `sms` | `email`
- `reasons[]` human-readable factor explanations

Channel rules (high level):

- High EV + high intent → call
- Mid → SMS
- Low / stale → email

Action layer: multi-select carts (default top N call recommendations). Summary: count, total EV, estimated closer hours (~10 min/call), EV per hour.

## UI

- Shell: prototype name, nav, unofficial disclaimer chip; tokens from `DESIGN.md` (dark growth system, lime accent, Geist + JetBrains Mono).
- Landing: one headline, short problem framing, two CTAs.
- Prioritization: ranked table, expandable reasons, weight sliders, sticky selection summary.
- ROI: validated inputs, three scenario cards, simple comparison chart, illustrative footnote.

## Errors & testing

- Supabase/RPC failure → inline error + retry (or TS fallback when unconfigured).
- ROI field validation for negatives and invalid percentages.
- Unit tests for ROI math and scoring/channel rules.
- Manual smoke: landing → both modules → weight change → selection summary.

## Out of scope

Auth, Shopify sync, dialer, real SMS, accounts, AI models, multi-tenant workspaces.

## Definition of done

- Public URL usable without reviewer setup (or documented env + working local fallback).
- Both modules end-to-end; README documents decisions and assumptions.
- Visuals follow `DESIGN.md` + unofficial disclaimer.
- Suitable to paste into Wellfound with a short pitch.
