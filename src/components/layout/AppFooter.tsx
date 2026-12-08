"use client";

import { Lock } from "@phosphor-icons/react";
import Link from "next/link";

import { useDisplayCurrency } from "@/components/currency/CurrencyTools";
import { currencyName } from "@/lib/currency";

/**
 * A quiet footer under every signed-in page: privacy note, the display
 * currency and links to About (project + open-source attribution) and Help.
 * Navigation itself lives in the sidebar / tab bar.
 */
export function AppFooter() {
  const year = new Date().getFullYear();
  const currency = useDisplayCurrency();

  return (
    <footer className="text-muted-foreground mx-auto w-full max-w-[1320px] px-4 pt-2 pb-8 text-xs sm:px-6 lg:px-10 print:hidden">
      <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <Lock size={14} weight="duotone" className="text-primary shrink-0" aria-hidden />
          Your records are private to your account · Amounts in {currencyName(currency)} ({currency})
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/credits" className="hover:text-foreground inline-flex min-h-9 items-center transition-colors sm:min-h-0">
            About &amp; credits
          </Link>
          <Link href="/help" className="hover:text-foreground inline-flex min-h-9 items-center transition-colors sm:min-h-0">
            Help
          </Link>
          <span className="pointer-coarse:hidden">
            <kbd className="bg-card rounded-md px-1.5 py-0.5 font-sans text-[10px] font-semibold shadow-sm">⌘K</kbd> to search
          </span>
          <span>© {year}</span>
        </div>
      </div>
    </footer>
  );
}
