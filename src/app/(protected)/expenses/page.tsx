"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DownloadSimple, ListBullets, Table } from "@phosphor-icons/react";
import { Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { BulkUpdate } from "@/components/expenses/BulkUpdate";
import { expensesData } from "@/components/expenses/data/expenseData";
import { DeleteExpenseDialog } from "@/components/expenses/DeleteExpenseDialog";
import { ExpenseFormDialog } from "@/components/expenses/ExpenseFormDialog";
import ExpenseHeader from "@/components/expenses/ExpenseHeader";
import { ExpenseMobileRow } from "@/components/expenses/ExpenseMobileRow";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { TransactionsTimeline } from "@/components/transactions/TransactionsTimeline";
import { ExpensesPageSkeleton } from "@/components/shared/PageSkeletons";
import { Button } from "@/components/ui/button";
import { CreateExpenseInput, ExpenseWithDetails } from "@/entities/Expense";
import { useExpenseMutations } from "@/hooks/expenses/useExpenseMutations";
import { useExpenses } from "@/hooks/expenses/useExpenses";
import { useIsMobile } from "@/hooks/use-mobile";
import { useArrowKeyNavigation } from "@/hooks/useArrowKeyNavigation";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_MEMBERS,
  DEFAULT_TAGS,
} from "@/lib/config";
import { parseLocalDate } from "@/lib/dateUtils";
import { downloadCsv } from "@/lib/downloadCsv";
import { getIsDemoMode } from "@/lib/supabase";
import { getErrorMessage, stripExpenseDetails } from "@/lib/utils";

import { createColumns } from "./columns";
import { DataTable } from "./data-table";

