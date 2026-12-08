"use client";

import { useMemo, useState } from "react";
import { CheckCircle, Plus, Warning, XCircle } from "@phosphor-icons/react";
import { toast } from "sonner";

import { AlertBanner } from "@/components/alerts/AlertBanner";
import { BudgetCard } from "@/components/budgets/BudgetCard";
import { BudgetFormDialog } from "@/components/budgets/BudgetFormDialog";
import { DeleteBudgetDialog } from "@/components/budgets/DeleteBudgetDialog";
import MonthYearSelector from "@/components/expenses/MonthYearSelector";
import { useAlerts } from "@/components/providers/context/AlertsContext";
import { BudgetRing, HEALTH_COPY } from "@/components/dashboard/BudgetHealthCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Budget, BudgetWithSpending } from "@/entities/Budget";
import { useMonthAlertSync } from "@/hooks/alerts/useSpendingAlerts";
import { useBudgetMutations } from "@/hooks/budgets/useBudgetMutations";
import { useBudgets } from "@/hooks/budgets/useBudgets";
import { DEFAULT_CATEGORIES } from "@/lib/config";
import { budgetSummaryHeadline, type BudgetHealthSummary, summarizeBudgets } from "@/lib/dashboard/overview";
import { supabase } from "@/lib/supabase";
import { cn, formatCurrency, getErrorMessage } from "@/lib/utils";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function BudgetCardSkeleton() {
  return (
    <div aria-hidden className="bg-card space-y-5 rounded-3xl p-5 shadow-md sm:p-6">
      <div className="flex items-center gap-3.5">
        <Skeleton className="size-14 rounded-[18px]" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-3 w-full rounded-full" />
      <Skeleton className="h-10 w-full rounded-2xl" />
    </div>
  );
}

function OverallStatus({ summary }: { summary: BudgetHealthSummary }) {
  const copy = HEALTH_COPY[summary.status];
  const Icon = copy.icon;
  return (
    <div>
      <p className={cn("flex items-center gap-1.5 text-lg font-semibold", copy.tone)}>
        <Icon size={20} weight="fill" aria-hidden />
        {budgetSummaryHeadline(summary)}
      </p>
      <p className="text-muted-foreground mt-0.5 text-sm">
        {summary.status === "healthy"
          ? "Every budget is under 80% of its limit."
          : summary.status === "approaching"
            ? "At least one budget has passed 80% of its limit."
            : "At least one budget has gone over its limit."}
      </p>
    </div>
  );
}

