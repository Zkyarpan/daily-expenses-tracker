# Daily Expenses Tracker

Personal finance app for tracking expenses, managing debt/savings/loans, and visualizing spending.

> **Note:** This project is being merged into `family-space`. See `/Users/usmankhalid/Documents/Personal Projects/family-space/SPEC.md` for the unified project specification. This repo is the reference source for: expenses page, yearly analytics, trackers, CSV/PDF import wizard.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + React 19
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS v4 + shadcn/ui (new-york style, neutral base color, CSS variables)
- **Animation**: Motion (motion/react) — used by MagicUI components
- **Charts**: Recharts
- **Tables**: TanStack Table + TanStack React Query
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React
- **AI**: Google Gemini (PDF parsing)

## Commands

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run lint` — Run ESLint

## Project Structure

```
src/
├── app/              # Pages & API routes (Next.js App Router)
├── components/
│   ├── ui/           # shadcn/ui + MagicUI primitives (do not edit manually)
│   ├── shared/       # Design-system components: PageHeader, Panel, StatCard, Money, AnimatedMoney, Meter, StatusBadge, EmptyState, ErrorState, SegmentedControl, ResponsiveDialog, TiltCard
│   ├── illustrations/# Original SVG 3D illustrations (wallet, coins, cards, jar, target, receipt, piggy, trophy, chart, gauge, bell, search)
│   ├── visual/       # CategoryIcon (Phosphor duotone category tiles)
│   ├── expenses/     # Expense feature components
│   ├── yearly-charts/# Chart components
│   ├── trackers/     # Tracker components
│   ├── layout/       # AppSidebar, TopBar, MobileTabBar, SectionTabs, AccountMenu, AppFooter, CommandPalette
│   └── providers/    # Context & theme providers
├── docs/             # Feature & architecture documentation
├── entities/         # TypeScript data models / types
├── hooks/            # Custom React hooks (organized by feature)
│   ├── expenses/     # useExpenses, useExpenseMutations
│   ├── trackers/     # useTrackers, useTrackersMutations
│   └── yearly-expenses/
└── lib/              # Utilities, config, Supabase client
```

## Code Conventions

### TypeScript

- Strict mode enabled
- Use `@/*` path alias for imports (maps to `./src/*`)
- Define types/interfaces in `src/entities/`

### Imports (enforced by ESLint)

- Sorted via `eslint-plugin-simple-import-sort`
- Order: React/packages → internal `@/` imports → relative imports
- Object keys sorted (warn) via `sort-keys-fix`

### Styling

- Use Tailwind CSS utility classes; combine with `cn()` helper from `@/lib/utils`
- shadcn/ui components live in `src/components/ui/` — add new ones via `npx shadcn@latest add <component>`
- MagicUI components also land in `src/components/ui/` — add via `npx shadcn@latest add "https://magicui.design/r/<name>"`
- Colors use `oklch()` format; chart/category colors defined in `src/lib/config.ts`
- Currency formatting via `formatCurrency()` from `@/lib/utils`

### Data Fetching & State

- Server state managed with TanStack React Query (hooks in `src/hooks/`)
- Follow existing pattern: `use<Feature>` for queries, `use<Feature>Mutations` for mutations
- Demo mode fallback: app works without Supabase by using hardcoded demo data

### Components

- Feature components organized by domain in `src/components/<feature>/`
- Use shadcn/ui primitives for UI building blocks
- Forms use React Hook Form + Zod schemas

### UI Patterns

- **Skeleton loading**: Use `<Skeleton>` from `@/components/ui/skeleton` in place of spinners — shape the skeleton to match the real layout
- **Empty states**: Use `<EmptyState>` from `@/components/shared/EmptyState` (icon + heading + guidance + action)
- **Design system**: tokens live in `src/app/globals.css` (see `docs/PREMIUM_REDESIGN.md`, earlier history in `docs/UI_UX_REDESIGN.md`). Use semantic colours (`text-success`, `text-warning`, `text-destructive`, `bg-chart-1…5`) instead of raw palette classes; use `<PageHeader>`, `<StatCard>`, `<Money>`, `<Meter>` (thresholds follow `ALERT_THRESHOLDS`), `<StatusBadge>` and `<ErrorState>` from `@/components/shared/`. The dev-only reference page is `/design-system`
- **Animated numbers**: Use `<NumberTicker>` from `@/components/ui/number-ticker` for currency totals that change on interaction; always put the `$` symbol outside the ticker span
- **MagicCard**: Wrap interactive cards with `<MagicCard>` and set `border-0 shadow-none` on the inner `<Card>` to avoid double borders
- **Navigation**: six destinations (Overview, Transactions, Budgets, Insights, Goals, Settings) in `NAV_SECTIONS` (`src/components/layout/navigation.ts`); each section lists its `pages`. The sidebar, top-bar breadcrumb, `SectionTabs`, phone tab bar + More sheet and the ⌘K `CommandPalette` all read it — add new routes to a section's `pages` there
- **Profile backend**: Profile/account writes go through `/api/profile/*` route handlers (auth + Zod + same-origin + rate limit), never directly from the browser. Contract in `src/lib/profile/schemas.ts`, server helpers in `src/lib/profile/server.ts`; DB in `supabase/migrations/20261117000000_create_profiles.sql`. See `docs/FEATURE_PROFILE.md`
- **Lend & borrow / Wishlist / Savings**: `/api/ious`, `/api/wishlist`, `/api/money/overview` (shared request plumbing in `src/lib/server/http.ts`); contract + pure maths in `src/lib/money/`. Add dialogs live in `QuickAddProvider` (use `useQuickAdd()`; header "+ New" menu). DB in `supabase/migrations/20261118000000_create_ious_and_wishlist.sql`. See `docs/FEATURE_MONEY.md`
- **AI + Savings plan**: Receipt scan (`/api/receipts/scan`, `src/lib/receipts/`), assistant (`/api/assistant`, `src/lib/assistant/` — AI only parses the question; answers are computed in code), savings plan (`/api/plan/**`, `src/lib/plan/`). See `docs/FEATURE_AI_AND_PLAN.md`
- **Onboarding & engagement**: `EngagementProvider` (`src/components/onboarding/`, mounted in the protected layout) runs the first-run questions (`OnboardingWizard` → `POST /api/onboarding`; state in `user_metadata.onboarding`), the spotlight `ProductTour` (targets `data-tour="…"` attributes — keep them when editing the sidebar, top bar or tab bar), daily tips/reminders and budget-alert notifications, and live sync (online/offline, 2-min refresh, cross-tab). Use `useEngagement()` for `startTour`/`openSetup`. Device prefs and "done" flags in `src/lib/onboarding/prefs.ts`; call `markDone(id)` when a user first uses a feature. See `docs/FEATURE_ONBOARDING.md`
- **AI provider**: every AI call goes through `callAI` in `src/lib/ai/provider.ts` (Pollinations `sk_` key first, else `GOOGLE_GEMINI_API_KEY`); `GET /api/ai/status` tells the UI whether AI is available. Never call a provider directly from a route
- **Help & support**: `HelpProvider` (`src/components/help/HelpCenter.tsx`, in the protected layout) — "Need help?" panel (sidebar, phone More sheet, account menu, ⌘K, `?` key); use `useHelp().openHelp(question?)`. FAQ content in `src/lib/help/topics.ts`. `/help` page = FAQs + report form → `/api/feedback` (contract `src/lib/feedback/schemas.ts`, DB `supabase/migrations/20261120000000_create_feedback.sql`)
- **Spending alerts**: rules in `src/lib/onboarding/spendingSignals.ts` (big spend, busy day, category past last month, pace, Monday recap), shown once each by `useSpendingWatch` in `EngagementProvider`; toggle `spendingAlerts` in prefs. The daily check-in question also lives there
- **Mobile**: phones (< md) show tables as lists via `DataTable`'s `renderMobileRow` (`ExpenseMobileRow`) and transactions as the timeline; dialogs become bottom sheets (`ResponsiveDialog`); keep touch targets ≥ 44px; text fields are 16px on touch screens (globals.css) so iPhones never auto-zoom; never hide actions behind hover only (use `pointer-fine:` variants)
- **Currency**: the app currency is chosen per device in Profile → Preferences (`src/lib/currency.ts`, applied to `LOCALE_CONFIG` on load; amounts are never converted). Use `formatCurrency`/`<Money>` (hydration-safe) — never hardcode "£". Server-written text goes through `withCurrencySymbol`. Live rates + converter at `/rates` (`/api/rates`, ExchangeRate-API open endpoint, attribution required)
- **Dates**: use `<DatePicker>` from `@/components/shared/DatePicker` (value/onChange as "YYYY-MM-DD"; works inside RHF `<FormControl>`), never `<input type="date">`
- **Profile**: sections Profile / Security / Preferences / Notifications / Data (`/profile?tab=…`), sidebar on desktop and pills on phones. 404 page: `src/app/not-found.tsx`
- **App shell**: collapsible `AppSidebar` on desktop (state in the `sidebar-collapsed` cookie, read in the protected layout), sticky `TopBar` (breadcrumb, search, notifications, quick add, account), `SectionTabs` for a section's sub-pages, content max 1320px, `AppFooter`. Below `lg` the sidebar is replaced by `MobileTabBar` (Home, Activity, raised Add, Budgets, More) which respects the safe area (`--mobile-nav-h`). Logo mark in `src/components/brand/Logo.tsx` (also `src/app/icon.svg`); the "Daily Expenses" wordmark shows only in the sidebar
- **Theme**: "Evergreen & Lime" tokens in `globals.css`: canvas #F7F8F5, ink #15251E, evergreen `primary` #167D56, lime `highlight` #C9F36B for small accents, `income`/`expense` colours, and a separate dark surface ladder (`background` → `card` → `surface-raised` → `popover`). Light mode is the default. Geist Sans/Mono via the `geist` package; money uses the `.figure` class (tabular). Cards are `rounded-3xl` with the `shadow-md` token; avoid heavy gradients and glass
- **Visuals**: category tiles via `<CategoryIcon name=…>` (colour + Phosphor icon from `categoryVisual()` in `src/lib/categoryVisuals.ts`); page-level empty states pass `illustration="…"` to `<EmptyState>`; illustrations come from `src/components/illustrations/Illustrations.tsx` (pass `still` to stop the float animation). Pointer tilt via `<TiltCard>` (fine pointers only, off with reduced motion). Bento tiles use `<Panel>`. Icons: Phosphor for categories/features, Lucide for small UI controls
- **Dashboard**: pure calculations in `src/lib/dashboard/overview.ts` (tested in `tests/dashboardOverview.test.ts`); never invent income, balances or trends: tiles fall back to honest calls to action when data is missing
- **Transactions**: `/expenses` shows the date-grouped `TransactionsTimeline` (always on phones) with an optional spreadsheet Table view on md+. The add/edit form (`ExpenseFormDialog`) is a bottom sheet on phones and a dialog on desktop: Expense/Refund toggle (refunds are negative amounts), big amount field, category tile grid, Today/Yesterday chips, details behind a disclosure
- **Insights**: `/analytics` adds "In plain words" highlights from `src/lib/analyticsHighlights.ts` (tested) and the `AIInsightsPanel`; never state a comparison when the previous period has no data
- **Notifications**: `AlertsPanel` (top-bar bell) groups budget alerts into New/Earlier; alerts are already de-duplicated per category and month by `reconcileMonthAlerts`
- **SEO**: `src/lib/site.ts` (name, description, URL via `NEXT_PUBLIC_SITE_URL`); root metadata + JSON-LD in `src/app/layout.tsx`; `robots.ts`, `sitemap.ts`, `manifest.ts`, `opengraph-image.tsx`; signed-in pages are `noindex`

### General

- Unused vars prefixed with `_` (ESLint configured)
- Prettier with `prettier-plugin-tailwindcss` for class sorting
- Keep config (categories, tags, members, locale) in `src/lib/config.ts`
- See `src/docs/` for feature-level documentation
