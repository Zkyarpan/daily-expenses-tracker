"use client";

import { CheckCircle, Warning, XCircle } from "@phosphor-icons/react";
import Link from "next/link";

import { GaugeIllustration } from "@/components/illustrations/Illustrations";
import { Money } from "@/components/shared/Money";
import { Panel } from "@/components/shared/Panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { type BudgetHealth, type BudgetHealthSummary, budgetSummaryHeadline } from "@/lib/dashboard/overview";
import { cn } from "@/lib/utils";

export const HEALTH_COPY: Record<BudgetHealth, { icon: typeof CheckCircle; label: string; tone: string; track: string }> = {
  approaching: { icon: Warning, label: "Close to the limit", tone: "text-warning", track: "var(--warning)" },
  exceeded: { icon: XCircle, label: "Over budget", tone: "text-destructive", track: "var(--destructive)" },
  healthy: { icon: CheckCircle, label: "Healthy", tone: "text-success", track: "var(--primary)" },
};

/** Ring gauge: track + progress arc, with the percentage in the middle. */
export function BudgetRing({ percent, status }: { percent: number; status: BudgetHealth }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const shown = Math.min(100, Math.max(0, percent));
  return (
    <div className="relative size-[132px] shrink-0">
      <svg viewBox="0 0 132 132" className="size-full -rotate-90" aria-hidden>
        <circle cx="66" cy="66" r={r} className="stroke-muted" strokeWidth="14" fill="none" />
        <circle
          cx="66"
          cy="66"
          r={r}
          fill="none"
          stroke={HEALTH_COPY[status].track}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
          strokeLinecap="round"
          strokeWidth="14"
          className="transition-[stroke-dashoffset] duration-1000 ease-[var(--ease-out-quart)]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="figure text-[28px] leading-none font-semibold">{Math.round(percent)}%</span>
        <span className="text-muted-foreground mt-1 text-[11px] font-medium">used</span>
      </div>
    </div>
  );
}

interface BudgetHealthCardProps {
  daysLeft: number;
  isDemo: boolean;
  isLoading: boolean;
  summary: BudgetHealthSummary | null;
}

/**
 * How this month's budgets are doing overall, using the same 80 % / 100 %
 * thresholds as the automated spending alerts. Status is shown with an icon
 * and words as well as colour.
 */
export function BudgetHealthCard({ daysLeft, isDemo, isLoading, summary }: BudgetHealthCardProps) {
  if (isLoading) {
    return (
      <Panel title="Budget health" className="h-full">
        <div className="flex items-center gap-5">
          <Skeleton className="size-[132px] rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </Panel>
    );
  }

  if (!summary) {
    return (
      <Panel title="Budget health" className="flex h-full flex-col">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <GaugeIllustration className="h-24 w-auto" />
          <p className="mt-4 text-[15px] font-semibold">No budgets this month</p>
          <p className="text-muted-foreground mt-1 max-w-[16rem] text-sm leading-6">
            {isDemo
              ? "Budgets are saved to your account — sign in to set monthly limits and get alerts."
              : "Set a monthly limit for a category and we’ll warn you at 80% and when you go over."}
          </p>
          {!isDemo && (
            <Button asChild size="sm" className="mt-4">
              <Link href="/budgets">Set a budget</Link>
            </Button>
          )}
        </div>
      </Panel>
    );
  }

  const copy = HEALTH_COPY[summary.status];
  const StatusIcon = copy.icon;
  const counts = [
    { icon: CheckCircle, label: "On track", tone: "text-success", value: summary.healthy },
    { icon: Warning, label: "Near limit", tone: "text-warning", value: summary.approaching },
    { icon: XCircle, label: "Over", tone: "text-destructive", value: summary.exceeded },
  ];

  return (
    <Panel
      title="Budget health"
      description={`${daysLeft} ${daysLeft === 1 ? "day" : "days"} left this month`}
      action={
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/budgets">Budgets</Link>
        </Button>
      }
      className="h-full"
    >
      <div className="flex items-center gap-5">
        <BudgetRing percent={summary.percent} status={summary.status} />
        <div className="min-w-0">
          <p className={cn("flex items-center gap-1.5 text-[15px] font-semibold", copy.tone)}>
            <StatusIcon size={18} weight="fill" aria-hidden />
            {budgetSummaryHeadline(summary)}
          </p>
          <p className="text-muted-foreground mt-1 text-sm leading-6">
            <Money amount={summary.spent} className="text-foreground font-semibold" /> of <Money amount={summary.limit} /> across your budgets
          </p>
        </div>
      </div>
      <ul className="mt-5 grid grid-cols-3 gap-2">
        {counts.map(({ icon: Icon, label, tone, value }) => (
          <li key={label} className="bg-surface-raised rounded-2xl px-3 py-2.5">
            <span className={cn("flex items-center gap-1.5 text-xs font-medium", tone)}>
              <Icon size={14} weight="fill" aria-hidden />
              <span className="text-muted-foreground truncate">{label}</span>
            </span>
            <span className="figure mt-1 block text-lg font-semibold">{value}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
