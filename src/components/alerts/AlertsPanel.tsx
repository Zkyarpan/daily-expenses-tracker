/**
 * src/components/alerts/AlertsPanel.tsx
 *
 * Feature 5: Automated Spending Alerts: the notification centre in the top bar.
 *
 * A small, scrollable panel anchored to the Alerts button (instead of a
 * full-height side sheet), on a raised surface so it reads as floating
 * above the page:
 *  - Unread badge count on the trigger button
 *  - Warning (≥ 80 %) and over-budget (≥ 100 %) rows with icon, badge and meter
 *  - Mark as read / dismiss per alert, plus "Mark all read" and "Clear all"
 *  - Empty state when no alerts exist, and a shortcut to Budgets
 */

"use client";

import { useState } from "react";
import { Bell, CheckCircle, Checks, Gauge, Warning, X, XCircle } from "@phosphor-icons/react";
import Link from "next/link";

import { BellIllustration } from "@/components/illustrations/Illustrations";
import { BAR_ICON_BUTTON } from "@/components/layout/styles";
import { Meter } from "@/components/shared/Meter";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CategoryIcon } from "@/components/visual/CategoryIcon";
import type { SpendingAlert } from "@/entities/Alert";
import { getAlertDescription, isOverBudget } from "@/lib/alertCalculation";
import { cn, formatCurrency } from "@/lib/utils";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const formatMonth = (year: number, month: number) => `${MONTH_NAMES[month - 1]} ${year}`;

const statusLabel = (alert: SpendingAlert) =>
  alert.threshold === "warning"
    ? "Close to limit"
    : isOverBudget(alert)
      ? "Over budget"
      : "Limit reached";

/** "Just now", "3h ago", "2d ago", else a short date. Rendered only after the popover opens (client). */
function timeAgo(iso: string, now = Date.now()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const mins = Math.round((now - t) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// ---------------------------------------------------------------------------
// Single alert row
// ---------------------------------------------------------------------------
interface AlertRowProps {
  alert: SpendingAlert;
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
}

function AlertRow({ alert, onMarkRead, onDismiss }: AlertRowProps) {
  const isCritical = alert.threshold === "critical";
  const StatusIcon = isCritical ? XCircle : Warning;

  return (
    <li className="group/alert relative flex gap-3 px-4 py-3.5">
      {!alert.isRead && (
        <span aria-hidden className="bg-primary absolute top-6 left-1.5 size-1.5 rounded-full" />
      )}
      <CategoryIcon name={alert.categoryName} size="sm" className="mt-0.5" />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={cn("truncate text-sm", alert.isRead ? "font-medium" : "font-semibold")}>
              {alert.categoryName}
              <span className="sr-only">{alert.isRead ? " (read)" : " (unread)"}</span>
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-semibold",
                  isCritical ? "text-destructive" : "text-warning",
                )}
              >
                <StatusIcon size={13} weight="fill" aria-hidden />
                {statusLabel(alert)}
              </span>
              <span className="text-muted-foreground">
                · {formatMonth(alert.year, alert.month)}
                {alert.createdAt ? ` · ${timeAgo(alert.createdAt)}` : ""}
              </span>
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground -mt-1.5 -mr-2 size-8 shrink-0 rounded-full"
            onClick={() => onDismiss(alert.id)}
            aria-label={`Dismiss alert for ${alert.categoryName}`}
          >
            <X size={14} weight="bold" />
          </Button>
        </div>

        <Meter
          className="mt-2.5"
          size="sm"
          label={`${alert.categoryName} budget used`}
          value={alert.spentAmount}
          max={alert.limitAmount}
          valueText={`${formatCurrency(alert.spentAmount)} of ${formatCurrency(alert.limitAmount)} spent`}
        />
        <p className="text-muted-foreground mt-1.5 text-xs leading-5">
          {getAlertDescription(alert, formatCurrency)}
        </p>

        {!alert.isRead && (
          <button
            type="button"
            onClick={() => onMarkRead(alert.id)}
            className="text-primary mt-1 inline-flex min-h-8 items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline"
          >
            <CheckCircle size={14} weight="bold" aria-hidden />
            Mark as read
          </button>
        )}
      </div>
    </li>
  );
}

