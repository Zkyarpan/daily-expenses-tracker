"use client";

/**
 * src/components/budgets/BudgetFormDialog.tsx
 *
 * Dialog for creating or editing a monthly category budget.
 * Validates on the client before submitting; surfaces server errors inline.
 */

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CategoryIcon } from "@/components/visual/CategoryIcon";
import type { Budget } from "@/entities/Budget";
import {
  isDuplicateBudget,
  validateBudgetLimit,
  validateCategoryId,
} from "@/lib/budgetValidation";
import { DEFAULT_CATEGORIES, LOCALE_CONFIG } from "@/lib/config";
import { cn, getErrorMessage } from "@/lib/utils";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface BudgetFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** If provided, the dialog is in "edit" mode (only limitAmount is editable). */
  budget?: Budget;
  /** The month being viewed (used for pre-fill and duplicate check). 1-based. */
  currentMonth: number;
  /** The year being viewed (used for pre-fill and duplicate check). */
  currentYear: number;
  /** Existing budgets — used for duplicate detection on create. */
  existingBudgets: Budget[];
  onSave: (data: {
    categoryId: string;
    limitAmount: number;
    year: number;
    month: number;
  }) => Promise<void>;
}

export function BudgetFormDialog({
  open,
  onOpenChange,
  budget,
  currentMonth,
  currentYear,
  existingBudgets,
  onSave,
}: BudgetFormDialogProps) {
  const isEditing = !!budget;

  // ── Form state ──────────────────────────────────────────────────────────
  const [categoryId, setCategoryId] = useState<string>(budget?.categoryId ?? "");
  const [limitStr, setLimitStr] = useState<string>(
    budget ? String(budget.limitAmount) : "",
  );
  const [month, setMonth] = useState<number>(budget?.month ?? currentMonth);
  const [year, setYear] = useState<number>(budget?.year ?? currentYear);

  // ── Error state ─────────────────────────────────────────────────────────
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset when the dialog opens, or the budget / current month changes while
  // it is open (same triggers as before, applied during render).
  const [synced, setSynced] = useState<{
    budget: typeof budget;
    currentMonth: number;
    currentYear: number;
    open: boolean;
  } | null>(null);
  if (
    !synced ||
    synced.open !== open ||
    synced.budget !== budget ||
    synced.currentMonth !== currentMonth ||
    synced.currentYear !== currentYear
  ) {
    setSynced({ budget, currentMonth, currentYear, open });
    if (open) {
      setCategoryId(budget?.categoryId ?? "");
      setLimitStr(budget ? String(budget.limitAmount) : "");
      setMonth(budget?.month ?? currentMonth);
      setYear(budget?.year ?? currentYear);
      setErrors({});
      setServerError("");
    }
  }

  // ── Validation ──────────────────────────────────────────────────────────
  function validate(): boolean {
    const next: Record<string, string> = {};

    if (!isEditing) {
      const catErr = validateCategoryId(categoryId);
      if (catErr) next.categoryId = catErr;
    }

    const limit = parseFloat(limitStr);
    const limitErr = validateBudgetLimit(isNaN(limit) ? limitStr : limit);
    if (limitErr) next.limitAmount = limitErr;

    // Duplicate check (only on create)
    if (!isEditing && !next.categoryId && !next.limitAmount) {
      if (
        isDuplicateBudget(existingBudgets, {
          categoryId,
          limitAmount: limit,
          month,
          year,
        })
      ) {
        next.categoryId = `A budget for this category in ${MONTH_NAMES[month - 1]} ${year} already exists.`;
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  // ── Submit ───────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError("");
    try {
      await onSave({
        categoryId: isEditing ? budget!.categoryId : categoryId,
        limitAmount: parseFloat(limitStr),
        month: isEditing ? budget!.month : month,
        year: isEditing ? budget!.year : year,
      });
      onOpenChange(false);
    } catch (err) {
      setServerError(getErrorMessage(err, "An unexpected error occurred."));
    } finally {
      setIsSubmitting(false);
    }
  }

  // Years available in the selector (current year ± 2)
  const yearOptions = Array.from(
    { length: 5 },
    (_, i) => currentYear - 2 + i,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit budget" : "New budget"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? `Update the spending limit for ${
                  DEFAULT_CATEGORIES.find((c) => c.id === budget?.categoryId)
                    ?.name ?? budget?.categoryId
                } in ${MONTH_NAMES[(budget?.month ?? 1) - 1]} ${budget?.year}.`
              : "Set a monthly spending limit for a category."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Category — read-only in edit mode */}
          {isEditing ? (
            <div className="space-y-1">
              <Label>Category</Label>
              <p className="text-sm font-medium">
                {DEFAULT_CATEGORIES.find((c) => c.id === budget?.categoryId)
                  ?.name ?? budget?.categoryId}
              </p>
            </div>
          ) : (
            <fieldset>
              <legend className="mb-2.5 text-sm font-semibold">Category</legend>
              <div role="radiogroup" aria-label="Category" className="grid grid-cols-3 gap-2">
                {DEFAULT_CATEGORIES.map((cat) => {
                  const selected = categoryId === cat.id;
                  const taken = existingBudgets.some((b) => b.categoryId === cat.id && b.month === month && b.year === year);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={taken}
                      onClick={() => setCategoryId(cat.id)}
                      className={cn(
                        "focus-visible:ring-ring relative flex min-h-[78px] flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 text-[13px] font-medium transition-all outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-45",
                        selected ? "bg-accent text-foreground ring-primary ring-2" : "bg-surface-raised text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <CategoryIcon name={cat.name} size="sm" />
                      <span className="max-w-full truncate">{cat.name}</span>
                      {taken && <span className="text-[10px] font-semibold">Already set</span>}
                    </button>
                  );
                })}
              </div>
              {errors.categoryId && <p className="text-destructive mt-2 text-xs">{errors.categoryId}</p>}
            </fieldset>
          )}

          {/* Month & Year — read-only in edit mode */}
          {!isEditing && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="budget-month">Month</Label>
                <Select
                  value={String(month)}
                  onValueChange={(v) => setMonth(Number(v))}
                >
                  <SelectTrigger id="budget-month">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTH_NAMES.map((name, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="budget-year">Year</Label>
                <Select
                  value={String(year)}
                  onValueChange={(v) => setYear(Number(v))}
                >
                  <SelectTrigger id="budget-year">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions.map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Limit amount */}
          <div className="space-y-1.5">
            <Label htmlFor="budget-limit" className="text-sm font-semibold">
              Monthly limit
            </Label>
            <div className="relative">
              <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-4 flex items-center text-2xl font-semibold">
                {LOCALE_CONFIG.symbol}
              </span>
              <Input
                id="budget-limit"
                type="text"
                inputMode="decimal"
                placeholder="300"
                value={limitStr}
                onChange={(e) => setLimitStr(e.target.value.replace(/[^\d.]/g, ""))}
                aria-invalid={Boolean(errors.limitAmount)}
                className="figure h-16 rounded-2xl pl-11 text-3xl font-semibold"
              />
            </div>
            {errors.limitAmount && (
              <p className="text-destructive text-xs">{errors.limitAmount}</p>
            )}
          </div>

          {/* Server-level error */}
          {serverError && (
            <p className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
              {serverError}
            </p>
          )}

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isEditing ? "Save changes" : "Create budget"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
