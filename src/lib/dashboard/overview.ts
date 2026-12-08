/**
 * src/lib/dashboard/overview.ts
 *
 * Pure calculations behind the Overview dashboard. Everything is derived from
 * the user's own expense rows (plus their budgets / income / bills when those
 * exist) — nothing is estimated or invented. When a comparison has no data
 * (e.g. no previous month) the value is null and the UI says so.
 *
 * Covered by tests/dashboardOverview.test.ts.
 */

import { ALERT_THRESHOLDS } from "@/entities/Alert";
import type { BudgetWithSpending } from "@/entities/Budget";

export interface OverviewExpense {
  amount: number;
  categoryName: string | null;
  date: Date;
  description?: string;
  id: string;
}

export interface CategoryShare {
  amount: number;
  count: number;
  name: string;
  /** 0–100, share of the month's spending. */
  share: number;
}

export interface DailyPoint {
  day: number;
  /** Cumulative spending last month by this day (null past its last day or without data). */
  lastMonth: number | null;
  /** Cumulative spending this month by this day (null for days not reached yet). */
  thisMonth: number | null;
}

export interface MonthOverview {
  categories: CategoryShare[];
  /** Percentage change against the same point last month's full total; null without data. */
  changePct: number | null;
  daily: DailyPoint[];
  dailyAverage: number;
  daysElapsed: number;
  daysInMonth: number;
  isCurrentMonth: boolean;
  /** Last month's cumulative total at the same day of the month (null without data). */
  lastMonthToDate: number | null;
  /** 0-based month. */
  month: number;
  previousTotal: number | null;
  /** End-of-month total at the current daily rate (current month only). */
  projected: number | null;
  spent: number;
  transactionCount: number;
  year: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const daysIn = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const sameMonth = (d: Date, year: number, month: number) => d.getFullYear() === year && d.getMonth() === month;

/**
 * Latest month (0-based) in `year` with any spending, or the current month
 * when `year` is this year. Lets the demo (a past year) open on real data.
 */
export function focusMonth(expenses: readonly OverviewExpense[], year: number, today: Date): number {
  if (year === today.getFullYear()) return today.getMonth();
  let latest = -1;
  for (const e of expenses) if (e.date.getFullYear() === year) latest = Math.max(latest, e.date.getMonth());
  return latest === -1 ? 11 : latest;
}

/**
 * Totals, pace, category split and the cumulative daily series for one
 * month. `previous` holds last month's rows when they are available (they
 * may come from another year's query); pass null when they are not loaded.
 */
export function buildMonthOverview({
  expenses,
  month,
  previous,
  today,
  year,
}: {
  expenses: readonly OverviewExpense[];
  month: number;
  previous: readonly OverviewExpense[] | null;
  today: Date;
  year: number;
}): MonthOverview {
  const rows = expenses.filter((e) => sameMonth(e.date, year, month));
  const prevYear = month === 0 ? year - 1 : year;
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevRows = previous ? previous.filter((e) => sameMonth(e.date, prevYear, prevMonth)) : null;

  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const daysInMonth = daysIn(year, month);
  const daysElapsed = isCurrentMonth ? today.getDate() : daysInMonth;

  const spent = round2(rows.reduce((s, e) => s + e.amount, 0));
  const previousTotal = prevRows && prevRows.length > 0 ? round2(prevRows.reduce((s, e) => s + e.amount, 0)) : null;

  // Cumulative per-day series.
  const perDay = Array<number>(daysInMonth + 1).fill(0);
  for (const e of rows) perDay[e.date.getDate()] += e.amount;
  const prevDays = daysIn(prevYear, prevMonth);
  const prevPerDay = Array<number>(prevDays + 1).fill(0);
  for (const e of prevRows ?? []) prevPerDay[e.date.getDate()] += e.amount;

  const daily: DailyPoint[] = [];
  let run = 0;
  let prevRun = 0;
  for (let day = 1; day <= daysInMonth; day++) {
    run += perDay[day];
    if (day <= prevDays) prevRun += prevPerDay[day];
    daily.push({
      day,
      lastMonth: previousTotal === null || day > prevDays ? null : round2(prevRun),
      thisMonth: day <= daysElapsed ? round2(run) : null,
    });
  }

  const lastMonthToDate =
    previousTotal === null ? null : (daily[Math.min(daysElapsed, prevDays) - 1]?.lastMonth ?? previousTotal);

  // For the current month compare like-for-like (to date); for a finished month, full totals.
  const base = isCurrentMonth ? lastMonthToDate : previousTotal;
  const changePct = base && base > 0 ? ((spent - base) / base) * 100 : null;

  const byCategory = new Map<string, { amount: number; count: number }>();
  for (const e of rows) {
    const name = e.categoryName || "Uncategorized";
    const c = byCategory.get(name) ?? { amount: 0, count: 0 };
    c.amount += e.amount;
    c.count += 1;
    byCategory.set(name, c);
  }
  const categories = [...byCategory.entries()]
    .map(([name, c]) => ({ amount: round2(c.amount), count: c.count, name, share: spent > 0 ? (c.amount / spent) * 100 : 0 }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return {
    categories,
    changePct,
    daily,
    dailyAverage: daysElapsed > 0 ? round2(spent / daysElapsed) : 0,
    daysElapsed,
    daysInMonth,
    isCurrentMonth,
    lastMonthToDate,
    month,
    previousTotal,
    projected: isCurrentMonth && spent > 0 ? round2((spent / daysElapsed) * daysInMonth) : null,
    spent,
    transactionCount: rows.length,
    year,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Budget health
// ─────────────────────────────────────────────────────────────────────────────

export type BudgetHealth = "exceeded" | "approaching" | "healthy";

export interface BudgetHealthSummary {
  approaching: number;
  exceeded: number;
  healthy: number;
  limit: number;
  /** spent / limit × 100 across every budgeted category (unclamped). */
  percent: number;
  spent: number;
  status: BudgetHealth;
}

/** Health of one budget, using the same thresholds as spending alerts (80 % / 100 %). */
export function budgetHealth(spent: number, limit: number): BudgetHealth {
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  if (pct >= ALERT_THRESHOLDS.critical) return "exceeded";
  if (pct >= ALERT_THRESHOLDS.warning) return "approaching";
  return "healthy";
}

/** Roll-up of the month's budgets; null when there are none. */
export function summarizeBudgets(budgets: readonly BudgetWithSpending[]): BudgetHealthSummary | null {
  if (budgets.length === 0) return null;
  const counts = { approaching: 0, exceeded: 0, healthy: 0 };
  let limit = 0;
  let spent = 0;
  for (const b of budgets) {
    counts[budgetHealth(b.spent, b.limitAmount)] += 1;
    limit += b.limitAmount;
    spent += b.spent;
  }
  const status: BudgetHealth = counts.exceeded > 0 ? "exceeded" : counts.approaching > 0 ? "approaching" : "healthy";
  return { ...counts, limit: round2(limit), percent: limit > 0 ? (spent / limit) * 100 : 0, spent: round2(spent), status };
}

/**
 * One-line headline for a budget summary that names how many budgets drive the
 * overall status, so a 75% ring is never labelled just "Over budget".
 */
export function budgetSummaryHeadline(summary: BudgetHealthSummary): string {
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if (summary.status === "exceeded") return `${plural(summary.exceeded, "budget is", "budgets are")} over the limit`;
  if (summary.status === "approaching") return `${plural(summary.approaching, "budget is", "budgets are")} close to the limit`;
  return summary.healthy === 1 ? "Your budget is on track" : "All budgets on track";
}

// ─────────────────────────────────────────────────────────────────────────────
// Upcoming bills (fixed costs with a due day)
// ─────────────────────────────────────────────────────────────────────────────

export interface UpcomingBill {
  amount: number;
  /** Local date of the next due day. */
  due: Date;
  /** Whole days from today (0 = today). */
  inDays: number;
  name: string;
}

/**
 * Next due date of each fixed cost that has a due day, soonest first. A due
 * day past the end of a short month falls on its last day (31 → 30 Apr).
 */
export function upcomingBills(
  costs: readonly { amount: number; dueDay: number | null; name: string }[],
  today: Date,
  withinDays = 31,
): UpcomingBill[] {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dueIn = (year: number, month: number, day: number) => new Date(year, month, Math.min(day, daysIn(year, month)));
  return costs
    .filter((c): c is { amount: number; dueDay: number; name: string } => c.dueDay !== null)
    .map((c) => {
      let due = dueIn(start.getFullYear(), start.getMonth(), c.dueDay);
      if (due < start) due = dueIn(start.getFullYear(), start.getMonth() + 1, c.dueDay);
      const inDays = Math.round((due.getTime() - start.getTime()) / 86_400_000);
      return { amount: c.amount, due, inDays, name: c.name };
    })
    .filter((b) => b.inDays <= withinDays)
    .sort((a, b) => a.inDays - b.inDays || a.name.localeCompare(b.name));
}

// ─────────────────────────────────────────────────────────────────────────────
// One plain-language insight
// ─────────────────────────────────────────────────────────────────────────────

export interface PlainInsight {
  body: string;
  title: string;
  tone: "info" | "success" | "warning";
}

/**
 * A single factual observation about the month, worked out from the numbers
 * above (no AI). Returns null when there is nothing meaningful to say.
 */
export function pickInsight(o: MonthOverview, format: (n: number) => string, monthName: string): PlainInsight | null {
  if (o.transactionCount === 0) return null;
  const top = o.categories[0];

  if (o.changePct !== null && Math.abs(o.changePct) >= 10) {
    const less = o.changePct < 0;
    const diff = Math.abs(o.spent - (o.isCurrentMonth ? (o.lastMonthToDate ?? 0) : (o.previousTotal ?? 0)));
    return {
      body: o.isCurrentMonth
        ? `By day ${o.daysElapsed} you've spent ${format(diff)} ${less ? "less" : "more"} than at the same point last month.`
        : `${monthName} came in ${format(diff)} ${less ? "under" : "over"} the month before.`,
      title: less ? "Spending is down" : "Spending is up",
      tone: less ? "success" : "warning",
    };
  }

  if (top && top.share >= 25) {
    return {
      body: `${top.name} is ${Math.round(top.share)}% of ${monthName}'s spending (${format(top.amount)} across ${top.count} ${top.count === 1 ? "payment" : "payments"}).`,
      title: `${top.name} leads this month`,
      tone: "info",
    };
  }

  return {
    body: `You're averaging ${format(o.dailyAverage)} a day over ${o.transactionCount} ${o.transactionCount === 1 ? "payment" : "payments"} in ${monthName}.`,
    title: "Steady month",
    tone: "info",
  };
}
