# Premium redesign: "Evergreen & Lime"

CN7021 coursework · Daily Expenses Tracker · December 2026 · branch `feat/premium-redesign`

This document records the full visual and interaction redesign of the app: what changed, why, how
the budget monitoring and alerts work, and how the result was checked. Figures and results below
are the ones actually observed. Anything not yet measured is marked **pending** rather than estimated.

Screenshots: `docs/images/premium-redesign/before/` (original UI) and `.../after/` (this redesign).

---

## 1. Goals

| Requirement (brief) | How it is met |
| --- | --- |
| Distinctive, premium, simple. Not a generic dashboard | Own token set, Geist type, original 3D-style SVG illustrations, bento layout |
| Mobile-first, accessible | Bottom tab bar, bottom sheets, ≥ 44px targets on primary controls, status always icon + words |
| Never invent balances, income or trends | All dashboard maths in pure, tested functions; tiles show calls to action when data is missing |
| Preserve every working feature | No route, API or database change; spreadsheet table, import, receipt scan, IOUs, wishlist, plan, trackers kept |
| No unnecessary dependencies | `package.json` unchanged: Geist and Phosphor were already installed |
| Keep attribution and academic information | About & credits page rebuilt from `LICENSE`, the Flaticon credit kept verbatim |

## 2. Visual system

**Palette** (`src/app/globals.css`, oklch tokens):

| Token | Light | Use |
| --- | --- | --- |
| `background` | #F7F8F5 canvas | Page |
| `card` | #FFFFFF | Surfaces (`rounded-3xl`, `shadow-md`) |
| `foreground` | #15251E ink | Text, primary dark buttons |
| `primary` | #167D56 evergreen | Actions, progress, focus rings |
| `highlight` | #C9F36B lime | Small accents only (add button plus, chips) |
| `success` / `warning` / `destructive` / `info` | Semantic | Always paired with an icon and a word |
| `income` / `expense` | Semantic | Refunds (+) vs spending (−) |

Dark mode has its own surface ladder (`background` → `card` → `surface-raised` → `popover`). It is
not an inverted light theme. Light is the default; the system theme is still respected when chosen.

**Type:** Geist Sans for everything; money uses `.figure` (tabular numbers, tight tracking), so
columns of amounts line up.

**Icons:** Phosphor (duotone) for categories and features, shown as `<CategoryIcon>` tiles whose
colour comes from `categoryVisual()` in `src/lib/categoryVisuals.ts`. Lucide is kept for small UI controls.

**3D illustrations** (`src/components/illustrations/Illustrations.tsx`): wallet, coins, cards, jar,
target, receipt, piggy bank, trophy, chart, gauge, bell and search. They are drawn as SVG with
gradients and a soft ground shadow, so there is no WebGL and nothing to download. They float gently.
`still` turns the float off, and so does `prefers-reduced-motion`. `<TiltCard>` adds pointer tilt on
fine pointers only.

**Components added** (`src/components/shared/`): `Panel` (bento tile), `SegmentedControl` (radio
group with a sliding thumb and arrow keys), `ResponsiveDialog` (dialog on desktop, bottom sheet on
phones), `AnimatedMoney` (count-up that is hydration-safe and announces only the final value), and
`TiltCard`. `EmptyState` gained an `illustration` prop.

A dev-only reference page at `/design-system` shows every illustration, category tile, control,
budget card state and the notification centre with fixed example data.

## 3. Information architecture

Six destinations (`NAV_SECTIONS` in `src/components/layout/navigation.ts`):

| Section | Pages |
| --- | --- |
| Overview | `/` |
| Transactions | `/expenses`, `/import-expenses`, `/lend-borrow` |
| Budgets | `/budgets` |
| Insights | `/analytics`, `/yearly-charts`, `/assistant` |
| Goals | `/plan`, `/trackers`, `/wishlist` |
| Settings | `/profile`, `/rates`, `/help`, `/credits` |

- **Desktop:** collapsible sidebar (state kept in a cookie so the first paint is right), sticky top
  bar with breadcrumb, search (⌘K), notifications, quick add and account, plus pill tabs for a
  section's pages.
- **Phones (< 1024px):** bottom tab bar (Home, Activity, a raised **Add**, Budgets, More). It
  respects the iOS safe area. More opens a sheet with the remaining sections, search, help and theme.

The sidebar, breadcrumb, tabs, phone bar and command palette all read the same list, so a new page
is added in one place.

## 4. Screens

- **Sign in / sign up / reset:** split screen with a wallet-and-coins scene and two example chips
  (labelled as examples); a single column on phones. Fields validate with `aria-invalid`, focus moves
  to the first error, and the button cannot submit twice. Social sign-in is not shown because none is
  configured.
- **Overview:** a bento grid. The hero shows "left from your income" only when a monthly income is
  saved; otherwise it shows what was spent. Budget health ring and counts; income, spending and
  savings tiles; cumulative spending this month vs the same days last month; top categories; recent
  transactions; upcoming bills; one factual insight.
- **Add transaction:** a bottom sheet on phones, a dialog on desktop. Expense/Refund toggle, a large
  amount field, a grid of category tiles (no category is pre-selected, so nothing is mis-filed by
  default), Today/Yesterday chips plus a date picker, and note/place behind "More details". A
  double-submit guard and a short "Saved" confirmation follow. Queries are invalidated so the
  dashboard updates immediately.
- **Transactions:** a timeline grouped by day with day totals, search, category chips, and
  edit/delete (one menu on phones, buttons on desktop). The spreadsheet table remains as an optional
  "Table" view on larger screens. CSV export neutralises spreadsheet formulas.
