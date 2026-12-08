"use client";

import { useState } from "react";
import { ChartLineUp, Receipt } from "@phosphor-icons/react";

import { AlertsPanel } from "@/components/alerts/AlertsPanel";
import { BudgetCard } from "@/components/budgets/BudgetCard";
import { BudgetHealthCard } from "@/components/dashboard/BudgetHealthCard";
import { ILLUSTRATIONS, type IllustrationName } from "@/components/illustrations/Illustrations";
import { AnimatedMoney } from "@/components/shared/AnimatedMoney";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { CategoryIcon } from "@/components/visual/CategoryIcon";
import type { SpendingAlert } from "@/entities/Alert";
import type { BudgetWithSpending } from "@/entities/Budget";
import { summarizeBudgets } from "@/lib/dashboard/overview";

/*
 * Dev-only showcase of the 3D visual system (rendered by /design-system).
 * Every figure below is a fixed example value, not user data.
 */

const ICON_NAMES = [
  "Wallet", "Income", "Expenses", "Savings", "Grocery", "Shopping", "Transport", "Salary",
  "Entertainment", "Education", "Rent", "Subscriptions", "Bills", "Healthcare", "Travel", "Warning", "Goal",
];

const example = (id: string, categoryName: string, spent: number, limitAmount: number): BudgetWithSpending => ({
  categoryId: id,
  categoryName,
  createdAt: new Date(0),
  id,
  limitAmount,
  month: 1,
  progressPercent: Math.min(100, (spent / limitAmount) * 100),
  remaining: limitAmount - spent,
  spent,
  updatedAt: new Date(0),
  year: 2026,
});

const EXAMPLE_BUDGETS = [example("1", "Grocery", 212.4, 400), example("2", "Takeout", 168, 200), example("8", "Utilities", 236.75, 220)];

const exampleAlert = (
  categoryName: string,
  spentAmount: number,
  limitAmount: number,
  isRead: boolean,
  hoursAgo: number,
): SpendingAlert => ({
  categoryId: categoryName.toLowerCase(),
  categoryName,
  createdAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
  id: `example:${categoryName}`,
  isDismissed: false,
  isRead,
  limitAmount,
  month: 12,
  spentAmount,
  spentPercent: (spentAmount / limitAmount) * 100,
  threshold: spentAmount >= limitAmount ? "critical" : "warning",
  userId: "example",
  year: 2026,
});

function ExampleNotifications() {
  const [alerts, setAlerts] = useState<SpendingAlert[]>(() => [
    exampleAlert("Utilities", 236.75, 220, false, 2),
    exampleAlert("Takeout", 168, 200, false, 26),
    exampleAlert("Shopping", 205, 250, true, 24 * 9),
  ]);
  const markRead = (id: string) => setAlerts((all) => all.map((a) => (a.id === id ? { ...a, isRead: true } : a)));
  return (
    <div className="flex items-center gap-3" data-testid="example-notifications">
      <AlertsPanel
        alerts={alerts}
        unreadCount={alerts.filter((a) => !a.isRead).length}
        onDismiss={(id) => setAlerts((all) => all.filter((a) => a.id !== id))}
        onDismissAll={() => setAlerts([])}
        onMarkAllAsRead={() => setAlerts((all) => all.map((a) => ({ ...a, isRead: true })))}
        onMarkAsRead={markRead}
      />
      <span className="text-muted-foreground text-sm">Open the bell to see the notification centre with example alerts.</span>
    </div>
  );
}

export function VisualSystemShowcase() {
  const [view, setView] = useState<"a" | "b">("a");
  const [amount, setAmount] = useState(1240.5);
  return (
    <div className="space-y-10">
      <div>
        <h3 className="mb-4 text-sm font-semibold">Illustrations (SVG, 96–160px)</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(Object.keys(ILLUSTRATIONS) as IllustrationName[]).map((name) => {
            const Component = ILLUSTRATIONS[name];
            return (
              <figure key={name} className="bg-card flex flex-col items-center gap-3 rounded-3xl p-5 shadow-md">
                <Component className="h-28 w-auto" />
                <figcaption className="text-muted-foreground text-xs font-medium">{name}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold">Category tiles (xs · sm · md · lg · xl)</h3>
        <div className="bg-card flex flex-wrap items-end gap-4 rounded-3xl p-5 shadow-md">
          {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
            <CategoryIcon key={size} name="Grocery" size={size} />
          ))}
        </div>
        <div className="bg-card mt-4 grid grid-cols-3 gap-4 rounded-3xl p-5 shadow-md sm:grid-cols-6 lg:grid-cols-9">
          {ICON_NAMES.map((name) => (
            <div key={name} className="flex flex-col items-center gap-2 text-center">
              <CategoryIcon name={name} size="lg" />
              <span className="text-muted-foreground text-[11px]">{name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="bg-card space-y-4 rounded-3xl p-5 shadow-md">
          <h3 className="text-sm font-semibold">Segmented control</h3>
          <SegmentedControl
            ariaLabel="Example"
            value={view}
            onChange={setView}
            options={[
              { icon: <Receipt size={15} weight="bold" />, label: "Timeline", value: "a" },
              { icon: <ChartLineUp size={15} weight="bold" />, label: "Trends", value: "b" },
            ]}
          />
          <h3 className="pt-2 text-sm font-semibold">Animated money</h3>
          <button type="button" className="text-left text-4xl font-semibold" onClick={() => setAmount((a) => a + 37.25)}>
            <AnimatedMoney amount={amount} />
          </button>
          <p className="text-muted-foreground text-xs">Click the number to add an example amount.</p>
        </div>
        <div className="lg:col-span-2">
          <BudgetHealthCard daysLeft={12} isDemo={false} isLoading={false} summary={summarizeBudgets(EXAMPLE_BUDGETS)} />
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold">Budget cards: healthy · close to limit · exceeded</h3>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {EXAMPLE_BUDGETS.map((b) => (
            <BudgetCard key={b.id} budget={b} daysLeft={12} onEdit={() => {}} onDelete={() => {}} />
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold">Notification centre</h3>
        <ExampleNotifications />
      </div>
    </div>
  );
}
