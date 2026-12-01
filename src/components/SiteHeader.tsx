import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/prioritization", label: "Prioritization" },
  { href: "/roi", label: "ROI Simulator" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-border-subtle/80 bg-neutral/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-[26px] py-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            aria-label="iSellForYou — Cart Priority home"
          >
            <Image
              src="/brand/isfy-logo.svg"
              alt="iSellForYou"
              width={176}
              height={40}
              priority
              className="h-7 w-auto sm:h-8"
            />
            <span className="hidden h-5 w-px bg-border-subtle sm:block" aria-hidden />
            <span className="hidden text-[13px] font-semibold tracking-tight text-on-surface/80 sm:inline">
              Cart Priority
            </span>
          </Link>
          <span className="hidden rounded-full border border-border-subtle px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-on-surface/80 md:inline">
            Unofficial prototype
          </span>
        </div>
        <nav className="flex items-center gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-4 py-3 text-[13px] font-semibold text-on-surface transition-colors hover:bg-surface hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