- **Budgets:** see §5.
- **Insights:** an "In plain words" panel (§6), charts, reports and exports, with the AI insights
  panel as a secondary card.
- **Goals / Settings / About:** illustrated empty and demo states. About & credits rebuilt (§8).
- **Onboarding:** name and currency, goals, income, bills, savings goal, reminders. Every step can be
  skipped, each has an illustration, and the finish shows a trophy. The currency is applied once at
  the end (it needs one reload) and the tour resumes afterwards.

## 5. Budget monitoring and automated alerts

**Data:** budgets are per user, category and month. Spending is the sum of that user's real
expenses for the category in the month (`BudgetWithSpending`). Nothing on the budget screens is
estimated.

**Thresholds:** `ALERT_THRESHOLDS` in `src/entities/Alert.ts`. Below 80% is healthy, 80–99.99% is a
warning, and 100% or more is critical (over budget is a display detail of critical). The same
thresholds drive `budgetHealth()` on the dashboard, the budget card colours and tick mark, and the
alerts. One rule, used everywhere.

**Alerts:** generated deterministically from `BudgetWithSpending`, never by AI. They are
de-duplicated by the key `user:year:month:category:threshold`, and `reconcileMonthAlerts` replaces a
warning when the same category becomes critical, so a category never shows two alerts. The redesign
did not change this logic. It changed how alerts are shown:

- The **notification centre** (bell in the top bar) groups alerts into **New** and **Earlier**. Read
  state is visible (dot plus bold name) and announced to screen readers ("unread"/"read"). Each alert
  shows its category tile, status icon and word, month, relative time, a meter and a plain sentence.
  The panel offers Read all, Clear, per-alert dismiss and a link to Budgets.
- The **budget card** shows the remaining or over amount, a bar with a tick at the 80% alert point,
  "spent of limit · %", days left and an "about £x a day" allowance (remaining ÷ days left). For
  categories that are over, it suggests pausing the category instead of showing an allowance.
- The **budget summary** headline names the driver: "1 budget is over the limit", "2 budgets are
  close to the limit", or "All budgets on track".

## 6. Plain-language insights

`src/lib/analyticsHighlights.ts` turns the same `AnalyticsResult` the charts use into short
sentences: the total for the period; a comparison only when the previous period had spending; the
biggest category with its share; the busiest and lightest months (ignoring empty months); and budget
use when budgets exist. If the data can't support a sentence, it is left out.

## 7. Accessibility

- Status is never shown by colour alone: an icon and a word always accompany it (budgets, alerts,
  transactions where "−/+" and screen-reader text mark the direction).
- Segmented controls are radio groups with arrow-key support. The category pickers are radio grids,
  and dialogs/sheets trap focus (Radix).
- Visible focus rings (`ring-4 ring-primary/15` on fields, `focus-visible` on controls).
- `prefers-reduced-motion` stops the float, tilt, count-up and progress animations.
- Phone text fields are 16px so iOS doesn't zoom; the large amount field is exempt because it is larger.
- Actions are never hover-only on touch screens (`pointer-fine:` variants).

## 8. Attribution and academic information

The About & credits page (`/credits`) states only what the repository records:

- The original project, Daily Expenses Tracker by Usman Khalid Mian, MIT License, Copyright © 2025
  (from `LICENSE`).
- The CN7021 coursework extension.
- "Budget icons created by Mehwish - Flaticon", with the original link, kept verbatim.
- Phosphor and Lucide icons, ExchangeRate-API, the AI providers, and the open-source libraries with
  their licences.

## 9. Testing and verification

### Automated tests (node:test via tsx)

| Suite | Result |
| --- | --- |
| `tests/dashboardOverview.test.ts` (overview maths, budget health, headline, bills, insight) | 16 / 16 pass |
| `tests/analyticsHighlights.test.ts` (plain-language highlights) | 6 / 6 pass |
| Full suite `npm test` (113 suites) | 583 / 583 pass, 0 fail (140 s, 8 Dec 2026) |

### Static checks and build

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | **pending**: see §10 |
| `npm run lint` | **pending** |
| `npm run build` | **pending** |

### Visual QA (Playwright driving Microsoft Edge, dev server, demo mode)

Captured at 1440px (light and dark) and 390px phone (light and dark): sign in, overview, add
transaction (including the saving state), transactions, budgets, insights, goals, about, and the
notification centre and budget cards via `/design-system`. The script also checks for horizontal
overflow on every capture. Overflow is reported only where noted in §10.

### Performance

The Insights page reports its own calculation time. In development it computed 83 expenses across two
years in **1.0 ms**. Production bundle sizes and Lighthouse scores are **pending** until the build runs (§10).

## 10. Known issues and limits

- **Tooling speed in this environment:** the repository lives in iCloud-synced `~/Documents` on a
  full disk (about 1.3 GB free). macOS evicted 54,231 `node_modules` files ("dataless"), so type
  checking and builds stalled while files were re-downloaded one by one. Reading the type declarations
  in parallel re-hydrated them. Moving the project out of iCloud (see `docs/ERROR_LOG.md`) and freeing
  disk space removes the problem.
- **Income transactions:** the schema stores expenses only (refunds are negative expenses). Income
  comes from the monthly income saved in the profile. A real income entry type needs a database
  migration and is not part of this branch.
- **Payment method / recurring flags:** not in the schema; not shown.
- **Demo mode:** budgets, goals, bills, the assistant and settings need Supabase. In demo mode they
  show explained empty states instead of made-up figures.
- **Signed-in flows** (budget CRUD, onboarding finish with a currency change, alerts from live
  budgets) could not be run end-to-end here because no Supabase project is configured. They are
  covered by unit tests of the pure logic and by the example data on `/design-system`.
