"use client";

/**
 * ExpenseFormDialog — the "add transaction" experience.
 *
 * One component for CREATE and EDIT. Designed so a normal expense takes
 * seconds: pick Expense or Refund → type the amount → tap a category →
 * Add. Today is already selected. Note and place sit behind "More details"
 * (progressive disclosure). A centred dialog on tablets/desktops, a bottom
 * sheet on phones.
 *
 * Validation (src/lib/expenseValidation.ts):
 *  - Amount must be non-zero, finite, ≤ MAX_AMOUNT, at most 2 dp
 *  - Date is required in YYYY-MM-DD format
 *  - Description is optional, max 500 chars
 * A refund is stored as a negative expense (money back), matching the bank
 * statement import rules.
 *
 * Security: user_id is NEVER sent from this component; it is enforced by the
 * Supabase RLS INSERT policy (auth.uid()) on the server side.
 */

import { useRef, useState } from "react";
import {
  ArrowCounterClockwise,
  CaretDown,
  Check,
  CircleNotch,
  Receipt,
  WarningCircle,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import { DatePicker } from "@/components/shared/DatePicker";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { CategoryIcon } from "@/components/visual/CategoryIcon";
import { CreateExpenseInput, ExpenseWithDetails } from "@/entities/Expense";
import { useIsMobile } from "@/hooks/use-mobile";
import { DEFAULT_CATEGORIES, DEFAULT_TAGS, LOCALE_CONFIG } from "@/lib/config";
import { assertValidCreateInput, validateAmount, validateDate, validateDescription } from "@/lib/expenseValidation";
import { cn, formatCurrency, getErrorMessage } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExpenseFormMode = "create" | "edit";

interface ExpenseFormDialogProps {
  open: boolean;
  mode: ExpenseFormMode;
  /** Populated when mode="edit"; undefined when mode="create" */
  initialValues?: ExpenseWithDetails;
  /** The month/year context for new expenses */
  defaultYear: number;
  defaultMonth: number;
  onClose: () => void;
  onSave: (input: CreateExpenseInput, id?: string) => Promise<void>;
}

type Kind = "expense" | "refund";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** YYYY-MM-DD in local time (toISOString() converts to UTC and can shift the day). */
function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Today when the page shows the current month, otherwise the 1st of that month. */
function defaultDateFor(year: number, month: number): string {
  const now = new Date();
  if (now.getFullYear() === year && now.getMonth() === month) return toISODate(now);
  return toISODate(new Date(year, month, 1));
}

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISODate(d);
};

function initialDate(initialValues: ExpenseWithDetails | undefined, year: number, month: number) {
  if (!initialValues) return defaultDateFor(year, month);
  return initialValues.date instanceof Date ? toISODate(initialValues.date) : String(initialValues.date).split("T")[0];
}

/** Keep only digits and one decimal point with up to two decimals. */
const sanitizeAmount = (raw: string) => {
  const cleaned = raw.replace(/,/g, ".").replace(/[^\d.]/g, "");
  const [whole, ...rest] = cleaned.split(".");
  if (rest.length === 0) return whole.slice(0, 10);
  return `${whole.slice(0, 10)}.${rest.join("").slice(0, 2)}`;
};

function FieldMessage({ children, id }: { children?: string; id?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="text-destructive flex items-center justify-center gap-1.5 text-[13px] font-medium">
      <WarningCircle size={14} weight="fill" aria-hidden />
      {children}
    </p>
  );
}

// ─── Form ─────────────────────────────────────────────────────────────────────

type ExpenseFormProps = Omit<ExpenseFormDialogProps, "open"> & { isMobile: boolean };

/**
 * The form body. It mounts each time the dialog opens (Radix unmounts closed
 * content), so state starts from the right values without a reset effect.
 */
