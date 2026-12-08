"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { findSection, isRouteActive } from "./navigation";

/**
 * Pill tabs for the pages inside the current section (e.g. Transactions →
 * All · Import · Lend & borrow). Rendered by the app shell above every page,
 * so related features stay one tap away without crowding the main nav.
 * Scrolls sideways on narrow phones.
 */
export function SectionTabs() {
  const pathname = usePathname();
  const section = findSection(pathname);
  if (!section || section.pages.length < 2) return null;

  return (
    <nav aria-label={`${section.title} pages`} className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0 print:hidden">
      <ul className="bg-card/70 inline-flex gap-1 rounded-full p-1 shadow-sm">
        {section.pages.map((p) => {
          const active = isRouteActive(pathname, p.url);
          const Icon = p.icon;
          return (
            <li key={p.url}>
              <Link
                href={p.url}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-visible:ring-ring flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none",
                  active ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon size={15} weight={active ? "fill" : "bold"} aria-hidden />
                {p.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
