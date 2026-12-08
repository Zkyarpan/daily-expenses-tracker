"use client";

import { useMemo, useSyncExternalStore } from "react";
import { UploadSimple } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { AlertBanner } from "@/components/alerts/AlertBanner";
import { expensesData } from "@/components/expenses/data/expenseData";
import { useQuickAdd } from "@/components/money/QuickAddProvider";
import { GettingStarted } from "@/components/onboarding/GettingStarted";
import { useAlerts } from "@/components/providers/context/AlertsContext";
import { displayNameOf, useCurrentUser } from "@/components/providers/context/CurrentUserContext";
import { EmptyState } from "@/components/shared/EmptyState";
import { DashboardPageSkeleton } from "@/components/shared/PageSkeletons";
import { Button } from "@/components/ui/button";
import { useBudgets } from "@/hooks/budgets/useBudgets";
import { useMoneyOverview } from "@/hooks/money/useMoney";
import { usePlan } from "@/hooks/plan/usePlan";
import { useYearlyExpenses, yearlyExpensesQueryOptions } from "@/hooks/yearly-expenses/useYearlyExpenses";
import { isSetupRequired } from "@/lib/api/money";
import {
  buildMonthOverview,
  focusMonth,
  type MonthOverview,
  pickInsight,
  summarizeBudgets,
  upcomingBills,
} from "@/lib/dashboard/overview";
import { parseLocalDate } from "@/lib/dateUtils";
import { getIsDemoMode } from "@/lib/supabase";
import { formatCurrency } from "@/lib/utils";

import { BalanceHero } from "./BalanceHero";
import { BudgetHealthCard } from "./BudgetHealthCard";
import {
  IncomeTile,
  InsightCard,
  RecentTransactionsCard,
  SavingsTile,
  SpendingActivityCard,
  SpendingTile,
  TopCategoriesCard,
  UpcomingBillsCard,
} from "./OverviewCards";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const getDemoYear = () =>
  expensesData.reduce((latest, e) => Math.max(latest, parseLocalDate(e.date).getFullYear()), 0);

// Client-only values (time of day, today). The server snapshot is used while
// hydrating, so server/client time zones can never cause a mismatch.
const noopSubscribe = () => () => {};
const greetingFor = (hour: number) =>
  hour < 5 ? "Good evening" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
const useGreeting = () =>
  useSyncExternalStore(noopSubscribe, () => greetingFor(new Date().getHours()), () => "Welcome back");

