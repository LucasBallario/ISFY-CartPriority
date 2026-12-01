import type { Channel } from "@/lib/types";

const styles: Record<Channel, string> = {
  call: "border-primary/40 bg-primary/15 text-primary",
  sms: "border-secondary/25 bg-secondary/10 text-secondary",
  email: "border-border-subtle bg-transparent text-on-surface/75",
};

const labels: Record<Channel, string> = {
  call: "Call",
  sms: "SMS",
  email: "Email",
};

export function ChannelBadge({ channel }: { channel: Channel }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] uppercase ${styles[channel]}`}
    >
      {labels[channel]}
    </span>
  );
}