function ExpenseForm({ defaultMonth, defaultYear, initialValues, isMobile, mode, onClose, onSave }: ExpenseFormProps) {
  const isEdit = mode === "edit" && !!initialValues;

  const [kind, setKind] = useState<Kind>(() => (isEdit && initialValues.amount < 0 ? "refund" : "expense"));
  const [amount, setAmount] = useState(() => (isEdit ? Math.abs(initialValues.amount).toString() : ""));
  const [description, setDescription] = useState(() => (isEdit ? (initialValues.description ?? "") : ""));
  // New expenses start without a category so the choice is deliberate; "Misc" is one tap away.
  const [categoryId, setCategoryId] = useState<string>(() => (isEdit ? (initialValues.categoryId ?? "none") : "none"));
  const [tagId, setTagId] = useState<string>(() => (isEdit ? (initialValues.tagId ?? "none") : "none"));
  const [date, setDate] = useState<string>(() => initialDate(isEdit ? initialValues : undefined, defaultYear, defaultMonth));
  const [detailsOpen, setDetailsOpen] = useState(() => isEdit && Boolean(initialValues.description || initialValues.tagId));
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  // Guards against double taps before React re-renders the disabled button.
  const submitting = useRef(false);

  const [amountError, setAmountError] = useState<string | undefined>();
  const [dateError, setDateError] = useState<string | undefined>();
  const [descError, setDescError] = useState<string | undefined>();

  const saving = status !== "idle";
  const parsed = parseFloat(amount);
  const signed = Number.isFinite(parsed) ? (kind === "refund" ? -parsed : parsed) : NaN;

  const validateFields = (): boolean => {
    const aErr = amount.trim() === "" ? "Enter an amount." : validateAmount(signed);
    const dErr = validateDate(date);
    const descErr = validateDescription(description || undefined);
    setAmountError(aErr);
    setDateError(dErr);
    setDescError(descErr);
    if (descErr) setDetailsOpen(true);
    if (aErr) document.getElementById("exp-amount")?.focus();
    return !aErr && !dErr && !descErr;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current || !validateFields()) return;

    const input: CreateExpenseInput = {
      amount: signed,
      categoryId: categoryId === "none" ? null : categoryId,
      date,
      description: description.trim() || undefined,
      tagId: tagId === "none" ? null : tagId,
    };

    try {
      assertValidCreateInput(input);
    } catch (err) {
      toast.error("Check the details", { description: getErrorMessage(err) });
      return;
    }

    submitting.current = true;
    setStatus("saving");
    try {
      await onSave(input, isEdit ? initialValues?.id : undefined);
      const what = `${formatCurrency(Math.abs(signed))}${description.trim() ? ` · ${description.trim()}` : ""}`;
      toast.success(isEdit ? "Transaction updated" : kind === "refund" ? "Refund added" : "Expense added", { description: what });
      setStatus("saved");
      // A short, calm confirmation before the sheet closes (skipped for edits).
      window.setTimeout(onClose, isEdit ? 0 : 650);
    } catch (err) {
      submitting.current = false;
      setStatus("idle");
      toast.error(isEdit ? "Couldn’t update the transaction" : "Couldn’t add the transaction", {
        description: getErrorMessage(err),
      });
    }
  };

  const today = daysAgo(0);
  const yesterday = daysAgo(1);
  const dateIsPreset = date === today || date === yesterday;
  const selectedCategory = DEFAULT_CATEGORIES.find((c) => c.id === categoryId);
  const primaryLabel = isEdit
    ? "Save changes"
    : parsed > 0
      ? `${kind === "refund" ? "Add refund" : "Add"} ${formatCurrency(parsed)}`
      : kind === "refund"
        ? "Add refund"
        : "Add expense";

  if (status === "saved" && !isEdit) {
    return (
      <div role="status" className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <span className="bg-highlight text-highlight-foreground animate-pop-in flex size-20 items-center justify-center rounded-[26px] shadow-lg">
          <Check size={40} weight="bold" aria-hidden />
        </span>
        <p className="text-xl font-semibold tracking-tight">{kind === "refund" ? "Refund saved" : "Expense saved"}</p>
        <p className="text-muted-foreground text-sm">
          {formatCurrency(Math.abs(signed))}
          {selectedCategory ? ` · ${selectedCategory.name}` : ""}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className={cn("min-h-0 flex-1 space-y-6 overflow-y-auto", isMobile ? "px-5 pb-4" : "px-6 pb-5")}>
        {/* 1 · Expense or refund */}
        <SegmentedControl
          ariaLabel="Type of transaction"
          value={kind}
          onChange={(v) => {
            setKind(v);
            setAmountError(undefined);
          }}
          options={[
            { icon: <Receipt size={16} weight="bold" aria-hidden />, label: "Expense", value: "expense" },
            { icon: <ArrowCounterClockwise size={16} weight="bold" aria-hidden />, label: "Refund", value: "refund" },
          ]}
          size="lg"
        />

        {/* 2 · Amount */}
        <div className="space-y-2 text-center">
          <Label htmlFor="exp-amount" className="text-muted-foreground justify-center text-sm font-medium">
            {kind === "refund" ? "How much did you get back?" : "How much did you spend?"}
          </Label>
          <div className="flex items-baseline justify-center gap-1">
            <span aria-hidden className={cn("text-3xl font-semibold", amount ? "text-foreground" : "text-muted-foreground/60")}>
              {kind === "refund" ? "+" : ""}
              {LOCALE_CONFIG.symbol}
            </span>
            <input
              id="exp-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              enterKeyHint="done"
              placeholder="0.00"
              autoFocus={!isEdit}
              value={amount}
              aria-invalid={!!amountError}
              aria-describedby={amountError ? "exp-amount-error" : undefined}
              onChange={(e) => {
                setAmount(sanitizeAmount(e.target.value));
                setAmountError(undefined);
              }}
              disabled={saving}
              style={{ width: `${amount ? amount.length + 0.3 : 4}ch` }}
              className="figure placeholder:text-muted-foreground/40 max-w-full min-w-0 border-0 bg-transparent p-0 text-center text-6xl font-semibold outline-none focus:outline-none"
            />
          </div>
          <span aria-hidden className={cn("mx-auto block h-0.5 w-24 rounded-full transition-colors", amountError ? "bg-destructive" : "bg-primary/30")} />
          <FieldMessage id="exp-amount-error">{amountError}</FieldMessage>
        </div>

        {/* 3 · Category */}
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Category</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Category">
            {DEFAULT_CATEGORIES.map((c) => {
              const selected = categoryId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={saving}
                  onClick={() => setCategoryId(selected ? "none" : c.id)}
                  className={cn(
                    "focus-visible:ring-ring relative flex min-h-21 flex-col items-center justify-center gap-2 rounded-2xl px-2 py-3 text-[13px] font-medium transition-all outline-none focus-visible:ring-2 disabled:opacity-50",
                    selected
                      ? "bg-accent text-foreground ring-primary shadow-sm ring-2"
                      : "bg-surface-raised text-muted-foreground hover:text-foreground hover:-translate-y-0.5",
                  )}
                >
                  <CategoryIcon name={c.name} size="sm" />
                  <span className="max-w-full truncate">{c.name}</span>
                  {selected && (
                    <span className="bg-primary text-primary-foreground animate-pop-in absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full">
                      <Check size={11} weight="bold" aria-hidden />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 4 · When (today by default) */}
        <div className="space-y-2">
          <Label htmlFor="exp-date" className="text-sm font-semibold">
            When
          </Label>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Today", value: today },
              { label: "Yesterday", value: yesterday },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                aria-pressed={date === opt.value}
                onClick={() => {
                  setDate(opt.value);
                  setDateError(undefined);
                }}
                disabled={saving}
                className={cn(
                  "focus-visible:ring-ring h-11 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none",
                  date === opt.value ? "bg-foreground text-background" : "bg-surface-raised text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            ))}
            <div className={cn("min-w-37.5 flex-1", !dateIsPreset && "[&_button]:ring-primary [&_button]:ring-2")}>
              <DatePicker
                id="exp-date"
                value={date}
                aria-invalid={!!dateError}
                presets={false}
                onChange={(value) => {
                  setDate(value);
                  setDateError(validateDate(value));
                }}
                disabled={saving}
              />
            </div>
          </div>
          {dateError && <p className="text-destructive text-xs">{dateError}</p>}
        </div>

        {/* 5 · More details (optional) */}
        <div className="bg-surface-raised rounded-2xl">
          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls="exp-details"
            onClick={() => setDetailsOpen((o) => !o)}
            className="focus-visible:ring-ring flex min-h-12 w-full items-center justify-between rounded-2xl px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
          >
            <span>
              More details <span className="text-muted-foreground font-normal">· note, place</span>
            </span>
            <CaretDown size={16} weight="bold" className={cn("transition-transform", detailsOpen && "rotate-180")} aria-hidden />
          </button>
          {detailsOpen && (
            <div id="exp-details" className="space-y-4 px-4 pb-4">
              <div className="space-y-2">
                <Label htmlFor="exp-desc">What was it for?</Label>
                <Input
                  id="exp-desc"
                  placeholder="e.g. Weekly grocery run"
                  maxLength={500}
                  value={description}
                  aria-invalid={!!descError}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setDescError(undefined);
                  }}
                  onBlur={() => setDescError(validateDescription(description || undefined))}
                  disabled={saving}
                />
                {descError && <p className="text-destructive text-xs">{descError}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="exp-tag">Where?</Label>
                <Select value={tagId} onValueChange={setTagId} disabled={saving}>
                  <SelectTrigger id="exp-tag" className="w-full">
                    <SelectValue placeholder="Choose a place" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No place</SelectItem>
                    {DEFAULT_TAGS.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={cn("flex gap-2 border-t", isMobile ? "px-5 pt-4" : "px-6 py-4")}>
        {!isMobile && (
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={saving} aria-busy={saving} className="h-12 flex-1 rounded-2xl text-[15px]">
          {saving && <CircleNotch className="size-4 animate-spin" aria-hidden />}
          {saving ? "Saving…" : primaryLabel}
        </Button>
      </div>
    </form>
  );
}

// ─── Dialog / sheet ───────────────────────────────────────────────────────────

export function ExpenseFormDialog({ open, onClose, ...formProps }: ExpenseFormDialogProps) {
  const isMobile = useIsMobile();
  const isEdit = formProps.mode === "edit";
  const title = isEdit ? "Edit transaction" : "Add transaction";
  const description = isEdit ? "Change anything, then save." : "Amount and category are all you need.";
  const form = (
    <ExpenseForm
      key={isEdit ? formProps.initialValues?.id : "new"}
      isMobile={isMobile}
      onClose={onClose}
      {...formProps}
    />
  );
  const onOpenChange = (v: boolean) => {
    if (!v) onClose();
  };

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="flex max-h-[94dvh] flex-col gap-0 pt-3">
          <span aria-hidden className="bg-border mx-auto mb-2 h-1.5 w-10 shrink-0 rounded-full" />
          <div className="px-5 pt-1 pb-4">
            <SheetTitle className="text-lg font-semibold tracking-tight">{title}</SheetTitle>
            <SheetDescription className="text-muted-foreground text-sm">{description}</SheetDescription>
          </div>
          {form}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100svh-2rem)] flex-col gap-0 p-0 sm:max-w-120">
        <div className="px-6 pt-6 pb-5">
          <DialogTitle className="text-xl font-semibold tracking-tight">{title}</DialogTitle>
          <DialogDescription className="mt-1">{description}</DialogDescription>
        </div>
        {form}
      </DialogContent>
    </Dialog>
  );
}