export default function BudgetsPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month0, setMonth0] = useState(now.getMonth());
  const month1 = month0 + 1;

  const handleMonthYearChange = (newMonth: number, newYear: number) => {
    setMonth0(newMonth);
    setYear(newYear);
  };

  const {
    data: budgets = [],
    isLoading,
    isError,
    isSuccess,
    isTableMissing,
    error,
  } = useBudgets(year, month1);

  const { create, update, remove } = useBudgetMutations(year, month1);

  // The provider already keeps the current month in sync; this covers the
  // month selected here (a no-op write when it is the current month).
  const { alerts, dismiss: dismissAlert, syncUserId } = useAlerts();
  useMonthAlertSync(syncUserId, year, month1, budgets, isSuccess);
  const currentMonthAlerts = useMemo(
    () => alerts.filter((a) => a.year === year && a.month === month1),
    [alerts, year, month1],
  );

  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | undefined>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingBudget, setDeletingBudget] = useState<BudgetWithSpending | null>(null);

  const handleOpenCreate = () => {
    setEditingBudget(undefined);
    setFormDialogOpen(true);
  };

  const handleOpenEdit = (b: BudgetWithSpending) => {
    setEditingBudget(b);
    setFormDialogOpen(true);
  };

  const handleOpenDelete = (b: BudgetWithSpending) => {
    setDeletingBudget(b);
    setDeleteDialogOpen(true);
  };

  const handleSave = async (data: {
    categoryId: string;
    limitAmount: number;
    year: number;
    month: number;
  }) => {
    if (editingBudget) {
      await update.mutateAsync({ id: editingBudget.id, limitAmount: data.limitAmount });
      toast.success("Budget updated", {
        description: `${
          DEFAULT_CATEGORIES.find((c) => c.id === data.categoryId)?.name ?? data.categoryId
        } limit set to ${formatCurrency(data.limitAmount)}`,
      });
    } else {
      await create.mutateAsync({
        categoryId: data.categoryId,
        limitAmount: data.limitAmount,
        month: data.month,
        year: data.year,
      });
      toast.success("Budget added", {
        description: `${formatCurrency(data.limitAmount)} limit added`,
      });
    }
  };

  const handleDelete = async (id: string) => {
    await remove.mutateAsync(id);
    toast.success("Budget deleted");
  };

  const totalLimit = budgets.reduce((s, b) => s + b.limitAmount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const totalRemaining = totalLimit - totalSpent;
  const isOverall = totalSpent > totalLimit && totalLimit > 0;

  const isDemo = !supabase;
  const isReady = !isDemo && !isTableMissing;

  const isCurrentMonth = year === now.getFullYear() && month0 === now.getMonth();
  const daysInMonth = new Date(year, month1, 0).getDate();
  const daysLeft = isCurrentMonth ? daysInMonth - now.getDate() + 1 : null;
  const summary = summarizeBudgets(budgets);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budgets"
        description="Monthly limits per category, checked against what you actually spend. We alert you at 80% and when you go over."
        actions={
          isReady ? (
            <Button className="gap-1.5" onClick={handleOpenCreate}>
              <Plus size={16} weight="bold" aria-hidden />
              New budget
            </Button>
          ) : undefined
        }
      />

      <MonthYearSelector currentMonth={month0} currentYear={year} onMonthYearChange={handleMonthYearChange} />

      {/* Spending alerts banner */}
      {!isDemo && currentMonthAlerts.length > 0 && <AlertBanner alerts={currentMonthAlerts} onDismiss={dismissAlert} />}

      {/* Month summary: overall health ring + totals */}
      {!isLoading && summary && (
        <section aria-label="Month summary" className="bg-card grid gap-6 rounded-3xl p-5 shadow-md sm:p-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
          <div className="flex items-center gap-5">
            <BudgetRing percent={summary.percent} status={summary.status} />
            <div className="min-w-0 md:hidden">
              <OverallStatus summary={summary} />
            </div>
          </div>
          <div className="min-w-0 space-y-4">
            <div className="hidden md:block">
              <OverallStatus summary={summary} />
            </div>
            <dl className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { label: "Budgeted", value: totalLimit },
                { label: "Spent", value: totalSpent },
                { label: isOverall ? "Over by" : "Left", value: Math.abs(totalRemaining) },
              ].map((item) => (
                <div key={item.label} className="bg-surface-raised min-w-0 rounded-2xl px-3 py-3 sm:px-4">
                  <dt className="text-muted-foreground text-xs font-medium">{item.label}</dt>
                  <dd className="figure mt-1 truncate text-base font-semibold sm:text-xl">{formatCurrency(item.value)}</dd>
                </div>
              ))}
            </dl>
            <p className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle size={14} weight="fill" className="text-success" aria-hidden /> {summary.healthy} healthy
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Warning size={14} weight="fill" className="text-warning" aria-hidden /> {summary.approaching} close to limit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <XCircle size={14} weight="fill" className="text-destructive" aria-hidden /> {summary.exceeded} over
              </span>
              {daysLeft !== null && <span>· {daysLeft} {daysLeft === 1 ? "day" : "days"} left in {MONTH_NAMES[month0]}</span>}
            </p>
          </div>
        </section>
      )}

      {/* Demo mode */}
      {isDemo && (
        <EmptyState
          headingLevel="h2"
          illustration="gauge"
          title="Budgets are saved to your account"
          description={
            <>
              Sign in to set monthly limits per category. Budgets are checked against your real expenses and the app
              alerts you at 80% and again when you go over. (This server is in demo mode: Supabase isn’t configured in{" "}
              <code className="bg-muted rounded px-1 py-0.5 text-xs">.env.local</code>.)
            </>
          }
        />
      )}

      {/* Setup state */}
      {!isDemo && isTableMissing && (
        <EmptyState
          headingLevel="h2"
          illustration="gauge"
          title="Budgets need a one-time database setup"
          description={
            <>
              The <code className="bg-muted rounded px-1 py-0.5 text-xs">budgets</code> table doesn&apos;t exist yet. Open the
              Supabase SQL Editor, paste{" "}
              <code className="bg-muted rounded px-1 py-0.5 text-xs">supabase/migrations/20240006000000_create_budgets_table.sql</code>{" "}
              and click Run. Then reload this page.
            </>
          }
        />
      )}

      {/* Error state */}
      {isError && !isDemo && (
        <ErrorState
          title="Budgets could not be loaded"
          message={getErrorMessage(error, "An unexpected error occurred.")}
          onRetry={() => window.location.reload()}
        />
      )}

      {/* Loading state */}
      {isLoading && !isDemo && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <BudgetCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && isReady && budgets.length === 0 && (
        <EmptyState
          headingLevel="h2"
          illustration="gauge"
          title={`No budgets for ${MONTH_NAMES[month0]} ${year}`}
          description="Pick a category and a monthly limit. We’ll compare it with what you actually spend and warn you before you go over."
          actions={
            <Button className="gap-1.5" onClick={handleOpenCreate}>
              <Plus size={16} weight="bold" aria-hidden />
              Create your first budget
            </Button>
          }
        />
      )}

      {/* Budget cards grid */}
      {!isLoading && !isError && !isDemo && budgets.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[...budgets]
            .sort((x, y) => y.spent / y.limitAmount - x.spent / x.limitAmount)
            .map((b) => (
              <BudgetCard key={b.id} budget={b} daysLeft={daysLeft} onEdit={handleOpenEdit} onDelete={handleOpenDelete} />
            ))}
        </div>
      )}

      {/* Create / Edit dialog */}
      <BudgetFormDialog
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        budget={editingBudget}
        currentMonth={month1}
        currentYear={year}
        existingBudgets={budgets}
        onSave={handleSave}
      />

      {/* Delete confirmation */}
      <DeleteBudgetDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        budget={deletingBudget}
        onConfirm={handleDelete}
      />
    </div>
  );
}
