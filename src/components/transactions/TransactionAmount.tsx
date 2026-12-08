import { Money } from "@/components/shared/Money";
import { cn } from "@/lib/utils";

/**
 * Signed amount for a transaction. Spending shows as "−£12.50" in ink (it is
 * not "bad", so not red); a refund (a negative expense) shows as "+£12.50" in
 * the income green. The sign is text, so the meaning never relies on colour.
 */
export function TransactionAmount({ amount, className }: { amount: number; className?: string }) {
  const refund = amount < 0;
  return (
    <span className={cn("figure shrink-0 font-semibold whitespace-nowrap", refund ? "text-income" : "text-foreground", className)}>
      <span aria-hidden>{refund ? "+" : "−"}</span>
      <span className="sr-only">{refund ? "Refund of " : "Spent "}</span>
      <Money amount={Math.abs(amount)} />
    </span>
  );
}
