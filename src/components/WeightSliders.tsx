"use client";

import type { ScoringWeights } from "@/lib/types";

const fields: { key: keyof ScoringWeights; label: string; hint: string }[] = [
  { key: "value", label: "Cart value", hint: "Higher tickets first" },
  { key: "recency", label: "Recency", hint: "Fresher abandons first" },
  { key: "sms", label: "SMS engagement", hint: "Replies beat silence" },
  { key: "history", label: "Purchase history", hint: "Repeat buyers first" },
];

type Props = {
  weights: ScoringWeights;
  onChange: (weights: ScoringWeights) => void;
};

export function WeightSliders({ weights, onChange }: Props) {
  return (
    <div className="panel p-6">
      <p className="overline mb-2">Model weights</p>
      <h2 className="mb-1 text-[26px] font-medium tracking-tight text-on-surface">
        Tune the ranking
      </h2>
      <p className="mb-6 text-[13px] leading-5 text-on-surface/70">
        Weights are normalized to 100% before scoring. Drag to see how the queue
        reshuffles.
      </p>
      <div className="space-y-5">
        {fields.map((field) => (
          <label key={field.key} className="block">
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <span className="text-[13px] font-semibold text-on-surface">
                {field.label}
              </span>
              <span className="font-mono text-[12px] text-primary">
                {Math.round(weights[field.key] * 100)}%
              </span>
            </div>
            <input
              className="range-accent w-full"
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(weights[field.key] * 100)}
              onChange={(e) =>
                onChange({
                  ...weights,
                  [field.key]: Number(e.target.value) / 100,
                })
              }
            />
            <span className="mt-1 block text-[13px] text-on-surface/55">
              {field.hint}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
