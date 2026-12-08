/**
 * tests/dashboardOverview.test.ts
 *
 * The Overview dashboard's calculations (src/lib/dashboard/overview.ts):
 *  1. Month totals, pace, like-for-like comparison and cumulative series
 *  2. Focus month for past years (demo data) vs the current year
 *  3. Budget health roll-up uses the alert thresholds (80 % / 100 %)
 *  4. Upcoming bills: next due date, short months, ordering, window
 *  5. Plain-language insight is factual and absent without data
 *
 * Run: node_modules/.bin/tsx --test tests/dashboardOverview.test.ts
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BudgetWithSpending } from "../src/entities/Budget";
import {
  budgetHealth,
  buildMonthOverview,
  budgetSummaryHeadline,
  focusMonth,
  type OverviewExpense,
  pickInsight,
  summarizeBudgets,
  upcomingBills,
} from "../src/lib/dashboard/overview";

const e = (id: string, iso: string, amount: number, categoryName: string | null = "Grocery"): OverviewExpense => {
  const [y, m, d] = iso.split("-").map(Number);
  return { amount, categoryName, date: new Date(y, m - 1, d), id };
};

const fmt = (n: number) => `£${n.toFixed(2)}`;

describe("buildMonthOverview", () => {
  const rows = [
    e("1", "2026-11-02", 10),
    e("2", "2026-11-10", 30, "Takeout"),
    e("3", "2026-12-01", 20),
    e("4", "2026-12-03", 5.5, "Takeout"),
    e("5", "2026-12-20", 99), // future-dated relative to "today" — still recorded in the month
  ];

  it("totals the month and computes pace for the current month", () => {
    const o = buildMonthOverview({ expenses: rows, month: 11, previous: rows, today: new Date(2026, 11, 8), year: 2026 });
    assert.equal(o.spent, 124.5);
    assert.equal(o.transactionCount, 3);
    assert.equal(o.daysElapsed, 8);
    assert.equal(o.daysInMonth, 31);
    assert.equal(o.isCurrentMonth, true);
    assert.equal(o.dailyAverage, Math.round((124.5 / 8) * 100) / 100);
    assert.equal(o.projected, Math.round((124.5 / 8) * 31 * 100) / 100);
  });

  it("compares like-for-like against last month to date", () => {
    const o = buildMonthOverview({ expenses: rows, month: 11, previous: rows, today: new Date(2026, 11, 8), year: 2026 });
    assert.equal(o.previousTotal, 40);
    // Last month by day 8 = 10 (the 30 on the 10th has not happened yet).
    assert.equal(o.lastMonthToDate, 10);
    assert.ok(o.changePct !== null && o.changePct > 0);
  });

  it("builds a cumulative series that stops at today", () => {
    const o = buildMonthOverview({ expenses: rows, month: 11, previous: rows, today: new Date(2026, 11, 8), year: 2026 });
    assert.equal(o.daily.length, 31);
    assert.equal(o.daily[0].thisMonth, 20);
    assert.equal(o.daily[2].thisMonth, 25.5);
    assert.equal(o.daily[8].thisMonth, null);
    assert.equal(o.daily[9].lastMonth, 40);
  });

  it("reports no comparison when last month is not loaded or empty", () => {
    const o = buildMonthOverview({ expenses: rows, month: 11, previous: null, today: new Date(2026, 11, 8), year: 2026 });
    assert.equal(o.previousTotal, null);
    assert.equal(o.changePct, null);
    assert.ok(o.daily.every((p) => p.lastMonth === null));
  });

  it("splits categories with shares that add up to 100", () => {
    const o = buildMonthOverview({ expenses: rows, month: 10, previous: null, today: new Date(2026, 11, 8), year: 2026 });
    assert.deepEqual(
      o.categories.map((c) => c.name),
      ["Takeout", "Grocery"],
    );
    assert.equal(Math.round(o.categories.reduce((s, c) => s + c.share, 0)), 100);
    assert.equal(o.projected, null, "no projection for a finished month");
  });
});

describe("focusMonth", () => {
  it("uses the current month this year", () => {
    assert.equal(focusMonth([], 2026, new Date(2026, 11, 8)), 11);
  });
  it("uses the latest month with data in a past year", () => {
    assert.equal(focusMonth([e("1", "2025-03-04", 1), e("2", "2025-07-01", 2)], 2025, new Date(2026, 11, 8)), 6);
  });
});

describe("budget health", () => {
  const budget = (spent: number, limitAmount: number) => ({ limitAmount, spent }) as BudgetWithSpending;

  it("follows the alert thresholds", () => {
    assert.equal(budgetHealth(79.99, 100), "healthy");
    assert.equal(budgetHealth(80, 100), "approaching");
    assert.equal(budgetHealth(100, 100), "exceeded");
  });

  it("rolls up counts and worst status", () => {
    const s = summarizeBudgets([budget(10, 100), budget(85, 100), budget(120, 100)]);
    assert.ok(s);
    assert.equal(s.healthy, 1);
    assert.equal(s.approaching, 1);
    assert.equal(s.exceeded, 1);
    assert.equal(s.status, "exceeded");
    assert.equal(s.limit, 300);
    assert.equal(s.spent, 215);
  });

  it("is null without budgets", () => {
    assert.equal(summarizeBudgets([]), null);
  });

  it("names how many budgets drive the headline", () => {
    const headline = (...b: BudgetWithSpending[]) => budgetSummaryHeadline(summarizeBudgets(b)!);
    assert.equal(headline(budget(10, 100), budget(85, 100), budget(120, 100)), "1 budget is over the limit");
    assert.equal(headline(budget(85, 100), budget(90, 100)), "2 budgets are close to the limit");
    assert.equal(headline(budget(10, 100), budget(20, 100)), "All budgets on track");
    assert.equal(headline(budget(10, 100)), "Your budget is on track");
  });
});

describe("upcomingBills", () => {
  const today = new Date(2026, 3, 20); // 20 April 2026

  it("finds the next due date and sorts soonest first", () => {
    const bills = upcomingBills(
      [
        { amount: 900, dueDay: 1, name: "Rent" },
        { amount: 12, dueDay: 25, name: "Phone" },
        { amount: 40, dueDay: null, name: "Gym" },
      ],
      today,
    );
    assert.deepEqual(
      bills.map((b) => [b.name, b.inDays]),
      [
        ["Phone", 5],
        ["Rent", 11],
      ],
    );
  });

  it("moves a 31st due day to the end of a short month", () => {
    const [bill] = upcomingBills([{ amount: 5, dueDay: 31, name: "Cloud" }], today);
    assert.equal(bill.due.getDate(), 30);
    assert.equal(bill.due.getMonth(), 3);
  });

  it("counts a bill due today as 0 days away", () => {
    const [bill] = upcomingBills([{ amount: 5, dueDay: 20, name: "Today" }], today);
    assert.equal(bill.inDays, 0);
  });
});

describe("pickInsight", () => {
  it("returns null for an empty month", () => {
    const o = buildMonthOverview({ expenses: [], month: 11, previous: null, today: new Date(2026, 11, 8), year: 2026 });
    assert.equal(pickInsight(o, fmt, "December"), null);
  });

  it("describes a big change in plain language", () => {
    const rows = [e("1", "2026-10-05", 100), e("2", "2026-11-05", 50)];
    const o = buildMonthOverview({ expenses: rows, month: 10, previous: rows, today: new Date(2026, 11, 8), year: 2026 });
    const insight = pickInsight(o, fmt, "November");
    assert.equal(insight?.title, "Spending is down");
    assert.match(insight?.body ?? "", /£50\.00 under/);
  });
});
