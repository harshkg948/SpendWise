import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Download,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { STARTER_BADGE_SVGS } from "../data/botanicalBadges";
import {
  CATEGORY_LIST,
  type Category,
  type CategoryBadge,
  type Transaction,
} from "../types/expense";
import {
  exportTransactionsToCsv,
  formatINR,
  formatShortDate,
  sanitizeSvg,
} from "../utils/format";

interface TransactionsTableProps {
  transactions: Transaction[];
  customBadges: Partial<Record<Category, CategoryBadge>>;
  onDeleteTransaction: (id: string) => void;
  onResetDemoData: () => void;
  onOpenAddModal: () => void;
  onExportedCsv: (count: number) => void;
  fullPage?: boolean;
}

type SortKey = "date" | "amount";

export function TransactionsTable({
  transactions,
  customBadges,
  onDeleteTransaction,
  onResetDemoData,
  onOpenAddModal,
  onExportedCsv,
  fullPage = false,
}: TransactionsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">("All");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (selectedCategory !== "All" && tx.category !== selectedCategory) {
          return false;
        }
        if (q) {
          return (
            tx.note.toLowerCase().includes(q) ||
            tx.category.toLowerCase().includes(q) ||
            String(tx.amount).includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const dir = sortDir === "asc" ? 1 : -1;
        if (sortKey === "amount") return (a.amount - b.amount) * dir;
        return a.date.localeCompare(b.date) * dir;
      });
  }, [transactions, selectedCategory, searchQuery, sortKey, sortDir]);

  const filteredTotal = useMemo(
    () => filteredTransactions.reduce((sum, tx) => sum + tx.amount, 0),
    [filteredTransactions]
  );

  function toggleSort(nextKey: SortKey) {
    if (sortKey === nextKey) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(nextKey);
      setSortDir("desc");
    }
  }

  function handleExportCsv() {
    const listToExport =
      filteredTransactions.length > 0 ? filteredTransactions : transactions;
    const count = exportTransactionsToCsv(listToExport);
    onExportedCsv(count);
  }

  const hasFilters = searchQuery.trim().length > 0 || selectedCategory !== "All";

  return (
    <section
      id="ledger-section"
      aria-label="Recent transactions"
      className="surface-card overflow-hidden"
    >
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#EAF2EE] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#13251E]">
              {fullPage ? "All Transactions" : "Recent Transactions"}
            </h2>
            <p className="mt-0.5 text-xs text-[#6B8278] tabular-nums">
              {filteredTransactions.length} of {transactions.length} entries
              <span aria-hidden="true" className="mx-1.5 text-[#C2D7CC]">
                ·
              </span>
              <span className="font-mono font-medium text-[#4C6359]">
                {formatINR(filteredTotal)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={transactions.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE8E1] bg-white px-3.5 py-2 text-xs font-medium text-[#1B5E43] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:border-[#C2D7CC] hover:bg-[#E6F2EC] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE8E1] bg-white px-3 py-2 text-xs font-medium text-[#4C6359] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#F5F9F6] hover:text-[#13251E]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search Input */}
          <div className="relative w-full md:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8278]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes or categories..."
              aria-label="Search transactions"
              className="w-full rounded-lg border border-[#DCE8E1] bg-[#F5F9F6] py-2 pl-9 pr-3 text-sm text-[#13251E] placeholder:text-[#6B8278] transition-colors focus:border-[#1B5E43] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 soft-scroll">
            {(["All", ...CATEGORY_LIST] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? "bg-[#1B5E43] text-white shadow-[0_4px_10px_-6px_rgba(27,94,67,0.7)]"
                      : "bg-[#F5F9F6] text-[#4C6359] hover:bg-[#E6F2EC] hover:text-[#1B5E43]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table Content */}
      {filteredTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <p className="text-sm font-semibold text-[#13251E]">
            {transactions.length === 0
              ? "No transactions recorded yet"
              : "No matching transactions found"}
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#6B8278]">
            {transactions.length === 0
              ? "Start tracking your monthly student budget by logging your first expense."
              : "Try clearing your search or choosing another category filter."}
          </p>
          <div className="mt-4 flex items-center gap-2">
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="rounded-lg border border-[#DCE8E1] px-4 py-2 text-xs font-medium text-[#1B5E43] cursor-pointer hover:bg-[#E6F2EC]"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAddModal}
                className="rounded-lg bg-[#1B5E43] px-4 py-2 text-xs font-medium text-white cursor-pointer hover:bg-[#144732]"
              >
                Add First Expense
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAF2EE] bg-[#F7FAF8]/90 text-xs font-medium text-[#4C6359]">
                <th className="px-6 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort("date")}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-[#13251E]"
                  >
                    <span>Date</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Expense Note</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Necessity</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("amount")}
                    className="inline-flex items-center justify-end gap-1 cursor-pointer hover:text-[#13251E]"
                  >
                    <span>Amount</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF5F1]">
              {filteredTransactions.map((tx) => {
                const badgeSvg =
                  customBadges[tx.category]?.svg ?? STARTER_BADGE_SVGS[tx.category];
                const necessityLvl = tx.aiMeta?.necessityLevel ?? -1;
                return (
                  <tr
                    key={tx.id}
                    className="group transition-colors hover:bg-[#F5F9F6]/90"
                  >
                    <td className="whitespace-nowrap px-6 py-3.5 font-mono text-xs text-[#4C6359] tabular-nums">
                      {formatShortDate(tx.date)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#13251E]">
                      {tx.note}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[#4C6359]">
                      <div className="inline-flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="inline-block h-7 w-7 shrink-0 transition-transform duration-150 group-hover:scale-105 [&>svg]:h-full [&>svg]:w-full"
                          dangerouslySetInnerHTML={{
                            __html: sanitizeSvg(badgeSvg),
                          }}
                        />
                        <span className="font-medium text-[#13251E]">
                          {tx.category}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#6B8278]">
                      {tx.aiMeta ? (
                        <div className="flex items-center gap-2.5">
                          <div
                            aria-hidden="true"
                            className="flex items-center gap-1"
                          >
                            {[0, 1, 2, 3].map((step) => (
                              <span
                                key={step}
                                className={`h-1.5 w-2.5 rounded-full ${
                                  step <= necessityLvl
                                    ? "bg-[#1B5E43]"
                                    : "bg-[#DCE8E1]"
                                }`}
                              />
                            ))}
                          </div>
                          <span>{tx.aiMeta.necessityLabel}</span>
                        </div>
                      ) : (
                        <span>Manual entry</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-[13.5px] font-semibold text-[#13251E] tabular-nums">
                      {formatINR(tx.amount)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        aria-label={`Delete ${tx.note}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6B8278] cursor-pointer transition-colors hover:bg-[#FDF1EF] hover:text-[#B84A39]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
