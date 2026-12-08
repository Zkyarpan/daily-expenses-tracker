"use client";

import { useMemo, useState } from "react";
import { DotsThreeVertical, MagnifyingGlass, PencilSimple, Trash, X } from "@phosphor-icons/react";

import { EmptyState } from "@/components/shared/EmptyState";
import { Money } from "@/components/shared/Money";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CategoryIcon } from "@/components/visual/CategoryIcon";
import type { ExpenseWithDetails } from "@/entities/Expense";
import { cn } from "@/lib/utils";

import { TransactionRow, transactionTitle } from "./TransactionRow";

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

function dayHeading(date: Date, today: Date) {
  const diff = Math.round((new Date(today.toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", weekday: "long" });
}

/** Case-insensitive match on description, place, category, member and amount. */
export function matchesSearch(e: ExpenseWithDetails, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [transactionTitle(e), e.tagName, e.categoryName, e.memberName, e.amount.toFixed(2)]
    .filter(Boolean)
    .some((v) => String(v).toLowerCase().includes(q));
}

interface TransactionsTimelineProps {
  expenses: ExpenseWithDetails[];
  monthLabel: string;
  onAdd: () => void;
  onDelete: (e: ExpenseWithDetails) => void;
  onEdit: (e: ExpenseWithDetails) => void;
}

/**
 * The month as a timeline: search, category filter chips, then transactions
 * grouped under day headings with a per-day total. Edit and delete are
 * visible on touch screens and revealed on hover/focus with a mouse.
 */
export function TransactionsTimeline({ expenses, monthLabel, onAdd, onDelete, onEdit }: TransactionsTimelineProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const today = useMemo(() => new Date(), []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of expenses) {
      const name = e.categoryName || "Uncategorized";
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  }, [expenses]);

  const filtered = useMemo(
    () =>
      expenses
        .filter((e) => matchesSearch(e, query) && (!category || (e.categoryName || "Uncategorized") === category))
        .sort((a, b) => b.date.getTime() - a.date.getTime() || b.createdAt.getTime() - a.createdAt.getTime()),
    [expenses, query, category],
  );

  const groups = useMemo(() => {
    const out: { date: Date; key: string; rows: ExpenseWithDetails[]; total: number }[] = [];
    for (const e of filtered) {
      const key = dayKey(e.date);
      const last = out.at(-1);
      if (last?.key === key) {
        last.rows.push(e);
        last.total += e.amount;
      } else out.push({ date: e.date, key, rows: [e], total: e.amount });
    }
    return out;
  }, [filtered]);

  if (expenses.length === 0) {
    return (
      <EmptyState
        headingLevel="h2"
        illustration="receipt"
        title={`Nothing recorded in ${monthLabel}`}
        description="Add what you spend as you go — it takes a few seconds — or import a bank statement."
        actions={<Button onClick={onAdd}>Add an expense</Button>}
      />
    );
  }

  const filtering = query.trim() !== "" || category !== null;
  const filteredTotal = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-4">
      {/* Search + filters */}
      <div className="space-y-3">
        <div className="relative">
          <MagnifyingGlass size={18} className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 -translate-y-1/2" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${monthLabel} — shop, note, category or amount`}
            aria-label="Search transactions"
            className="bg-card placeholder:text-muted-foreground focus-visible:ring-primary/15 focus-visible:border-primary h-12 w-full rounded-2xl border pr-11 pl-11 text-[15px] shadow-xs outline-none focus-visible:ring-4"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="text-muted-foreground hover:text-foreground hover:bg-muted absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full"
            >
              <X size={16} weight="bold" aria-hidden />
            </button>
          )}
        </div>
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by category">
          <div className="flex w-max gap-2 pb-1">
            <button
              type="button"
              aria-pressed={category === null}
              onClick={() => setCategory(null)}
              className={cn(
                "h-10 rounded-full px-4 text-sm font-semibold transition-colors",
                category === null ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground shadow-sm",
              )}
            >
              All
            </button>
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(category === name ? null : name)}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-full pr-4 pl-1.5 text-sm font-semibold transition-colors",
                  category === name ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground shadow-sm",
                )}
              >
                <CategoryIcon name={name} size="xs" className="rounded-full" />
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtering && (
        <p className="text-muted-foreground text-sm" role="status">
          {filtered.length} {filtered.length === 1 ? "match" : "matches"} · <Money amount={filteredTotal} className="text-foreground font-semibold" />
        </p>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          illustration="search"
          title="No matching transactions"
          description="Try a different word, or clear the filters."
          actions={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory(null);
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <section key={g.key} aria-label={dayHeading(g.date, today)} className="bg-card rounded-3xl px-4 py-2 shadow-md sm:px-6 sm:py-3">
              <header className="flex items-center justify-between border-b py-2.5">
                <h3 className="text-sm font-semibold">{dayHeading(g.date, today)}</h3>
                <span className="text-muted-foreground text-xs">
                  {g.rows.length} · <Money amount={g.total} className="text-foreground font-semibold" />
                </span>
              </header>
              <ul className="divide-border/70 divide-y">
                {g.rows.map((e) => (
                  <li key={e.id} className="group">
                    <TransactionRow
                      expense={e}
                      actions={
                        <>
                        {/* Phones: one menu button keeps room for the name. */}
                        <DropdownMenu modal={false}>
                          <DropdownMenuTrigger
                            aria-label={`Actions for ${transactionTitle(e)}`}
                            className="text-muted-foreground hover:bg-muted -mr-2 flex size-10 shrink-0 items-center justify-center rounded-full sm:hidden"
                          >
                            <DotsThreeVertical size={20} weight="bold" aria-hidden />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onSelect={() => onEdit(e)} className="h-11 rounded-xl">
                              <PencilSimple aria-hidden /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem variant="destructive" onSelect={() => onDelete(e)} className="h-11 rounded-xl">
                              <Trash aria-hidden /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                        <div className="hidden shrink-0 items-center gap-0.5 transition-opacity sm:flex pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => onEdit(e)}
                            aria-label={`Edit ${transactionTitle(e)}`}
                            className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring flex size-10 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
                          >
                            <PencilSimple size={17} aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(e)}
                            aria-label={`Delete ${transactionTitle(e)}`}
                            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:ring-ring flex size-10 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
                          >
                            <Trash size={17} aria-hidden />
                          </button>
                        </div>
                        </>
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
