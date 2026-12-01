"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ScenarioChart } from "@/components/ScenarioChart";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";
import { calculateRoi, validateRoiInputs } from "@/lib/roi";
import { DEFAULT_ROI_INPUTS, type RoiInputs } from "@/lib/types";

export function RoiSimulator() {
  const [inputs, setInputs] = useState<RoiInputs>(DEFAULT_ROI_INPUTS);
  const [updating, setUpdating] = useState(false);
  const pulseTimer = useRef<number | null>(null);
  const errors = validateRoiInputs(inputs);
  const scenarios = useMemo(
    () => (errors.length ? [] : calculateRoi(inputs)),
    [inputs, errors.length],
  );

  useEffect(() => {
    return () => {
      if (pulseTimer.current !== null) window.clearTimeout(pulseTimer.current);
    };
  }, []);

  function pulseUpdate() {
    setUpdating(true);
    if (pulseTimer.current !== null) window.clearTimeout(pulseTimer.current);
    pulseTimer.current = window.setTimeout(() => setUpdating(false), 520);
  }

  function update<K extends keyof RoiInputs>(key: K, value: RoiInputs[K]) {
    setInputs((prev) => ({ ...prev, [key]: value }));
    pulseUpdate();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="overline mb-2">Merchant view</p>
        <h1 className="max-w-2xl text-[41px] font-medium leading-[49px] tracking-[-0.45px] text-on-surface">
          Simulate recovery ROI before you hire
        </h1>
        <p className="mt-3 max-w-2xl text-[16px] leading-7 text-on-surface/70">
          Transparent math for a commission-only recovery model. Illustrative
          scenarios — not a forecast or guarantee.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <form className="panel space-y-4 p-6" onSubmit={(e) => e.preventDefault()}>
          <Field
            label="Monthly traffic"
            hint="Sessions or checkout starts"
            value={inputs.monthlyTraffic}
            onChange={(n) => update("monthlyTraffic", n)}
          />
          <Field
            label="Abandon rate"
            hint="Share of checkouts left unfinished"
            value={inputs.abandonRate * 100}
            suffix="%"
            onChange={(n) => update("abandonRate", n / 100)}
          />
          <Field
            label="Average ticket"
            hint="Revenue per recovered order"
            value={inputs.averageTicket}
            prefix="$"
            onChange={(n) => update("averageTicket", n)}
          />
          <Field
            label="Commission rate"
            hint="Paid only on recovered revenue"
            value={inputs.commissionRate * 100}
            suffix="%"
            onChange={(n) => update("commissionRate", n / 100)}
          />

          <div className="border-t border-border-subtle pt-4">
            <p className="mb-3 text-[13px] font-semibold text-on-surface">
              Recovery rate overrides
            </p>
            <div className="space-y-3">
              <Field
                label="Conservative"
                value={inputs.conservativeRecoveryRate * 100}
                suffix="%"
                onChange={(n) => update("conservativeRecoveryRate", n / 100)}
              />
              <Field
                label="Expected"
                value={inputs.expectedRecoveryRate * 100}
                suffix="%"
                onChange={(n) => update("expectedRecoveryRate", n / 100)}
              />
              <Field
                label="Optimistic"
                value={inputs.optimisticRecoveryRate * 100}
                suffix="%"
                onChange={(n) => update("optimisticRecoveryRate", n / 100)}
              />
            </div>
          </div>
        </form>

        <div className="space-y-6">
          {errors.length ? (
            <div className="rounded-[14px] border border-error/40 bg-error/10 px-4 py-3 text-[13px] text-error">
              <ul className="list-disc pl-4">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                {scenarios.map((scenario, index) => (
                  <ScenarioCard
                    key={scenario.key}
                    label={scenario.label}
                    netToMerchant={scenario.netToMerchant}
                    abandonedCarts={scenario.abandonedCarts}
                    recoveredOrders={scenario.recoveredOrders}
                    recoveredRevenue={scenario.recoveredRevenue}
                    commission={scenario.commission}
                    recoveryRate={scenario.recoveryRate}
                    commissionRate={inputs.commissionRate}
                    updating={updating}
                    index={index}
                  />
                ))}
              </div>
              <ScenarioChart scenarios={scenarios} updating={updating} />
              <p className="text-[13px] leading-5 text-on-surface/55">
                This is an illustrative scenario, not a forecast. Gross recovered
                revenue before refunds and non-commission costs. Actual outcomes
                depend on offer, audience, and closer execution.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ScenarioCard({
  label,
  netToMerchant,
  abandonedCarts,
  recoveredOrders,
  recoveredRevenue,
  commission,
  recoveryRate,
  commissionRate,
  updating,
  index,
}: {
  label: string;
  netToMerchant: number;
  abandonedCarts: number;
  recoveredOrders: number;
  recoveredRevenue: number;
  commission: number;
  recoveryRate: number;
  commissionRate: number;
  updating: boolean;
  index: number;
}) {
  const animatedNet = useAnimatedNumber(netToMerchant, 420 + index * 40);
  const animatedOrders = useAnimatedNumber(recoveredOrders, 420);
  const animatedRevenue = useAnimatedNumber(recoveredRevenue, 420);
  const animatedCommission = useAnimatedNumber(commission, 420);
  const animatedAbandoned = useAnimatedNumber(abandonedCarts, 360);

  return (
    <article
      className={`panel roi-scenario-card p-5 ${updating ? "is-updating" : ""}`}
    >
      <p className="overline mb-2">{label}</p>
      <div
        className={`roi-kpi text-[26px] font-medium tracking-tight text-primary ${updating ? "is-updating" : ""}`}
      >
        {formatCurrency(animatedNet)}
      </div>
      <p className="mt-1 text-[13px] text-on-surface/60">Net to store / month</p>
      <dl className="mt-4 space-y-2 text-[13px] text-on-surface/75">
        <Row
          label="Abandoned carts"
          value={formatNumber(animatedAbandoned)}
          updating={updating}
        />
        <Row
          label="Recovered orders"
          value={formatNumber(animatedOrders, 1)}
          updating={updating}
        />
        <Row
          label="Recovered revenue"
          value={formatCurrency(animatedRevenue)}
          updating={updating}
        />
        <Row
          label={`Commission (${formatPercent(commissionRate)})`}
          value={formatCurrency(animatedCommission)}
          updating={updating}
        />
        <Row
          label="Assumed recovery rate"
          value={formatPercent(recoveryRate)}
          updating={updating}
        />
      </dl>
    </article>
  );
}

function Field({
  label,
  hint,
  value,
  onChange,
  prefix,
  suffix,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-on-surface">
        {label}
      </span>
      <div className="relative">
        {prefix ? (
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-on-surface/50">
            {prefix}
          </span>
        ) : null}
        <input
          className={`input-field ${prefix ? "pl-8" : ""} ${suffix ? "pr-10" : ""}`}
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {suffix ? (
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 font-mono text-[12px] text-on-surface/50">
            {suffix}
          </span>
        ) : null}
      </div>
      {hint ? (
        <span className="mt-1 block text-[13px] text-on-surface/55">{hint}</span>
      ) : null}
    </label>
  );
}

function Row({
  label,
  value,
  updating,
}: {
  label: string;
  value: string;
  updating?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt>{label}</dt>
      <dd
        className={`roi-row-value font-mono text-on-surface ${updating ? "is-updating" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}
