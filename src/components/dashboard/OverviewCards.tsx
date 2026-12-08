"use client";

import { ArrowRight, CalendarDots, Lightbulb, Sparkle, TrendDown, TrendUp } from "@phosphor-icons/react";
import Link from "next/link";
import { Area, AreaChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { JarIllustration, ReceiptIllustration } from "@/components/illustrations/Illustrations";
import { AnimatedMoney } from "@/components/shared/AnimatedMoney";
import { EmptyState } from "@/components/shared/EmptyState";
import { Money } from "@/components/shared/Money";
import { Panel } from "@/components/shared/Panel";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/visual/CategoryIcon";
import type { ExpenseWithDetails } from "@/entities/Expense";
import { categoryVisual } from "@/lib/categoryVisuals";
import type { CategoryShare, DailyPoint, PlainInsight, UpcomingBill } from "@/lib/dashboard/overview";
import { cn, formatCurrency, formatCurrencyCompact } from "@/lib/utils";

/** Small "View all →" link for panel headers. */
export function PanelLink({ children, href }: { children: React.ReactNode; href: string }) {
  return (
    <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1">
      <Link href={href}>
        {children}
        <ArrowRight size={13} weight="bold" aria-hidden />
      </Link>
    </Button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stat tiles: income · spending · savings
// ─────────────────────────────────────────────────────────────────────────────

function Tile({
  children,
  className,
  icon,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <section className={cn("bg-card flex min-w-0 flex-col rounded-3xl p-5 shadow-md sm:p-6", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-muted-foreground font-sans text-sm font-medium tracking-normal">{label}</h2>
        {icon}
      </div>
      {children}
    </section>
  );
}

export function IncomeTile({ income, isDemo }: { income: number | null; isDemo: boolean }) {
  return (
    <Tile label="Monthly income" icon={<CategoryIcon name="Salary" size="lg" />}>
      {income === null ? (
        <>
          <p className="mt-3 text-[15px] font-semibold">Not set yet</p>
          <p className="text-muted-foreground mt-1 text-sm leading-6">
            {isDemo ? "Sign in and add your take-home pay to see what’s left each month." : "Add your take-home pay to see what’s left each month."}
          </p>
          {!isDemo && (
            <Link href="/profile" className="text-primary mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold">
              Add income <ArrowRight size={13} weight="bold" aria-hidden />
            </Link>
          )}
        </>
      ) : (
        <>
          <p className="figure mt-3 text-3xl font-semibold">
            <AnimatedMoney amount={income} />
          </p>
          <p className="text-muted-foreground mt-1 text-sm">Take-home pay, from your profile</p>
        </>
      )}
    </Tile>
  );
}

/** Tiny cumulative sparkline (no axes) for the spending tile. */
function Sparkline({ points }: { points: DailyPoint[] }) {
  const values = points.map((p) => p.thisMonth).filter((v): v is number => v !== null);
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const w = 120;
  const h = 36;
  const step = w / (points.length - 1);
  const d = values.map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)} ${(h - (v / max) * h).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-28 overflow-visible" aria-hidden>
      <path d={d} fill="none" stroke="var(--chart-1)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
      <circle cx={(values.length - 1) * step} cy={h - (values[values.length - 1] / max) * h} r="3.5" fill="var(--highlight)" stroke="var(--chart-1)" strokeWidth="2" />
    </svg>
  );
}

export function SpendingTile({
  changePct,
  daily,
  monthName,
  spent,
}: {
  changePct: number | null;
  daily: DailyPoint[];
  monthName: string;
  spent: number;
}) {
  const down = changePct !== null && changePct < 0;
  const Trend = down ? TrendDown : TrendUp;
  return (
    <Tile label={`Spending in ${monthName}`} icon={<CategoryIcon name="Expenses" size="lg" />}>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="figure text-3xl font-semibold">
          <AnimatedMoney amount={spent} />
        </p>
        <Sparkline points={daily} />
      </div>
      <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm">
        {changePct === null ? (
          "Nothing last month to compare"
        ) : (
          <>
            <Trend size={16} weight="bold" className={down ? "text-success" : "text-foreground"} aria-hidden />
            <span>
              <span className="text-foreground font-semibold">
                {Math.abs(Math.round(changePct))}% {down ? "less" : "more"}
              </span>{" "}
              than last month
            </span>
          </>
        )}
      </p>
    </Tile>
  );
}

export function SavingsTile({
  goals,
  isDemo,
  isLoading,
}: {
  goals: { name: string; savedAmount: number; targetAmount: number }[] | null;
  isDemo: boolean;
  isLoading: boolean;
}) {
  const saved = goals?.reduce((s, g) => s + g.savedAmount, 0) ?? 0;
  const target = goals?.reduce((s, g) => s + g.targetAmount, 0) ?? 0;
  const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;

  return (
    <Tile label="Savings goals" icon={<CategoryIcon name="Savings" size="lg" />}>
      {isLoading ? (
        <div className="bg-muted mt-4 h-16 animate-pulse rounded-2xl" />
      ) : !goals || goals.length === 0 ? (
        <div className="mt-2 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold">No goals yet</p>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              {isDemo ? "Sign in to save towards a holiday, laptop or emergency fund." : "Save towards a holiday, laptop or emergency fund."}
            </p>
            {!isDemo && (
              <Link href="/plan" className="text-primary inline-flex items-center gap-1 pt-2 text-sm font-semibold">
                Create a goal <ArrowRight size={13} weight="bold" aria-hidden />
              </Link>
            )}
          </div>
          <JarIllustration className="h-20 w-auto shrink-0" still />
        </div>
      ) : (
        <>
          <p className="figure mt-3 text-3xl font-semibold">
            <AnimatedMoney amount={saved} />
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            of <Money amount={target} /> across {goals.length} {goals.length === 1 ? "goal" : "goals"}
          </p>
          <div
            className="bg-muted mt-auto h-2.5 overflow-hidden rounded-full"
            role="progressbar"
            aria-label="Saved towards all goals"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
          >
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,var(--primary),var(--highlight))] transition-[width] duration-1000"
              style={{ width: `${pct}%` }}
            />
          </div>
        </>
      )}
    </Tile>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Spending activity chart
// ─────────────────────────────────────────────────────────────────────────────

function ActivityTooltip({ active, payload }: { active?: boolean; payload?: { payload: DailyPoint }[] }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="bg-popover text-popover-foreground rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold">Day {p.day}</p>
      {p.thisMonth !== null && (
        <p className="mt-1 flex items-center gap-2">
          <span className="bg-chart-1 size-2 rounded-full" aria-hidden /> This month {formatCurrency(p.thisMonth)}
        </p>
      )}
      {p.lastMonth !== null && (
        <p className="text-muted-foreground mt-0.5 flex items-center gap-2">
          <span className="bg-muted-foreground/50 size-2 rounded-full" aria-hidden /> Last month {formatCurrency(p.lastMonth)}
        </p>
      )}
    </div>
  );
}

export function SpendingActivityCard({
  caption,
  daily,
  monthName,
}: {
  caption: string;
  daily: DailyPoint[];
  monthName: string;
}) {
  const hasLast = daily.some((p) => p.lastMonth !== null);
  return (
    <Panel
      title="Spending activity"
      description={`Running total through ${monthName}${hasLast ? ", against last month" : ""}`}
      action={<PanelLink href="/analytics">Insights</PanelLink>}
      className="flex h-full flex-col"
    >
      <div className="text-muted-foreground mb-2 flex flex-wrap items-center gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="bg-chart-1 h-1 w-4 rounded-full" aria-hidden /> This month
        </span>
        {hasLast && (
          <span className="flex items-center gap-1.5">
            <span className="border-muted-foreground/60 w-4 border-t-2 border-dashed" aria-hidden /> Last month
          </span>
        )}
      </div>
      <div className="h-56 min-h-56 flex-1 sm:h-64" role="img" aria-label={caption}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={daily} margin={{ bottom: 0, left: 0, right: 6, top: 8 }}>
            <defs>
              <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--chart-1)" stopOpacity={0.28} />
                <stop offset="1" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              ticks={[1, 8, 15, 22, daily.length]}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={48}
              tickCount={4}
              tickFormatter={(v: number) => formatCurrencyCompact(v)}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <Tooltip content={<ActivityTooltip />} cursor={{ stroke: "var(--border)", strokeWidth: 1 }} />
            {hasLast && (
              <Line
                dataKey="lastMonth"
                stroke="var(--muted-foreground)"
                strokeOpacity={0.55}
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />
            )}
            <Area
              dataKey="thisMonth"
              stroke="var(--chart-1)"
              strokeWidth={2.75}
              fill="url(#activity-fill)"
              dot={false}
              activeDot={{ fill: "var(--highlight)", r: 5, stroke: "var(--chart-1)", strokeWidth: 2 }}
              connectNulls={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-muted-foreground mt-3 border-t pt-3 text-sm leading-6">{caption}</p>
    </Panel>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Top categories
// ─────────────────────────────────────────────────────────────────────────────

export function TopCategoriesCard({ categories, monthName }: { categories: CategoryShare[]; monthName: string }) {
  const top = categories.slice(0, 5);
  const max = top[0]?.amount ?? 0;
  return (
    <Panel
      title="Top categories"
      description={`Where your money went in ${monthName}`}
      action={<PanelLink href="/yearly-charts">All</PanelLink>}
      className="h-full"
    >
      <ul className="space-y-4">
        {top.map((c) => (
          <li key={c.name} className="flex items-center gap-3">
            <CategoryIcon name={c.name} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-medium">{c.name}</span>
                <Money amount={c.amount} className="shrink-0 font-semibold" />
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full" aria-hidden>
                  <div
                    className="h-full rounded-full transition-[width] duration-700"
                    style={{ backgroundColor: categoryVisual(c.name).color, width: `${max > 0 ? (c.amount / max) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-muted-foreground figure w-9 text-right text-xs">{Math.round(c.share)}%</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Recent transactions
// ─────────────────────────────────────────────────────────────────────────────

export function RecentTransactionsCard({
  dayLabel,
  expenses,
}: {
  dayLabel: (d: Date) => string;
  expenses: ExpenseWithDetails[];
}) {
  const groups: { label: string; rows: ExpenseWithDetails[] }[] = [];
  for (const e of expenses) {
    const label = dayLabel(e.date);
    const last = groups.at(-1);
    if (last?.label === label) last.rows.push(e);
    else groups.push({ label, rows: [e] });
  }

  return (
    <Panel title="Recent transactions" action={<PanelLink href="/expenses">View all</PanelLink>} className="h-full">
      {groups.length === 0 ? (
        <EmptyState variant="plain" illustration="receipt" title="No transactions yet" description="Your latest spending will show here." />
      ) : (
        <div className="space-y-3">
          {groups.map((g) => (
            <div key={g.label}>
              <h3 className="text-muted-foreground text-xs font-semibold">{g.label}</h3>
              <ul className="divide-border/70 divide-y">
                {g.rows.map((e) => (
                  <li key={e.id}>
                    <TransactionRow expense={e} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Upcoming bills
// ─────────────────────────────────────────────────────────────────────────────

const whenLabel = (b: UpcomingBill) =>
  b.inDays === 0 ? "Today" : b.inDays === 1 ? "Tomorrow" : `In ${b.inDays} days`;

export function UpcomingBillsCard({ bills, isDemo }: { bills: UpcomingBill[] | null; isDemo: boolean }) {
  return (
    <Panel title="Upcoming bills" description="Regular payments due in the next month" action={!isDemo ? <PanelLink href="/plan">Manage</PanelLink> : undefined}>
      {!bills || bills.length === 0 ? (
        <div className="flex items-center gap-4">
          <ReceiptIllustration className="h-20 w-auto shrink-0" still />
          <p className="text-muted-foreground text-sm leading-6">
            {isDemo
              ? "Sign in to add rent, phone and subscriptions with their due day."
              : "Add regular bills with a due day in Goals → Savings plan and they’ll appear here."}
          </p>
        </div>
      ) : (
        <ul className="space-y-1">
          {bills.slice(0, 4).map((b) => (
            <li key={`${b.name}-${b.inDays}`} className="flex items-center gap-3 py-1.5">
              <span className="bg-surface-raised flex size-11 shrink-0 flex-col items-center justify-center rounded-2xl leading-none">
                <span className="text-muted-foreground text-[10px] font-semibold uppercase">
                  {b.due.toLocaleDateString("en-GB", { month: "short" })}
                </span>
                <span className="figure text-base font-semibold">{b.due.getDate()}</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{b.name}</p>
                <p className={cn("flex items-center gap-1 text-xs", b.inDays <= 2 ? "text-warning font-semibold" : "text-muted-foreground")}>
                  <CalendarDots size={12} weight="bold" aria-hidden />
                  {whenLabel(b)}
                </p>
              </div>
              <Money amount={b.amount} className="text-sm font-semibold" />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// One insight
// ─────────────────────────────────────────────────────────────────────────────

export function InsightCard({ insight }: { insight: PlainInsight | null }) {
  if (!insight) return null;
  return (
    <section className="bg-highlight/30 dark:bg-highlight/10 relative min-w-0 overflow-hidden rounded-3xl p-5 ring-1 ring-[color-mix(in_oklch,var(--highlight)_60%,transparent)] sm:p-6">
      <div className="flex items-start gap-3.5">
        <span className="bg-card text-foreground flex size-10 shrink-0 items-center justify-center rounded-2xl shadow-sm">
          <Lightbulb size={20} weight="duotone" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">Insight</p>
          <h2 className="mt-1 text-[15px] font-semibold tracking-tight">{insight.title}</h2>
          <p className="text-foreground/80 mt-1 text-sm leading-6">{insight.body}</p>
          <Link href="/assistant" className="text-foreground mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">
            <Sparkle size={14} weight="fill" aria-hidden />
            Ask a question about your money
          </Link>
        </div>
      </div>
    </section>
  );
}
