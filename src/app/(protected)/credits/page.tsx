import type { Metadata } from "next";

import { WalletIllustration } from "@/components/illustrations/Illustrations";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";

export const metadata: Metadata = { title: "About & credits · Daily Expenses" };

/** Open-source libraries the app is built on (from package.json), with their licences. */
const LIBRARIES: { href: string; licence: string; name: string; use: string }[] = [
  { href: "https://nextjs.org", licence: "MIT", name: "Next.js", use: "App framework" },
  { href: "https://react.dev", licence: "MIT", name: "React", use: "User interface" },
  { href: "https://supabase.com", licence: "MIT", name: "Supabase JS", use: "Sign-in and database" },
  { href: "https://tailwindcss.com", licence: "MIT", name: "Tailwind CSS", use: "Styling" },
  { href: "https://ui.shadcn.com", licence: "MIT", name: "shadcn/ui", use: "Component recipes" },
  { href: "https://www.radix-ui.com", licence: "MIT", name: "Radix UI", use: "Accessible primitives" },
  { href: "https://magicui.design", licence: "MIT", name: "Magic UI", use: "Animated components" },
  { href: "https://phosphoricons.com", licence: "MIT", name: "Phosphor Icons", use: "Category and feature icons" },
  { href: "https://lucide.dev", licence: "ISC", name: "Lucide", use: "Interface icons" },
  { href: "https://vercel.com/font", licence: "SIL OFL 1.1", name: "Geist", use: "Typeface" },
  { href: "https://recharts.org", licence: "MIT", name: "Recharts", use: "Charts" },
  { href: "https://tanstack.com", licence: "MIT", name: "TanStack Query & Table", use: "Data fetching and tables" },
  { href: "https://motion.dev", licence: "MIT", name: "Motion", use: "Animation" },
  { href: "https://zod.dev", licence: "MIT", name: "Zod", use: "Validation" },
  { href: "https://react-hook-form.com", licence: "MIT", name: "React Hook Form", use: "Forms" },
  { href: "https://sonner.emilkowal.ski", licence: "MIT", name: "Sonner", use: "Toasts" },
];

const LINK = "text-primary font-medium underline-offset-4 hover:underline";

export default function CreditsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="About & credits"
        description="Who made this app, the coursework it belongs to, and the open-source work it stands on."
      />

      <section className="bg-card relative overflow-hidden rounded-3xl p-6 shadow-md sm:p-8">
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div className="max-w-2xl space-y-3">
            <p className="text-primary text-xs font-semibold tracking-wider uppercase">Original project</p>
            <h2 className="text-2xl font-semibold tracking-tight">Daily Expenses Tracker</h2>
            <p className="text-muted-foreground leading-7">
              A self-hosted expense tracker built with Next.js, Supabase and shadcn/ui, created by{" "}
              <strong className="text-foreground font-semibold">Usman Khalid Mian</strong> and released under the{" "}
              <strong className="text-foreground font-semibold">MIT License</strong> (Copyright © 2025 Usman Khalid
              Mian). The licence notice is kept in the repository&apos;s <code className="text-sm">LICENSE</code> file.
            </p>
            <p className="text-muted-foreground leading-7">
              This version extends the original for <strong className="text-foreground font-semibold">CN7021</strong>{" "}
              coursework: budgets with automatic alerts, analytics and reports, savings goals, lend &amp; borrow, a
              wishlist, receipt scanning and a redesigned interface.
            </p>
          </div>
          <WalletIllustration still className="mx-auto w-40 md:w-48" />
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Icons & artwork" description="Credits required by the artwork licences.">
          <ul className="space-y-3 text-sm leading-6">
            <li>
              <a href="https://www.flaticon.com/free-icons/budget" title="budget icons" className={LINK}>
                Budget icons created by Mehwish - Flaticon
              </a>
            </li>
            <li>
              Category and feature icons by{" "}
              <a href="https://phosphoricons.com" className={LINK}>
                Phosphor Icons
              </a>
              ; interface icons by{" "}
              <a href="https://lucide.dev" className={LINK}>
                Lucide
              </a>
              .
            </li>
            <li className="text-muted-foreground">
              The dimensional wallet, coin, jar, gauge and other illustrations were drawn for this app as SVG.
            </li>
          </ul>
        </Panel>

        <Panel title="Data services" description="Outside services some features rely on.">
          <ul className="space-y-3 text-sm leading-6">
            <li>
              Exchange rates by{" "}
              <a href="https://www.exchangerate-api.com" className={LINK}>
                ExchangeRate-API
              </a>{" "}
              (open access endpoint, attribution shown on the Exchange rates page).
            </li>
            <li>
              AI features (receipt scanning, insights, the assistant&apos;s question parsing) use Pollinations or
              Google Gemini when the server is configured with a key. Figures in answers are always calculated from
              your own records.
            </li>
          </ul>
        </Panel>
      </div>

      <Panel title="Open-source libraries" description="Used under their own licences. Thank you to every maintainer." flush>
        <ul className="divide-border grid divide-y sm:grid-cols-2 sm:divide-y-0">
          {LIBRARIES.map((lib) => (
            <li key={lib.name} className="flex items-center justify-between gap-3 px-5 py-3 sm:px-6">
              <div className="min-w-0">
                <a href={lib.href} className="font-medium underline-offset-4 hover:underline">
                  {lib.name}
                </a>
                <p className="text-muted-foreground truncate text-xs">{lib.use}</p>
              </div>
              <span className="bg-surface-raised text-muted-foreground shrink-0 rounded-full px-2.5 py-1 text-xs font-medium">
                {lib.licence}
              </span>
            </li>
          ))}
        </ul>
        <div className="h-3" />
      </Panel>
    </div>
  );
}
