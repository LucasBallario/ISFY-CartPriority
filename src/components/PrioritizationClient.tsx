"use client";

import { useEffect, useMemo, useState } from "react";
import { ChannelBadge } from "@/components/ChannelBadge";
import { SelectionSummary } from "@/components/SelectionSummary";
import { WeightSliders } from "@/components/WeightSliders";
import { formatCurrency, formatPercent } from "@/lib/format";
import { scoreCarts, summarizeSelection } from "@/lib/scoring";
import { SEED_CARTS } from "@/lib/seed-carts";
import { fetchScoredCarts } from "@/lib/supabase";
import {
  DEFAULT_WEIGHTS,
  type ScoredCart,
  type ScoringWeights,
} from "@/lib/types";

function defaultSelection(carts: ScoredCart[]): Set<string> {
  const callIds = carts
    .filter((c) => c.channel === "call")
    .slice(0, 8)
    .map((c) => c.id);
  return new Set(
    callIds.length ? callIds : carts.slice(0, 5).map((c) => c.id),
  );
}

export function PrioritizationClient() {
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const localCarts = useMemo(
    () => scoreCarts(SEED_CARTS, weights),
    [weights],
  );
  const [remoteCarts, setRemoteCarts] = useState<ScoredCart[] | null>(null);
  const [source, setSource] = useState<"supabase" | "local">("local");
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(() =>
    defaultSelection(scoreCarts(SEED_CARTS, DEFAULT_WEIGHTS)),
  );

  const carts = remoteCarts ?? localCarts;

  useEffect(() => {
    let cancelled = false;

    void fetchScoredCarts(weights).then((result) => {
      if (cancelled) return;
      if (result.source === "supabase") {
        setRemoteCarts(result.carts);
        setSource("supabase");
        setError(null);
      } else {
        setRemoteCarts(null);
        setSource("local");
        setError(result.error ?? null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [weights]);

  const selectedCarts = useMemo(
    () => carts.filter((c) => selected.has(c.id)),
    [carts, selected],
  );
  const summary = summarizeSelection(selectedCarts);

  function handleWeightsChange(next: ScoringWeights) {
    setWeights(next);
    setRemoteCarts(null);
    setSource("local");
    setError(null);
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectTopCalls() {
    setSelected(defaultSelection(carts));
  }

  return (
    <div className="space-y-6 pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="overline mb-2">Closer queue</p>
          <h1 className="max-w-2xl text-[41px] font-medium leading-[49px] tracking-[-0.45px] text-on-surface">
            Prioritize carts worth a human call
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-7 text-on-surface/70">
            Rank abandoned checkouts by expected recovery value. Spend closer
            time where margin is highest; leave the rest to SMS or email.
          </p>
        </div>
        <div className="rounded-full border border-border-subtle px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase text-on-surface/70">
          Source: {source}
        </div>
      </div>

      {error ? (
        <div className="rounded-[14px] border border-error/40 bg-error/10 px-4 py-3 text-[13px] text-error">
          Supabase RPC unavailable ({error}). Showing local scoring mirror.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <WeightSliders weights={weights} onChange={handleWeightsChange} />
          <div className="panel p-5 text-[13px] leading-5 text-on-surface/70">
            <p className="mb-2 font-semibold text-on-surface">Model assumptions</p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Recovery probability is derived from weighted factors (5–65%).</li>
              <li>Expected value = cart value × recovery probability.</li>
              <li>Calls assumed at ~10 minutes each for workload math.</li>
              <li>Fictional data only — not production traffic.</li>
            </ul>
          </div>
          <button type="button" className="btn-ghost w-full" onClick={selectTopCalls}>
            Select top call recommendations
          </button>
        </div>

        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-[13px]">
              <thead className="border-b border-border-subtle bg-neutral/60 font-mono text-[11px] tracking-[0.12em] uppercase text-on-surface/60">
                <tr>
                  <th className="px-4 py-3 font-medium">Pick</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Value</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">EV</th>
                  <th className="px-4 py-3 font-medium">Channel</th>
                  <th className="px-4 py-3 font-medium">Why</th>
                </tr>
              </thead>
              <tbody>
                {carts.map((cart) => {
                  const open = expandedId === cart.id;
                  return (
                    <tr
                      key={cart.id}
                      className="border-b border-border-subtle/70 align-top transition-colors hover:bg-primary/[0.03]"
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selected.has(cart.id)}
                          onChange={() => toggle(cart.id)}
                          aria-label={`Select ${cart.customer_name}`}
                          className="range-accent size-4"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-on-surface">
                          {cart.customer_name}
                        </div>
                        <div className="text-on-surface/55">
                          {cart.product_category} · {cart.hours_since_abandon}h ago
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono">
                        {formatCurrency(cart.cart_value)}
                      </td>
                      <td className="px-4 py-3 font-mono text-primary">
                        {cart.priority_score.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 font-mono">
                        {formatCurrency(cart.expected_value)}
                        <div className="text-[11px] text-on-surface/50">
                          {formatPercent(cart.recovery_probability, 1)} p(recover)
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <ChannelBadge channel={cart.channel} />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          className="text-left text-on-surface/80 underline-offset-2 hover:text-primary hover:underline"
                          onClick={() => setExpandedId(open ? null : cart.id)}
                        >
                          {open ? "Hide factors" : "Explain score"}
                        </button>
                        {open ? (
                          <ul className="mt-2 max-w-xs list-disc space-y-1 pl-4 text-on-surface/65">
                            {cart.reasons.map((reason) => (
                              <li key={reason}>{reason}</li>
                            ))}
                          </ul>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <SelectionSummary {...summary} />
    </div>
  );
}
