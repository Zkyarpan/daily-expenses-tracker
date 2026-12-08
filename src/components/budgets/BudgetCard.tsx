"use client";

import { useEffect, useState } from "react";
import { CheckCircle, PencilSimple, Trash, Warning, XCircle } from "@phosphor-icons/react";

import { Money } from "@/components/shared/Money";
import { CategoryIcon } from "@/components/visual/CategoryIcon";
import { ALERT_THRESHOLDS } from "@/entities/Alert";
import type { BudgetWithSpending } from "@/entities/Budget";
import { type BudgetHealth, budgetHealth } from "@/lib/dashboard/overview";
import { cn } from "@/lib/utils";

const STATUS: Record<BudgetHealth, { bar: string; chip: string; icon: typeof CheckCircle; label: string }> = {
  approaching: { bar: "bg-warning", chip: "bg-warning/12 text-warning", icon: Warning, label: "Close to limit" },
  exceeded: { bar: "bg-destructive", chip: "bg-destructive/10 text-destructive", icon: XCircle, label: "Over budget" },
  healthy: { bar: "bg-primary", chip: "bg-success/10 text-success", icon: CheckCircle, label: "Healthy" },
};

interface BudgetCardProps {
  budget: BudgetWithSpending;
  /** Days left in the budget's month including today; null for past/future months. */
  daysLeft: number | null;
  onDelete: (budget: BudgetWithSpending) => void;
  onEdit: (budget: BudgetWithSpending) => void;
}

/**
 * One category budget. Health uses the same thresholds as the automated
 * spending alerts (warning at 80 %, exceeded at 100 %), shown with an icon and
 * words as well as colour. The thin tick on the bar marks the 80 % alert.
 */
export function BudgetCard({ budget, daysLeft, onDelete, onEdit }: BudgetCardProps) {
  const health = budgetHealth(budget.spent, budget.limitAmount);
  const status = STATUS[health];
  const StatusIcon = status.icon;
  const percent = budget.limitAmount > 0 ? (budget.spent / budget.limitAmount) * 100 : 0;
  const over = budget.remaining < 0;
  const perDay = !over && daysLeft && daysLeft > 0 ? budget.remaining / daysLeft : null;

  // Grow the bar from zero on first paint (CSS transition; reduced motion skips it).
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(Math.min(100, percent)));
    return () => cancelAnimationFrame(id);
  }, [percent]);

  return (
    <article
      aria-label={`${budget.categoryName} budget`}
      className="group bg-card relative flex flex-col gap-5 rounded-3xl p-5 shadow-md transition-shadow hover:shadow-lg sm:p-6"
    >
      <header className="flex items-start gap-3.5">
        <CategoryIcon name={budget.categoryName} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold tracking-tight">{budget.categoryName}</h3>
          <span className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", status.chip)}>
            <StatusIcon size={13} weight="fill" aria-hidden />
            {status.label}
          </span>
        </div>
        {/* Always visible on touch screens; revealed on hover/focus with a mouse. */}
        <div className="-mt-1 -mr-2 flex shrink-0 items-center transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(budget)}
            aria-label={`Edit ${budget.categoryName} budget`}
            className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring flex size-10 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
          >
            <PencilSimple size={17} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => onDelete(budget)}
            aria-label={`Delete ${budget.categoryName} budget`}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:ring-ring flex size-10 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
          >
            <Trash size={17} aria-hidden />
          </button>
        </div>
      </header>

      <div>
        <p className="figure text-[1.9rem] leading-none font-semibold">
          <Money amount={Math.abs(budget.remaining)} />
        </p>
        <p className={cn("mt-1.5 text-sm font-medium", over ? "text-destructive" : "text-muted-foreground")}>
          {over ? "over your limit" : "left to spend"}
        </p>
      </div>

      <div className="space-y-2">
        <div
          role="progressbar"
          aria-label={`${budget.categoryName} budget used`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(Math.min(100, percent))}
          aria-valuetext={`${Math.round(percent)}% used`}
          className="bg-muted relative h-3 overflow-hidden rounded-full"
        >
          <div
            className={cn("h-full rounded-full transition-[width] duration-1000 ease-out-quart", status.bar)}
            style={{ width: `${shown}%` }}
          />
          <span
            aria-hidden
            title="Alert at 80%"
            className="bg-card absolute inset-y-0 w-0.5"
            style={{ left: `${ALERT_THRESHOLDS.warning}%` }}
          />
        </div>
        <div className="text-muted-foreground flex items-center justify-between gap-3 text-[13px]">
          <span>
            <Money amount={budget.spent} className="text-foreground font-semibold" /> of <Money amount={budget.limitAmount} />
          </span>
          <span className="figure font-semibold">{Math.round(percent)}%</span>
        </div>
      </div>

      {daysLeft !== null && (
        <footer className="bg-surface-raised text-muted-foreground -mx-1 flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-[13px]">
          <span>
            {daysLeft} {daysLeft === 1 ? "day" : "days"} left
          </span>
          {perDay !== null ? (
            <span>
              about <Money amount={perDay} className="text-foreground font-semibold" /> a day
            </span>
          ) : over ? (
            <span className="text-destructive font-medium">Try to pause this category</span>
          ) : null}
        </footer>
      )}
    </article>
  );
}
