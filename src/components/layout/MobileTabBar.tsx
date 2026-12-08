"use client";

import { useState } from "react";
import { DotsThreeOutline, Lifebuoy, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useHelp } from "@/components/help/HelpCenter";
import { useQuickAdd } from "@/components/money/QuickAddProvider";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { openSearch } from "./AccountMenu";
import { findSection, isRouteActive, NAV_SECTIONS, type NavItem } from "./navigation";
import { ThemeSwitch } from "./ThemeButton";

const TAB_URLS = ["/", "/expenses", "/budgets"] as const;
const tabs = TAB_URLS.map((url) => NAV_SECTIONS.find((s) => s.url === url)!);
const moreSections = NAV_SECTIONS.filter((s) => !TAB_URLS.includes(s.url as (typeof TAB_URLS)[number]));

function Tab({ active, item, label }: { active: boolean; item: NavItem; label: string }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.url}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition-colors",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-highlight text-highlight-foreground")}>
        <Icon size={20} weight={active ? "fill" : "regular"} aria-hidden />
      </span>
      {label}
    </Link>
  );
}

/**
 * Native-style tab bar for phones and tablets (below lg): Home, Transactions,
 * a raised Add button, Budgets and More. Sits above the home indicator
 * (safe-area inset); pages pad their bottom by --mobile-nav-h so it never
 * covers content.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const section = findSection(pathname);
  const { openExpense } = useQuickAdd();
  const { openHelp } = useHelp();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = section ? moreSections.some((s) => s.url === section.url) : false;

  return (
    <>
      <nav
        aria-label="Main"
        className="bg-card/92 supports-[backdrop-filter]:bg-card/80 fixed inset-x-0 bottom-0 z-40 border-t shadow-[0_-8px_24px_-16px_rgb(0_0_0/0.25)] backdrop-blur-xl lg:hidden print:hidden"
      >
        <div className="safe-bottom mx-auto flex h-auto max-w-lg items-stretch gap-1 px-2 pt-1.5">
          <div className="flex h-[var(--mobile-nav-h)] flex-1 items-start gap-1 pt-0.5">
            <Tab item={tabs[0]} label={tabs[0].short ?? tabs[0].title} active={section?.url === "/"} />
            <Tab item={tabs[1]} label="Activity" active={section?.url === "/expenses"} />
            <div className="flex flex-1 justify-center">
              <button
                type="button"
                onClick={openExpense}
                aria-label="Add transaction"
                data-tour="new-mobile"
                className="bg-foreground text-background focus-visible:ring-ring -mt-5 flex size-14 items-center justify-center rounded-[20px] shadow-xl ring-4 ring-[var(--background)] transition-transform focus-visible:ring-2 active:scale-95"
              >
                <span className="bg-highlight text-highlight-foreground flex size-8 items-center justify-center rounded-xl">
                  <Plus size={18} weight="bold" aria-hidden />
                </span>
              </button>
            </div>
            <Tab item={tabs[2]} label={tabs[2].title} active={section?.url === "/budgets"} />
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              data-tour="menu"
              aria-expanded={moreOpen}
              className={cn(
                "flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition-colors",
                moreActive ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span className={cn("flex h-7 w-12 items-center justify-center rounded-full", moreActive && "bg-highlight text-highlight-foreground")}>
                <DotsThreeOutline size={20} weight={moreActive ? "fill" : "regular"} aria-hidden />
              </span>
              More
            </button>
          </div>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="gap-0 overflow-y-auto px-4 pt-3 lg:hidden">
          <span aria-hidden className="bg-border mx-auto mb-2 h-1.5 w-10 shrink-0 rounded-full" />
          <SheetHeader className="px-1 pt-1 pb-3 text-left">
            <SheetTitle className="text-lg font-semibold tracking-tight">More</SheetTitle>
            <SheetDescription className="sr-only">Insights, goals, settings and more pages</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 pb-4">
            {[...moreSections, NAV_SECTIONS[1]].map((s) => (
              <section key={s.url}>
                <h2 className="text-muted-foreground px-1 pb-1.5 font-sans text-xs font-semibold tracking-wide uppercase">{s.title}</h2>
                <ul className="bg-surface-raised grid grid-cols-2 gap-1 rounded-2xl p-1">
                  {(s.pages.length ? s.pages : [s]).map((p) => {
                    const active = isRouteActive(pathname, p.url);
                    const Icon = p.icon;
                    return (
                      <li key={p.url}>
                        <Link
                          href={p.url}
                          onClick={() => setMoreOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-12 items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition-colors",
                            active ? "bg-card shadow-sm" : "hover:bg-card/70",
                          )}
                        >
                          <Icon size={18} weight={active ? "fill" : "duotone"} className={active ? "text-primary" : "text-muted-foreground"} aria-hidden />
                          <span className="truncate">{p.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            <div className="grid grid-cols-2 gap-2 border-t pt-4">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  openSearch();
                }}
                className="bg-surface-raised flex min-h-12 items-center gap-2.5 rounded-xl px-3 text-sm font-medium"
              >
                <MagnifyingGlass size={18} aria-hidden />
                Search
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  openHelp();
                }}
                className="bg-surface-raised flex min-h-12 items-center gap-2.5 rounded-xl px-3 text-sm font-medium"
              >
                <Lifebuoy size={18} aria-hidden />
                Help
              </button>
              <div className="bg-surface-raised col-span-2 rounded-xl">
                <ThemeSwitch />
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
