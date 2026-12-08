import {
  ArrowsLeftRight,
  Bank,
  ChartBar,
  ChartLineUp,
  Checks,
  CurrencyCircleDollar,
  Database,
  Gauge,
  Gear,
  Gift,
  HandCoins,
  House,
  type Icon,
  Info,
  Lifebuoy,
  Receipt,
  Sparkle,
  Target,
  UploadSimple,
  UserCircle,
} from "@phosphor-icons/react";

export interface NavItem {
  /** One-line description, shown in menus and the ⌘K palette. */
  hint: string;
  icon: Icon;
  /** Sub-pages reached from this one, which keep its link highlighted. */
  related?: string[];
  title: string;
  url: string;
}

/** One of the six primary destinations, with the pages that live inside it. */
export interface NavSection extends NavItem {
  /** Pages inside this section, shown as tabs at the top of each of them (first = the section's own page). */
  pages: NavItem[];
  /** Shorter label for the phone tab bar. */
  short?: string;
}

const page = (title: string, url: string, icon: Icon, hint: string, related?: string[]): NavItem => ({
  hint,
  icon,
  related,
  title,
  url,
});

/**
 * Single source of truth for app navigation. The sidebar, the top bar title,
 * the in-page section tabs, the phone tab bar and "More" sheet, the footer
 * and the ⌘K palette all read from here — add new routes to a section.
 *
 * Six destinations keep the app simple; everything else lives inside the
 * section it belongs to (progressive disclosure):
 * - Transactions: all expenses, import, lend & borrow
 * - Insights: analytics, yearly charts, Ask AI
 * - Goals: savings plan, trackers, wishlist
 * - Settings: profile, exchange rates, help, about
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    ...page("Overview", "/", House, "Your money at a glance"),
    pages: [],
    short: "Home",
  },
  {
    ...page("Transactions", "/expenses", Receipt, "Add, search and edit what you spend"),
    pages: [
      page("All transactions", "/expenses", Receipt, "Add, search and edit what you spend"),
      page("Import", "/import-expenses", UploadSimple, "CSV or PDF bank statements"),
      page("Lend & borrow", "/lend-borrow", HandCoins, "Who owes who, and what's settled"),
    ],
  },
  {
    ...page("Budgets", "/budgets", Gauge, "Monthly limits per category, with alerts"),
    pages: [],
  },
  {
    ...page("Insights", "/analytics", ChartLineUp, "Trends, categories and reports"),
    pages: [
      page("Analytics", "/analytics", ChartLineUp, "Compare periods and export reports"),
      page("Yearly charts", "/yearly-charts", ChartBar, "Month, category and member charts"),
      page("Ask AI", "/assistant", Sparkle, "Ask about your money in plain English"),
    ],
  },
  {
    ...page("Goals", "/plan", Target, "Savings goals, bills and what's left"),
    pages: [
      page("Savings plan", "/plan", Target, "Salary, bills, goals and what's left"),
      page("Trackers", "/trackers", Checks, "Debt, savings and loans"),
      page("Wishlist", "/wishlist", Gift, "Things to buy and save up for"),
    ],
  },
  {
    ...page("Settings", "/profile", Gear, "Profile, currency, appearance and data"),
    pages: [
      page("Settings", "/profile", UserCircle, "Profile, security, preferences and data"),
      page("Exchange rates", "/rates", CurrencyCircleDollar, "Live rates and a converter"),
      page("Help", "/help", Lifebuoy, "FAQs, the tour and report a problem"),
      page("About", "/credits", Info, "Project, coursework and credits"),
    ],
  },
];

/** Every URL that belongs to a section (its own page plus its inner pages). */
const sectionUrls = (section: NavSection) => [section.url, ...section.pages.map((p) => p.url)];

export const isRouteActive = (pathname: string, url: string) =>
  url === "/" ? pathname === "/" : pathname === url || pathname.startsWith(`${url}/`);

/** True on the item's own page and on its related sub-pages. */
export const isItemActive = (pathname: string, item: NavItem) =>
  [item.url, ...(item.related ?? [])].some((url) => isRouteActive(pathname, url));

/** The primary section that owns the current route. */
export const findSection = (pathname: string): NavSection | null =>
  NAV_SECTIONS.find((s) => sectionUrls(s).some((url) => isRouteActive(pathname, url))) ?? null;

/** The specific page (inside its section) for the current route. */
export const findPage = (pathname: string): NavItem | null => {
  const section = findSection(pathname);
  if (!section) return null;
  return section.pages.find((p) => isRouteActive(pathname, p.url)) ?? section;
};

// ─────────────────────────────────────────────────────────────────────────────
// Flat groups for the ⌘K palette, footer, help page and 404 page.
// ─────────────────────────────────────────────────────────────────────────────

export interface NavGroup {
  items: NavItem[];
  /** Group heading. */
  label: string;
}

/** Every page grouped by section, for the ⌘K palette. */
export const ALL_NAV_GROUPS: NavGroup[] = NAV_SECTIONS.map((s) => ({
  items: s.pages.length ? s.pages : [s],
  label: s.title,
}));

/** The six destinations as one group (404 page, help page shortcuts). */
export const NAV_GROUPS: NavGroup[] = [{ items: NAV_SECTIONS, label: "Pages" }];

/** Extra shortcuts in ⌘K that are not pages of their own. */
export const SHORTCUTS_GROUP: NavGroup = {
  items: [
    page("Load sample data", "/profile?tab=data", Database, "Fill the app with realistic test data"),
    page("Currency & appearance", "/profile?tab=preferences", ArrowsLeftRight, "Pick your currency and theme"),
    page("Bank statement import", "/import-expenses", Bank, "CSV or PDF"),
  ],
  label: "Shortcuts",
};

/** `data-tour` id for a nav link, targeted by the product tour (e.g. "nav-expenses"). */
export const tourId = (url: string) => `nav-${url === "/" ? "home" : url.slice(1)}`;