function AlertGroup({
  alerts,
  label,
  onDismiss,
  onMarkRead,
}: {
  alerts: SpendingAlert[];
  label: string;
  onDismiss: (id: string) => void;
  onMarkRead: (id: string) => void;
}) {
  if (alerts.length === 0) return null;
  return (
    <section aria-label={label}>
      <h3 className="bg-popover/95 text-muted-foreground sticky top-0 z-10 px-4 pt-3 pb-1 text-[11px] font-semibold tracking-wider uppercase backdrop-blur">
        {label} <span className="font-medium">· {alerts.length}</span>
      </h3>
      <ul className="divide-border/70 divide-y">
        {alerts.map((alert) => (
          <AlertRow key={alert.id} alert={alert} onMarkRead={onMarkRead} onDismiss={onDismiss} />
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------
// AlertsPanel
// ---------------------------------------------------------------------------
interface AlertsPanelProps {
  alerts: SpendingAlert[];
  unreadCount: number;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDismiss: (id: string) => void;
  onDismissAll: () => void;
  /** Called when the panel opens so alerts can be pre-fetched if needed. */
  onOpen?: () => void;
}

/**
 * Notification centre for budget alerts. Alerts arrive already de-duplicated
 * (one per category and month, at its highest level; see reconcileMonthAlerts)
 * and newest first; here they are split into "New" and "Earlier".
 */
export function AlertsPanel({
  alerts,
  unreadCount,
  onMarkAsRead,
  onMarkAllAsRead,
  onDismiss,
  onDismissAll,
  onOpen,
}: AlertsPanelProps) {
  const [open, setOpen] = useState(false);
  const hasAlerts = alerts.length > 0;
  const unread = alerts.filter((a) => !a.isRead);
  const read = alerts.filter((a) => a.isRead);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next && onOpen) onOpen();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(BAR_ICON_BUTTON, "relative", unreadCount > 0 && "text-foreground")}
          aria-label={
            unreadCount > 0
              ? `Notifications: ${unreadCount} unread budget alert${unreadCount === 1 ? "" : "s"}`
              : "Notifications"
          }
        >
          <Bell size={18} weight={unreadCount > 0 ? "fill" : "bold"} className="shrink-0" />
          {unreadCount > 0 && (
            <span
              className="bg-destructive ring-background absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-bold text-white ring-2"
              aria-hidden="true"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        className="bg-popover w-[min(400px,calc(100vw-1.5rem))] overflow-hidden rounded-3xl p-0"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
          <div className="min-w-0">
            <p className="text-base font-semibold tracking-tight">Notifications</p>
            <p className="text-muted-foreground text-xs">
              {unreadCount > 0
                ? `${unreadCount} unread · budget alerts at 80% and 100%`
                : "Budget alerts at 80% and 100% of a limit"}
            </p>
          </div>
          {hasAlerts && (
            <div className="flex shrink-0 items-center gap-0.5">
              {unreadCount > 0 && (
                <Button variant="ghost" size="sm" className="h-8 gap-1 rounded-full px-2.5 text-xs" onClick={onMarkAllAsRead}>
                  <Checks size={14} weight="bold" aria-hidden />
                  Read all
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground h-8 rounded-full px-2.5 text-xs"
                onClick={onDismissAll}
              >
                Clear
              </Button>
            </div>
          )}
        </div>

        {/* List: scrolls inside the pop-over, the page stays put */}
        <div className="max-h-[min(440px,60vh)] overflow-y-auto overscroll-contain border-t">
          {hasAlerts ? (
            <>
              <AlertGroup label="New" alerts={unread} onMarkRead={onMarkAsRead} onDismiss={onDismiss} />
              <AlertGroup label="Earlier" alerts={read} onMarkRead={onMarkAsRead} onDismiss={onDismiss} />
            </>
          ) : (
            <div className="flex flex-col items-center px-6 py-8 text-center">
              <BellIllustration still className="mb-3 h-24 w-auto" />
              <p className="text-sm font-semibold">You&apos;re all clear</p>
              <p className="text-muted-foreground mt-1 max-w-67.5 text-xs leading-5">
                No budget is close to its limit. You&apos;ll be told here when a category reaches 80% and again at 100%.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-surface-raised/60 border-t p-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-10 w-full justify-center gap-2 rounded-2xl text-xs"
            onClick={() => setOpen(false)}
          >
            <Link href="/budgets">
              <Gauge size={16} weight="duotone" aria-hidden />
              Manage budgets
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
