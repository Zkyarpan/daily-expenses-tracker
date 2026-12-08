/**
 * tests/analyticsHighlights.test.ts
 *
 * Plain-language highlights on the Insights page (src/lib/analyticsHighlights.ts):
 *  1. Nothing is said when there is no spending
 *  2. Comparisons only appear when the previous period had spending
 *  3. Busiest / lightest months ignore empty months
 *  4. Budget sentence appears only when budgets exist
 *
 * Run: node_modules/.bin/tsx --test tests/analyticsHighlights.test.ts
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AnalyticsOverview, BudgetSummary, MonthlyPoint } from "../src/lib/analytics";
import { analyticsHighlights } from "../src/lib/analyticsHighlights";

const fmt = (n: number) => `£${n.toFixed(2)}`;

const overview = (over: Partial<AnalyticsOverview> = {}): AnalyticsOverview => ({
  averageMonthlySpending: 0,
  averageTransaction: 0,
  budgetUtilisation: null,
  highestCategory: { average: 50, count: 6, key: "t", name: "Takeout", share: 24.1, total: 300 },
  monthOverMonth: null,
  monthsCounted: 3,
  periodChangePct: null,
  previousTotal: 0,
  totalSpending: 1000,
  transactionCount: 12,
  ...over,
});

const month = (key: string, label: string, total: number, count = 2): MonthlyPoint => ({
  change: null,
  changePct: null,
  count,
  key,
  label,
  month: 0,
  total,
  trend: null,
  year: 2025,
});

const monthly = [month("2025-01", "Jan 2025", 500, 6), month("2025-02", "Feb 2025", 0, 0), month("2025-03", "Mar 2025", 120, 1)];

describe("analyticsHighlights", () => {
  it("says nothing without spending", () => {
    assert.deepEqual(analyticsHighlights({ budgets: null, monthly: [], overview: overview({ transactionCount: 0 }) }, fmt, "2025", "2024"), []);
  });

  it("does not compare against an empty previous period", () => {
    const [total] = analyticsHighlights({ budgets: null, monthly, overview: overview() }, fmt, "2025", "2024");
    assert.equal(total.text, "You spent £1000.00 in 2025 across 12 transactions.");
    assert.equal(total.tone, "neutral");
  });

  it("compares when the previous period had spending", () => {
    const [total] = analyticsHighlights(
      { budgets: null, monthly, overview: overview({ periodChangePct: -12.4, previousTotal: 1141 }) },
      fmt,
      "2025",
      "2024",
    );
    assert.match(total.text, /12% less than 2024\.$/);
    assert.equal(total.tone, "down");
  });

  it("names the top category with its share", () => {
    const h = analyticsHighlights({ budgets: null, monthly, overview: overview() }, fmt, "2025", "2024");
    assert.equal(h.find((x) => x.id === "top-category")?.text, "Takeout was your biggest category: £300.00, about 24% of everything you spent.");
  });

  it("ignores empty months for busiest and lightest", () => {
    const h = analyticsHighlights({ budgets: null, monthly, overview: overview() }, fmt, "2025", "2024");
    assert.equal(h.find((x) => x.id === "busiest")?.text, "Jan 2025 was your busiest month at £500.00 (6 transactions).");
    assert.equal(h.find((x) => x.id === "lightest")?.text, "Mar 2025 was your lightest month at £120.00.");
  });

  it("adds the budget sentence only when budgets exist", () => {
    const none = analyticsHighlights({ budgets: null, monthly, overview: overview() }, fmt, "2025", "2024");
    assert.equal(none.some((x) => x.id === "budgets"), false);
    const budgets: BudgetSummary = { overBudgetCount: 1, rows: [{} as BudgetSummary["rows"][number]], totalLimit: 800, totalSpent: 600, utilisation: 75 };
    const withBudgets = analyticsHighlights({ budgets, monthly, overview: overview() }, fmt, "2025", "2024");
    const b = withBudgets.find((x) => x.id === "budgets");
    assert.equal(b?.text, "You used 75% of your budgets, and 1 category went over.");
    assert.equal(b?.tone, "warning");
  });
});