/** Stable fallback, so "no data yet" isn't a new array on every render. */
const NO_EXPENSES: ExpenseWithDetails[] = [];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const csvCell = (value: string | number | null | undefined) => {
  const text = value === null || value === undefined ? "" : String(value);
  // Quote, escape quotes, and neutralise spreadsheet formulas (=, +, -, @).
  const safe = /^[=+\-@]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** The month's transactions as CSV (date, description, category, place, paid by, amount). */
const toCsv = (rows: ExpenseWithDetails[]) =>
  [
    ["Date", "Description", "Category", "Place", "Paid by", "Amount"].map(csvCell).join(","),
    ...[...rows]
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .map((e) =>
        [
          `${e.date.getFullYear()}-${String(e.date.getMonth() + 1).padStart(2, "0")}-${String(e.date.getDate()).padStart(2, "0")}`,
          e.description ?? "",
          e.categoryName ?? "Uncategorized",
          e.tagName ?? "",
          e.memberName ?? "",
          e.amount.toFixed(2),
        ]
          .map(csvCell)
          .join(","),
      ),
  ].join("\n");

/** Demo mode opens on the latest month with sample data; signed-in users on this month. */
const startingMonth = () => {
  if (!getIsDemoMode() || expensesData.length === 0) {
    const now = new Date();
    return { month: now.getMonth(), year: now.getFullYear() };
  }
  const latest = expensesData.reduce((max, e) => {
    const d = parseLocalDate(e.date);
    return d > max ? d : max;
  }, new Date(0));
  return { month: latest.getMonth(), year: latest.getFullYear() };
};

const ExpensesPage = () => {
  const [start] = useState(startingMonth);
  const [currentMonth, setCurrentMonth] = useState(start.month);
  const [currentYear, setCurrentYear] = useState(start.year);

  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  // Timeline (default, and always on phones) or the editable spreadsheet table.
  const [view, setView] = useState<"timeline" | "table">("timeline");
  const isMobile = useIsMobile();
  const showTable = view === "table" && !isMobile;

  // ── Server data ────────────────────────────────────────────────────────────
  const { data: fetchedData = NO_EXPENSES, isLoading, error: fetchError } = useExpenses(
    currentYear,
    currentMonth,
  );

  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const { data: prevData = [] } = useExpenses(prevYear, prevMonth);

  // ── Local editing state (spreadsheet mode) ─────────────────────────────────
  const [localExpenses, setLocalExpenses] = useState<ExpenseWithDetails[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [goToLastPage, setGoToLastPage] = useState(false);

  // Reload the editable copy when the month changes or rows are added/removed
  // on the server (row count, month, year), and — when there are no unsaved
  // spreadsheet edits — whenever the server data changes, so an edit made in
  // the dialog (the main way to edit on phones) shows straight away.
  const syncKey = `${fetchedData.length}|${currentMonth}|${currentYear}`;
  const [syncedKey, setSyncedKey] = useState<string | null>(null);
  const [syncedData, setSyncedData] = useState<ExpenseWithDetails[] | null>(null);
  if (syncedKey !== syncKey || (syncedData !== fetchedData && !hasUnsavedChanges)) {
    setSyncedKey(syncKey);
    setSyncedData(fetchedData);
    setLocalExpenses(fetchedData);
    setHasUnsavedChanges(false);
    setGoToLastPage(false);
  }

  // ── Dialog state ───────────────────────────────────────────────────────────
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ExpenseWithDetails | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<ExpenseWithDetails | null>(null);

  // ── Mutations ──────────────────────────────────────────────────────────────
  const {
    createFromInput,
    updateFromInput,
    saveAllAsync,
    bulkDeleteAsync,
    delete: deleteExpenseMutation,
    isSaving,
    isDeleting,
  } = useExpenseMutations(currentYear, currentMonth);

  // ── Unsaved-changes guard ──────────────────────────────────────────────────
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // ── Month/year navigation ──────────────────────────────────────────────────
  const handleMonthYearChange = (month: number, year: number) => {
    if (hasUnsavedChanges) {
      if (!confirm("You have unsaved changes. Discard and switch months?")) return;
    }
    setCurrentMonth(month);
    setCurrentYear(year);
  };

  // ── Spreadsheet inline update ──────────────────────────────────────────────
  const handleUpdate = (
    id: string,
    field: keyof ExpenseWithDetails,
    value: ExpenseWithDetails[keyof ExpenseWithDetails],
  ) => {
    setLocalExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    );
    setHasUnsavedChanges(true);
  };

  // ── Bulk field update ──────────────────────────────────────────────────────
  const handleBulkUpdate = (
    field: keyof ExpenseWithDetails,
    value: ExpenseWithDetails[keyof ExpenseWithDetails],
  ) => {
    const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id]);
    if (selectedIds.length === 0) return;
    setLocalExpenses((prev) =>
      prev.map((e) => (selectedIds.includes(e.id) ? { ...e, [field]: value } : e)),
    );
    setHasUnsavedChanges(true);
    toast.success("Bulk update applied", {
      description: `Updated ${selectedIds.length} ${selectedIds.length === 1 ? "expense" : "expenses"}`,
    });
  };

  // ── Save all (spreadsheet) ─────────────────────────────────────────────────
  const handleSaveAll = async () => {
    try {
      const toSave = localExpenses.map(stripExpenseDetails);
      await saveAllAsync(toSave);
      setHasUnsavedChanges(false);
      toast.success("Changes saved", {
        description: `${toSave.length} ${toSave.length === 1 ? "expense" : "expenses"} updated`,
      });
    } catch (err) {
      toast.error("Failed to save changes", {
        action: { label: "Retry", onClick: handleSaveAll },
        description: getErrorMessage(err, "Please try again"),
      });
    }
  };

  // ── Discard local edits ───────────────────────────────────────────────────
  const handleDiscard = () => {
    setLocalExpenses(fetchedData);
    setHasUnsavedChanges(false);
  };

  // ── Dialog: open create ────────────────────────────────────────────────────
  const handleOpenCreate = useCallback(() => {
    setEditTarget(undefined);
    setFormDialogOpen(true);
  }, []);

  // ── Dialog: open edit ──────────────────────────────────────────────────────
  const handleOpenEdit = useCallback((expense: ExpenseWithDetails) => {
    setEditTarget(expense);
    setFormDialogOpen(true);
  }, []);

  // ── Dialog: save (create or edit) ─────────────────────────────────────────
  const handleFormSave = async (input: CreateExpenseInput, id?: string) => {
    if (id) {
      // Edit
      await updateFromInput({ id, input });
    } else {
      // Create
      const tempId = crypto.randomUUID();
      await createFromInput({ input, tempId });
    }
  };

  // ── Dialog: open delete confirmation ──────────────────────────────────────
  const handleOpenDelete = useCallback((expense: ExpenseWithDetails) => {
    setDeleteTarget(expense);
  }, []);

  // ── Dialog: confirm delete ─────────────────────────────────────────────────
  const handleConfirmDelete = async (id: string) => {
    // Remove from local optimistic state immediately
    setLocalExpenses((prev) => prev.filter((e) => e.id !== id));
    await deleteExpenseMutation(id);
  };

  // ── Bulk delete ────────────────────────────────────────────────────────────
  const selectedIds = useMemo(
    () => Object.keys(rowSelection).filter((id) => rowSelection[id]),
    [rowSelection],
  );

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      toast.error("No expenses selected");
      return;
    }
    if (!confirm(`Delete ${selectedIds.length} ${selectedIds.length === 1 ? "expense" : "expenses"}?`)) return;

    setLocalExpenses((prev) => prev.filter((e) => !selectedIds.includes(e.id)));
    try {
      await bulkDeleteAsync(selectedIds);
      toast.success("Expenses deleted", {
        description: `${selectedIds.length} removed`,
      });
      setRowSelection({});
      setHasUnsavedChanges(false);
    } catch (err) {
      toast.error("Failed to delete expenses", {
        description: getErrorMessage(err, "Please try again"),
      });
    }
  };

  // Arrow-key shortcut still adds via dialog
  useArrowKeyNavigation(handleOpenCreate);

  // ── Totals ─────────────────────────────────────────────────────────────────
  const total = useMemo(
    () => localExpenses.reduce((sum, e) => sum + e.amount, 0),
    [localExpenses],
  );
  const prevTotal = prevData.reduce((s, e) => s + e.amount, 0);
  const deltaPercent = prevTotal === 0 ? null : ((total - prevTotal) / prevTotal) * 100;

  // ── Columns ────────────────────────────────────────────────────────────────
  const columns = useMemo(
    () =>
      createColumns({
        categories: DEFAULT_CATEGORIES,
        members: DEFAULT_MEMBERS,
        onDelete: handleOpenDelete,
        onEdit: handleOpenEdit,
        onUpdate: handleUpdate,
        tags: DEFAULT_TAGS,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (isLoading) {
    return <ExpensesPageSkeleton />;
  }

  const monthLabel = `${MONTH_NAMES[currentMonth]} ${currentYear}`;
  const handleExport = () => {
    downloadCsv(`transactions_${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`, toCsv(localExpenses));
    toast.success("Export ready", { description: `${localExpenses.length} transactions from ${monthLabel}` });
  };

  const pageHeader = (
    <PageHeader
      title="Transactions"
      description="Everything you spend, one month at a time. Search, filter, edit or import a statement."
      actions={
        <>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExport} disabled={localExpenses.length === 0}>
            <DownloadSimple size={14} weight="bold" aria-hidden />
            Export CSV
          </Button>
          <Button size="sm" className="gap-1.5" onClick={handleOpenCreate}>
            <Plus className="size-3.5" />
            Add
          </Button>
        </>
      }
    />
  );

  // ── Fetch error state ──────────────────────────────────────────────────────
  if (fetchError) {
    return (
      <div className="space-y-6">
        {pageHeader}
        <ErrorState
          title="Expenses could not be loaded"
          message={fetchError instanceof Error ? fetchError.message : "Unknown error"}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {pageHeader}

      <ExpenseHeader
        currentMonth={currentMonth}
        currentYear={currentYear}
        data={localExpenses}
        deltaPercent={deltaPercent}
        onMonthYearChange={handleMonthYearChange}
        total={total}
      />

      {/* View switch (tablets and desktops): timeline or editable table */}
      <div className="hidden items-center justify-between gap-4 md:flex">
        <h2 className="text-lg font-semibold">{showTable ? "Edit as a table" : "Timeline"}</h2>
        <SegmentedControl
          ariaLabel="View"
          className="w-64"
          value={view}
          onChange={setView}
          options={[
            { icon: <ListBullets size={15} weight="bold" aria-hidden />, label: "Timeline", value: "timeline" },
            { icon: <Table size={15} weight="bold" aria-hidden />, label: "Table", value: "table" },
          ]}
        />
      </div>

      {!showTable && (
        <TransactionsTimeline
          expenses={localExpenses}
          monthLabel={monthLabel}
          onAdd={handleOpenCreate}
          onDelete={handleOpenDelete}
          onEdit={handleOpenEdit}
        />
      )}

      {/* Selection bar: bulk edit + delete for the ticked rows */}
      {showTable && selectedIds.length > 0 && (
        <BulkUpdate onApplyBulkUpdate={handleBulkUpdate} selectedCount={selectedIds.length}>
          <Button
            disabled={isDeleting}
            className="gap-1.5"
            onClick={handleBulkDelete}
            size="sm"
            variant="ghost"
          >
            {isDeleting ? (
              <><Loader2 className="size-3.5 animate-spin" />Deleting…</>
            ) : (
              <><Trash2 className="size-3.5" />Delete {selectedIds.length}</>
            )}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="size-8"
            onClick={() => setRowSelection({})}
            aria-label="Clear selection"
          >
            <X className="size-4" />
          </Button>
        </BulkUpdate>
      )}

      {/* Spreadsheet table: click any cell to change it, then save */}
      {showTable && (
      <DataTable
        columns={columns}
        data={localExpenses}
        goToLastPage={goToLastPage}
        isLoading={isLoading}
        onRowSelectionChange={setRowSelection}
        rowSelection={rowSelection}
        renderMobileRow={(row) => (
          <ExpenseMobileRow
            key={row.id}
            categories={DEFAULT_CATEGORIES}
            expense={row.original}
            members={DEFAULT_MEMBERS}
            onDelete={handleOpenDelete}
            onEdit={handleOpenEdit}
            onSelectedChange={(value) => row.toggleSelected(value)}
            selected={row.getIsSelected()}
          />
        )}
      />
      )}

      {/* Floating save bar — only while there are unsaved edits */}
      {hasUnsavedChanges && (
        <div
          role="status"
          className="bg-popover sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mx-auto flex w-full max-w-xl flex-wrap items-center gap-2 rounded-2xl border py-2.5 pr-2.5 pl-4 shadow-[0_16px_40px_-8px_rgb(0_0_0/0.5)] sm:gap-3 dark:border-white/15"
        >
          <span aria-hidden className="bg-warning size-2 shrink-0 rounded-full" />
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-medium">Unsaved changes</span>
            <span className="text-muted-foreground hidden sm:inline"> · save to keep your edits</span>
          </p>
          <Button size="sm" variant="ghost" onClick={handleDiscard} disabled={isSaving}>
            Discard
          </Button>
          <Button size="sm" className="gap-1.5" onClick={handleSaveAll} disabled={isSaving}>
            {isSaving ? (
              <><Loader2 className="size-3.5 animate-spin" />Saving…</>
            ) : (
              <><Save className="size-3.5" />Save changes</>
            )}
          </Button>
        </div>
      )}

      {/* Create / Edit dialog */}
      <ExpenseFormDialog
        defaultMonth={currentMonth}
        defaultYear={currentYear}
        initialValues={editTarget}
        mode={editTarget ? "edit" : "create"}
        onClose={() => { setFormDialogOpen(false); setEditTarget(undefined); }}
        onSave={handleFormSave}
        open={formDialogOpen}
      />

      {/* Delete confirmation dialog */}
      <DeleteExpenseDialog
        expense={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        open={deleteTarget !== null}
      />
    </div>
  );
};

export default ExpensesPage;