const dayLabelFor = (today: Date) => (date: Date) => {
  const diff = Math.round(
    (new Date(today.toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 86_400_000,
  );
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", weekday: "short" });
};

/** One plain-language sentence under the activity chart. */
function activityCaption(o: MonthOverview, monthName: string) {
  const fmt = formatCurrency;
  if (o.transactionCount === 0) return `Nothing recorded in ${monthName} yet.`;
  if (o.isCurrentMonth && o.lastMonthToDate !== null) {
    const diff = o.spent - o.lastMonthToDate;
    if (Math.abs(diff) < 0.5) return `By day ${o.daysElapsed} you've spent ${fmt(o.spent)} — about the same as this point last month.`;
    return `By day ${o.daysElapsed} you've spent ${fmt(o.spent)} — ${fmt(Math.abs(diff))} ${diff < 0 ? "less" : "more"} than at this point last month.`;
  }
  if (!o.isCurrentMonth && o.previousTotal !== null) {
    return `${monthName} finished at ${fmt(o.spent)}, compared with ${fmt(o.previousTotal)} the month before.`;
  }
  return `You spent ${fmt(o.spent)} across ${o.transactionCount} ${o.transactionCount === 1 ? "payment" : "payments"} in ${monthName}.`;
}

/**
 * Overview: a bento dashboard that answers, in order of importance — how is
 * my month going (hero + budget health), income / spending / savings, how
 * spending is trending and where it goes, then recent activity, bills and
 * one plain-language insight. Every figure comes from the user's records;
 * cards for data that does not exist yet show an honest call to action.
 */
const Dashboard = () => {
  const isDemo = getIsDemoMode();
  const today = useMemo(() => new Date(), []);
  const year = isDemo ? getDemoYear() : today.getFullYear();

  const { data: expenses = [], isLoading } = useYearlyExpenses(year);
  const focus = useMemo(() => focusMonth(expenses, year, today), [expenses, year, today]);
  // January compares with last December, which lives in the previous year's data.
  const previousYear = useQuery({ ...yearlyExpensesQueryOptions(year - 1), enabled: focus === 0 && !isLoading });

  const budgets = useBudgets(year, focus + 1);
  const money = useMoneyOverview();
  const plan = usePlan();
  const { alerts, dismiss } = useAlerts();
  const { openExpense, openReceiptScan } = useQuickAdd();
  const greeting = useGreeting();
  const firstName = displayNameOf(useCurrentUser()).split(" ")[0];

  const overview = useMemo(
    () =>
      buildMonthOverview({
        expenses,
        month: focus,
        previous: focus === 0 ? (previousYear.data ?? null) : expenses,
        today,
        year,
      }),
    [expenses, focus, previousYear.data, today, year],
  );

  const recent = useMemo(
    () =>
      [...expenses]
        .filter((e) => e.date <= today || isDemo)
        .sort((a, b) => b.date.getTime() - a.date.getTime() || b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 6),
    [expenses, today, isDemo],
  );

  if (isLoading) return <DashboardPageSkeleton />;

  const monthName = MONTHS[focus];
  const income = money.data?.savings.income ?? null;
  const planData = plan.data && !isSetupRequired(plan.data) ? plan.data : null;
  const bills = planData ? upcomingBills(planData.fixedCosts, today) : null;
  const goals = planData ? planData.goals : null;
  const budgetSummary = summarizeBudgets(budgets.data);
  const daysLeft = overview.daysInMonth - overview.daysElapsed + (overview.isCurrentMonth ? 1 : 0);
  const insight = pickInsight(overview, formatCurrency, monthName);
  const monthAlerts = alerts.filter((a) => a.year === year && a.month === focus + 1);

  return (
    <div className="space-y-4 sm:space-y-5">
      {!isDemo && monthAlerts.length > 0 && <AlertBanner alerts={monthAlerts} onDismiss={dismiss} showBudgetsLink />}

      {/* ── Row 1: the month at a glance ─────────────────────────────────── */}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <BalanceHero
            greeting={firstName ? `${greeting}, ${firstName}` : greeting}
            income={income}
            isDemo={isDemo}
            monthName={monthName}
            onAddExpense={openExpense}
            onScanReceipt={openReceiptScan}
            overview={overview}
          />
        </div>
        <div className="min-w-0 lg:col-span-4">
          <BudgetHealthCard
            daysLeft={overview.isCurrentMonth ? daysLeft : 0}
            isDemo={isDemo}
            isLoading={budgets.isLoading && !isDemo}
            summary={budgetSummary}
          />
        </div>
      </div>

      {!isDemo && <GettingStarted />}

      {/* ── Row 2: income · spending · savings ───────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        <IncomeTile income={income} isDemo={isDemo} />
        <SpendingTile changePct={overview.changePct} daily={overview.daily} monthName={monthName} spent={overview.spent} />
        <SavingsTile goals={goals} isDemo={isDemo} isLoading={!isDemo && plan.isLoading} />
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          headingLevel="h2"
          illustration="receipt"
          title={`Nothing recorded for ${year} yet`}
          description="Add your first expense — it takes a few seconds — or import a bank statement to fill in the past."
          actions={
            <>
              <Button onClick={openExpense}>Add an expense</Button>
              <Button asChild variant="outline">
                <Link href="/import-expenses">
                  <UploadSimple size={16} weight="bold" aria-hidden />
                  Import a statement
                </Link>
              </Button>
            </>
          }
        />
      ) : (
        <>
          {/* ── Row 3: trend + where it goes ───────────────────────────── */}
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <SpendingActivityCard caption={activityCaption(overview, monthName)} daily={overview.daily} monthName={monthName} />
            </div>
            <div className="min-w-0 lg:col-span-4">
              {overview.categories.length > 0 ? (
                <TopCategoriesCard categories={overview.categories} monthName={monthName} />
              ) : (
                <EmptyState illustration="chart" title={`No spending in ${monthName}`} description="Categories appear once you add expenses this month." className="h-full" />
              )}
            </div>
          </div>

          {/* ── Row 4: activity, bills, insight ────────────────────────── */}
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <RecentTransactionsCard dayLabel={dayLabelFor(today)} expenses={recent} />
            </div>
            <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-5">
              <InsightCard insight={insight} />
              <UpcomingBillsCard bills={bills} isDemo={isDemo} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
