"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Camera,
  CaretDown,
  Gift,
  MagnifyingGlass,
  Plus,
  UploadSimple,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { AlertsPanel } from "@/components/alerts/AlertsPanel";
import { LogoMark } from "@/components/brand/Logo";
import { useQuickAdd } from "@/components/money/QuickAddProvider";
import { useAlerts } from "@/components/providers/context/AlertsContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getIsDemoMode } from "@/lib/supabase";
import { cn } from "@/lib/utils";

import { AccountMenu, openSearch } from "./AccountMenu";
import { CommandPalette } from "./CommandPalette";
import { findPage, findSection } from "./navigation";
import { BAR_ICON_BUTTON } from "./styles";

function AlertsBell() {
  const { alerts, dismiss, dismissAll, markAllAsRead, markAsRead, unreadCount } = useAlerts();
  return (
    <AlertsPanel
      alerts={alerts}
      unreadCount={unreadCount}
      onMarkAsRead={markAsRead}
      onMarkAllAsRead={markAllAsRead}
      onDismiss={dismiss}
      onDismissAll={dismissAll}
    />
  );
}

/**
 * Quick add: the main button adds a transaction straight away; the caret
 * opens the less frequent adds (receipt scan, IOUs, wishlist, import).
 */
function QuickAdd() {
  const { openExpense, openIou, openReceiptScan, openWishlist } = useQuickAdd();
  const signedIn = !getIsDemoMode();

  return (
    <div className="hidden items-center sm:flex" data-tour="new">
      <button
        type="button"
        onClick={openExpense}
        className="bg-primary text-primary-foreground focus-visible:ring-ring flex h-10 items-center gap-2 rounded-l-full pr-3 pl-4 text-sm font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] transition-colors hover:bg-primary/92 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <Plus size={16} weight="bold" aria-hidden />
        Add
      </button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label="More ways to add"
          className="bg-primary text-primary-foreground focus-visible:ring-ring flex h-10 items-center rounded-r-full border-l border-white/20 pr-3 pl-2 transition-colors hover:bg-primary/92 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <CaretDown size={14} weight="bold" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={10} className="w-64">
          <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">Add something else</DropdownMenuLabel>
          {signedIn && (
            <>
              <DropdownMenuItem onSelect={openReceiptScan} className="h-10 rounded-xl">
                <Camera aria-hidden />
                Scan a receipt
                <span className="bg-highlight text-highlight-foreground ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold">AI</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => openIou({ direction: "lent" })} className="h-10 rounded-xl">
                <ArrowUpRight aria-hidden />
                Money I lent
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => openIou({ direction: "borrowed" })} className="h-10 rounded-xl">
                <ArrowDownLeft aria-hidden />
                Money I borrowed
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => openWishlist()} className="h-10 rounded-xl">
                <Gift aria-hidden />
                Wishlist item
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem asChild className="h-10 rounded-xl">
            <Link href="/import-expenses">
              <UploadSimple aria-hidden />
              Import a bank statement
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** True once the page has scrolled, to give the pinned bar a hairline and blur. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return scrolled;
}

/**
 * Top bar: where you are (section › page), search, notifications, quick add
 * and your avatar. On phones the logo replaces the breadcrumb and the add
 * button moves to the tab bar.
 */
export function TopBar() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const section = findSection(pathname);
  const current = findPage(pathname);
  // Show "Section / Page" whenever the page name differs from the section name.
  const showSection = section && current && current.title !== section.title;

  return (
    <header
      aria-label="Application header"
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow] duration-200 print:hidden",
        scrolled
          ? "bg-background/80 supports-[backdrop-filter]:bg-background/70 shadow-[0_1px_0_var(--border)] backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center gap-2 px-4 sm:px-6 lg:h-[72px] lg:px-10">
        <Link href="/" aria-label="Overview" className="focus-visible:ring-ring -ml-0.5 shrink-0 rounded-xl focus-visible:ring-2 focus-visible:outline-none lg:hidden">
          <LogoMark className="size-9" />
        </Link>

        <div className="min-w-0 flex-1 pl-1 lg:pl-0">
          {current && (
            <p className="flex min-w-0 items-center gap-1.5 text-sm">
              {showSection && (
                <>
                  <Link href={section.url} className="text-muted-foreground hover:text-foreground hidden truncate transition-colors sm:inline">
                    {section.title}
                  </Link>
                  <span aria-hidden className="text-muted-foreground/60 hidden sm:inline">
                    /
                  </span>
                </>
              )}
              <span className="truncate font-semibold tracking-tight">{current.title}</span>
            </p>
          )}
        </div>

        <CommandPalette />

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={openSearch}
            data-tour="search"
            aria-label="Search (⌘K)"
            className="bg-card text-muted-foreground hover:text-foreground focus-visible:ring-ring hidden h-10 w-56 items-center gap-2 rounded-full px-4 text-sm shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none xl:flex"
          >
            <MagnifyingGlass size={16} weight="bold" aria-hidden />
            Search
            <kbd className="bg-muted text-muted-foreground ml-auto rounded-md px-1.5 py-0.5 font-sans text-[10px] font-semibold">⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={openSearch}
            data-tour="search"
            aria-label="Search (⌘K)"
            className={cn(BAR_ICON_BUTTON, "hover:bg-card focus-visible:ring-ring flex items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none xl:hidden")}
          >
            <MagnifyingGlass size={19} weight="bold" aria-hidden />
          </button>
          <span className="flex" data-tour="alerts">
            <AlertsBell />
          </span>
          <QuickAdd />
          <span className="ml-1 flex" data-tour="account">
            <AccountMenu />
          </span>
        </div>
      </div>
    </header>
  );
}
