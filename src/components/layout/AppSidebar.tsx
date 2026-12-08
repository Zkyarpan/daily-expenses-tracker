"use client";

import { useState } from "react";
import { CaretLineLeft, CaretLineRight, Lifebuoy, Plus } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { LogoMark } from "@/components/brand/Logo";
import { useHelp } from "@/components/help/HelpCenter";
import { useQuickAdd } from "@/components/money/QuickAddProvider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { findSection, isRouteActive, NAV_SECTIONS, tourId } from "./navigation";
import { ThemeSwitch } from "./ThemeButton";

export const SIDEBAR_COOKIE = "sidebar-collapsed";

/** Wraps a control in a right-hand tooltip only while the sidebar is collapsed. */
function Tip({ children, collapsed, label }: { children: React.ReactElement; collapsed: boolean; label: string }) {
  if (!collapsed) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={10}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

/**
 * Desktop navigation (lg and up): six destinations, the active one showing
 * the pages inside it. Collapses to an icon rail; the choice is kept in a
 * cookie so the server renders the right width (no layout shift).
 */
export function AppSidebar({ initialCollapsed = false }: { initialCollapsed?: boolean }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const { openExpense } = useQuickAdd();
  const { openHelp } = useHelp();
  const activeSection = findSection(pathname);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <aside
      aria-label="Sidebar"
      data-collapsed={collapsed || undefined}
      className={cn(
        "bg-sidebar sticky top-0 z-30 hidden h-svh shrink-0 flex-col border-r transition-[width] duration-300 ease-[var(--ease-out-quart)] lg:flex print:hidden",
        collapsed ? "w-[84px]" : "w-[260px]",
      )}
    >
      {/* Brand */}
      <div className={cn("flex h-[72px] items-center gap-3 px-5", collapsed && "justify-center px-0")}>
        <Link
          href="/"
          data-tour="home"
          className="focus-visible:ring-ring flex min-w-0 items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:outline-none"
        >
          <LogoMark className="size-9" title="Daily Expenses — overview" />
          {!collapsed && (
            <span className="truncate text-[15px] font-semibold tracking-tight">
              Daily<span className="text-muted-foreground font-medium"> Expenses</span>
            </span>
          )}
        </Link>
      </div>

      {/* Primary action */}
      <div className={cn("px-4 pb-4", collapsed && "px-0")}>
        <Tip collapsed={collapsed} label="Add transaction">
          <button
            type="button"
            onClick={openExpense}
            className={cn(
              "bg-foreground text-background focus-visible:ring-ring group flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-semibold shadow-md transition-transform hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-0",
              collapsed ? "mx-auto w-11" : "w-full",
            )}
            aria-label="Add transaction"
          >
            <span className="bg-highlight text-highlight-foreground flex size-6 items-center justify-center rounded-lg transition-transform group-hover:rotate-90">
              <Plus size={14} weight="bold" aria-hidden />
            </span>
            {!collapsed && "Add transaction"}
          </button>
        </Tip>
      </div>

      <nav aria-label="Main" className={cn("flex-1 space-y-1 overflow-y-auto px-3", collapsed && "px-0")}>
        {NAV_SECTIONS.map((section) => {
          const active = activeSection?.url === section.url;
          const Icon = section.icon;
          return (
            <div key={section.url}>
              <Tip collapsed={collapsed} label={section.title}>
                <Link
                  href={section.url}
                  aria-current={active && isRouteActive(pathname, section.url) ? "page" : undefined}
                  data-tour={tourId(section.url)}
                  data-active={active || undefined}
                  className={cn(
                    "group focus-visible:ring-ring relative flex h-11 items-center gap-3 rounded-xl text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    collapsed ? "mx-auto w-11 justify-center" : "px-3",
                    active
                      ? "bg-sidebar-accent text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                      active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "",
                    )}
                  >
                    <Icon size={18} weight={active ? "fill" : "regular"} aria-hidden />
                  </span>
                  {!collapsed && <span className="truncate">{section.title}</span>}
                  {active && !collapsed && <span aria-hidden className="bg-highlight ml-auto size-1.5 rounded-full" />}
                </Link>
              </Tip>

              {/* Pages inside the active section */}
              {active && !collapsed && section.pages.length > 1 && (
                <ul className="border-border mt-1 mb-2 ml-[26px] space-y-0.5 border-l pl-3">
                  {section.pages.map((p) => {
                    const current = isRouteActive(pathname, p.url) && (p.url !== section.url || pathname === p.url);
                    return (
                      <li key={p.url}>
                        <Link
                          href={p.url}
                          aria-current={current ? "page" : undefined}
                          className={cn(
                            "focus-visible:ring-ring flex h-8 items-center rounded-lg px-2.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:outline-none",
                            current ? "text-foreground bg-sidebar-accent/80 font-semibold" : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {p.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer controls */}
      <div className={cn("space-y-1 border-t p-3", collapsed && "flex flex-col items-center px-0")}>
        <Tip collapsed={collapsed} label="Help">
          <button
            type="button"
            onClick={() => openHelp()}
            className={cn(
              "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground flex h-10 items-center gap-3 rounded-xl text-sm font-medium transition-colors",
              collapsed ? "w-11 justify-center" : "w-full px-3",
            )}
          >
            <Lifebuoy size={18} aria-hidden />
            {collapsed ? <span className="sr-only">Help</span> : "Help & support"}
          </button>
        </Tip>
        <ThemeSwitch compact={collapsed} />
        <Tip collapsed={collapsed} label="Expand sidebar">
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className={cn(
              "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground flex h-10 items-center gap-3 rounded-xl text-sm font-medium transition-colors",
              collapsed ? "w-11 justify-center" : "w-full px-3",
            )}
          >
            {collapsed ? <CaretLineRight size={18} aria-hidden /> : <CaretLineLeft size={18} aria-hidden />}
            {!collapsed && "Collapse"}
          </button>
        </Tip>
      </div>
    </aside>
  );
}
