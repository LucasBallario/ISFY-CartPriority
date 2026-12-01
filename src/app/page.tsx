import Link from "next/link";

export default function HomePage() {
  return (
    <section className="relative overflow-hidden pb-16">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />
      <p className="overline mb-4">Application prototype</p>
      <h1 className="max-w-3xl text-[clamp(40px,8vw,63px)] font-medium leading-[1.05] tracking-[-0.04em] text-on-surface">
        Call the carts that pay for the hour.
        <span className="text-primary"> Automate the rest.</span>
      </h1>
      <p className="mt-5 max-w-2xl text-[17px] leading-[1.75] text-on-surface/70">
        When recovery is commission-only, every closer minute has a real cost.
        This demo ranks abandoned carts by expected value and estimates what a
        store could net under a performance-based model.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/prioritization" className="btn-primary">
          Open prioritization
        </Link>
        <Link href="/roi" className="btn-ghost">
          Simulate ROI
        </Link>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-2">
        <article className="panel p-6">
          <p className="overline mb-2">Module 01</p>
          <h2 className="text-[26px] font-medium tracking-tight">
            Cart prioritization
          </h2>
          <p className="mt-3 text-[16px] leading-7 text-on-surface/70">
            Score fictional abandoned carts, recommend call / SMS / email, and
            see expected recovery per closer hour when you select a work set.
          </p>
        </article>
        <article className="panel p-6">
          <p className="overline mb-2">Module 02</p>
          <h2 className="text-[26px] font-medium tracking-tight">
            ROI simulator
          </h2>
          <p className="mt-3 text-[16px] leading-7 text-on-surface/70">
            Plug in traffic, abandon rate, ticket size, and commission. Compare
            conservative, expected, and optimistic recovery scenarios.
          </p>
        </article>
      </div>
    </section>
  );
}
