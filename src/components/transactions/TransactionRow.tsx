import { CategoryIcon } from "@/components/visual/CategoryIcon";
import type { ExpenseWithDetails } from "@/entities/Expense";
import { cn } from "@/lib/utils";

import { TransactionAmount } from "./TransactionAmount";

/** Title shown for a transaction: its description, else where it was spent, else the category. */
export const transactionTitle = (e: Pick<ExpenseWithDetails, "categoryName" | "description" | "tagName">) =>
  e.description?.trim() || e.tagName || e.categoryName || "Expense";

/**
 * One transaction in a list: a dimensional category tile, the merchant /
 * description, category · place underneath, and the signed amount.
 * Used on the dashboard and the transactions timeline.
 */
export function TransactionRow({
  actions,
  className,
  expense,
}: {
  /** Trailing controls (edit / delete), shown after the amount. */
  actions?: React.ReactNode;
  className?: string;
  expense: ExpenseWithDetails;
}) {
  const category = expense.categoryName || "Uncategorized";
  const meta = [category, expense.tagName && expense.tagName !== "Others" ? expense.tagName : null, expense.memberName]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={cn("flex min-h-16 items-center gap-3.5 py-2.5", className)}>
      <CategoryIcon name={category} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium tracking-tight">{transactionTitle(expense)}</p>
        <p className="text-muted-foreground mt-0.5 truncate text-[13px]">{meta}</p>
      </div>
      <TransactionAmount amount={expense.amount} className="text-[15px]" />
      {actions}
    </div>
  );
}
