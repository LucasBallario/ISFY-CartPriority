"use client";

import { formatCurrency } from "@/lib/format";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";
import type { RoiScenarioResult } from "@/lib/types";

type Props = {
  scenarios: RoiScenarioResult[];
  updating?: boolean;
};

export function ScenarioChart({ scenarios, updating = false }: Props) {
  const max = Math.max(
    ...scenarios.map((s) => Math.max(s.recoveredRevenue, s.commission)),
    1,
  );

  return (
    <div className={`panel roi-chart-panel p-6 ${updating ? "is-updating" : ""}`}>
      <p className="overline mb-2">Scenario comparison</p>
      <h2 className="mb-6 text-[26px] font-medium tracking-tight">
        Recovered revenue vs commission
      </h2>
      <div className="grid gap-5 sm:grid-cols-3">
        {scenarios.map((scenario) => (
          <div key={scenario.key} className="space-y-3">
            <div className="text-[13px] font-semibold">{scenario.label}</div>
            <Bar
              label="Revenue"
              value={scenario.recoveredRevenue}
              max={max}
              fill="var(--primary)"
              hot={updating}
            />
            <Bar
              label="Commission"
              value={scenario.commission}
              max={max}
              fill="color-mix(in srgb, var(--on-surface) 35%, transparent)"
              hot={updating}
            />
            <AnimatedNet value={scenario.netToMerchant} />
          </div>
        ))}
      </div>
    </div>
  );
}

function AnimatedNet({ value }: { value: number }) {
  const animated = useAnimatedNumber(value, 420);
  return (
    <div className="text-[13px] text-on-surface/65">
      Net {formatCurrency(animated)}
    </div>
  );
}

function Bar({
  label,
  value,
  max,
  fill,
  hot,
}: {
  label: string;
  value: number;
  max: number;
  fill: string;
  hot?: boolean;
}) {
  const ratio = Math.max(0.04, value / max);
  const animatedValue = useAnimatedNumber(value, 420);

  return (
    <div>
      <div className="roi-bar-track mb-2 flex h-[140px] items-end rounded-[14px] bg-neutral/70 px-3 pb-2">
        <div
          className={`roi-bar-fill h-full w-full rounded-t-[10px] ${hot ? "is-hot" : ""}`}
          style={{
            background: fill,
            transform: `scaleY(${ratio})`,
          }}
          title={formatCurrency(value)}
        />
      </div>
      <div className="flex justify-between text-[12px] text-on-surface/60">
        <span>{label}</span>
        <span className="font-mono text-on-surface">
          {formatCurrency(animatedValue)}
        </span>
      </div>
    </div>
  );
}
