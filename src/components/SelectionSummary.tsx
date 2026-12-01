import { formatCurrency } from "@/lib/format";

type Props = {
  count: number;
  callCount: number;
  totalEv: number;
  closerHours: number;
  evPerHour: number;
};

export function SelectionSummary({
  count,
  callCount,
  totalEv,
  closerHours,
  evPerHour,
}: Props) {
  if (count === 0) return null;

  return (
    <div className="glow-lime sticky bottom-4 z-20 rounded-[24px] border border-border-subtle bg-neutral/95 px-5 py-4 backdrop-blur-md">
      <p className="overline mb-2">If you work this set today</p>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <Metric label="Carts selected" value={String(count)} />
        <Metric label="Call recommendations" value={String(callCount)} />
        <Metric label="Expected recovery" value={formatCurrency(totalEv)} />
        <Metric label="Closer hours (~10 min/call)" value={`${closerHours}h`} />
        <Metric label="EV / closer hour" value={formatCurrency(evPerHour)} accent />
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <div className="text-[13px] text-on-surface/60">{label}</div>
      <div
        className={`text-[26px] font-medium tracking-tight ${accent ? "text-primary" : "text-on-surface"}`}
      >
        {value}
      </div>
    </div>
  );
}
