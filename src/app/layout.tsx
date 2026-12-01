import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cart Priority — Abandonment Prioritization & ROI",
  description:
    "Unofficial application prototype: prioritize abandoned carts for human closers and simulate recovery ROI under a commission model.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-[26px] py-10">
          {children}
        </main>
        <footer className="border-t border-border-subtle px-[26px] py-6 text-center text-[13px] text-on-surface/50">
          Unofficial application prototype inspired by revenue-recovery
          operations. Not affiliated with or endorsed by iSellForYou.
        </footer>
      </body>
    </html>
  );
}
