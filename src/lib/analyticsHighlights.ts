/**
 * Plain-language highlights for the Insights page.
 *
 * Every sentence is derived from the analytics result that the charts use, so
 * the words can never disagree with the figures. When there is not enough data
 * for a statement it is left out rather than guessed.
 */

import type { AnalyticsResult } from "@/lib/analytics";

export type HighlightTone = "neutral" | "up" | "down" | "warning";

export interface Highlight {
  id: "total" | "top-category" | "busiest" | "lightest" | "budgets";
  text: string;
  tone: HighlightTone;
}

type Format = (amount: number) => string;

const pct = (value: number) => `${Math.round(Math.abs(value))}%`;

export function analyticsHighlights(
  data: Pick<AnalyticsResult, "budgets" | "monthly" | "overview">,
  format: Format,
  periodLabel: string,
  previousLabel: string,
): Highlight[] {
  const { overview } = data;
  if (overview.transactionCount === 0) return [];
  const out: Highlight[] = [];

  // 1. Total, compared only when the previous period has spending.
  let total = `You spent ${format(overview.totalSpending)} in ${periodLabel} across ${overview.transactionCount} ${
    overview.transactionCount === 1 ? "transaction" : "transactions"
  }.`;
  let tone: HighlightTone = "neutral";
  if (overview.previousTotal > 0 && overview.periodChangePct !== null) {
    const change = overview.periodChangePct;
    if (Math.abs(change) < 1) total += ` That's about the same as ${previousLabel}.`;
    else {
      total += ` That's ${pct(change)} ${change > 0 ? "more" : "less"} than ${previousLabel}.`;
      tone = change > 0 ? "up" : "down";
    }
  }
  out.push({ id: "total", text: total, tone });

  // 2. Biggest category.
  const top = overview.highestCategory;
  if (top && top.total > 0) {
    out.push({
      id: "top-category",
      text: `${top.name} was your biggest category: ${format(top.total)}, about ${pct(top.share)} of everything you spent.`,
      tone: "neutral",
    });
  }

  // 3–4. Busiest and lightest months (only months that had spending).
  const active = data.monthly.filter((m) => m.total > 0);
  if (active.length >= 2) {
    const busiest = active.reduce((a, b) => (b.total > a.total ? b : a));
    const lightest = active.reduce((a, b) => (b.total < a.total ? b : a));
    out.push({
      id: "busiest",
      text: `${busiest.label} was your busiest month at ${format(busiest.total)} (${busiest.count} ${
        busiest.count === 1 ? "transaction" : "transactions"
      }).`,
      tone: "neutral",
    });
    if (lightest.key !== busiest.key) {
      out.push({
        id: "lightest",
        text: `${lightest.label} was your lightest month at ${format(lightest.total)}.`,
        tone: "down",
      });
    }
  }

  // 5. Budgets, only when budgets exist for the period.
  const budgets = data.budgets;
  if (budgets && budgets.utilisation !== null && budgets.rows.length > 0) {
    const over = budgets.overBudgetCount;
    out.push({
      id: "budgets",
      text:
        over > 0
          ? `You used ${pct(budgets.utilisation)} of your budgets, and ${over} ${over === 1 ? "category went" : "categories went"} over.`
          : `You used ${pct(budgets.utilisation)} of your budgets and stayed within every limit.`,
      tone: over > 0 ? "warning" : "down",
    });
  }

  return out;
}
