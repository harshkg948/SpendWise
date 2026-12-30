import { useEffect, useMemo, useState } from "react";
import { AddExpenseModal } from "./components/AddExpenseModal";
import { AiAssistantBubble } from "./components/AiAssistantBubble";
import { AnalyticsCharts } from "./components/AnalyticsCharts";
import { BadgeStudio } from "./components/BadgeStudio";
import { Header, type AppView } from "./components/Header";
import { HeroBanner } from "./components/HeroBanner";
import { SummaryCards } from "./components/SummaryCards";
import { TransactionsTable } from "./components/TransactionsTable";
import { createDemoTransactions, DEFAULT_MONTHLY_BUDGET } from "./data/seedData";
import type { Category, CategoryBadge, Transaction } from "./types/expense";
import { exportTransactionsToCsv } from "./utils/format";

const STORAGE_KEYS = {
  transactions: "spendwise_transactions_v1",
  budget: "spendwise_budget_v1",
  badges: "spendwise_badges_v1",
};

function loadInitialTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) return createDemoTransactions();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as Transaction[];
  } catch {
    // Fall back to demo starter dataset if storage cannot be parsed
  }
  return createDemoTransactions();
}

function loadInitialBudget(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.budget);
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 500) return num;
  } catch {
    // Use default student budget
  }
  return DEFAULT_MONTHLY_BUDGET;
}

function loadInitialBadges(): Partial<Record<Category, CategoryBadge>> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.badges);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed as Partial<Record<Category, CategoryBadge>>;
    }
  } catch {
    // Ignore malformed badge storage
  }
  return {};
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>("overview");
  const [transactions, setTransactions] = useState<Transaction[]>(
    loadInitialTransactions
  );
  const [monthlyBudget, setMonthlyBudget] = useState<number>(loadInitialBudget);
  const [customBadges, setCustomBadges] = useState<
    Partial<Record<Category, CategoryBadge>>
  >(loadInitialBadges);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.transactions,
        JSON.stringify(transactions)
      );
    } catch {
      // Ignore quota errors cleanly
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.budget, String(monthlyBudget));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [monthlyBudget]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.badges, JSON.stringify(customBadges));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [customBadges]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }

  const totalSpent = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );

  function handleAddTransaction(tx: Transaction) {
    setTransactions((prev) => [tx, ...prev]);
    showToast(`Added "${tx.note}" to ${tx.category}.`);
  }

  function handleDeleteTransaction(id: string) {
    setTransactions((prev) => {
      const target = prev.find((t) => t.id === id);
      if (target) {
        showToast(`Deleted "${target.note}".`);
      }
      return prev.filter((t) => t.id !== id);
    });
  }

  function handleResetDemoData() {
    const demo = createDemoTransactions();
    setTransactions(demo);
    setMonthlyBudget(DEFAULT_MONTHLY_BUDGET);
    showToast("Demo transactions and ₹15,000 budget restored.");
  }

  function handleSaveBadge(badge: CategoryBadge) {
    setCustomBadges((prev) => ({
      ...prev,
      [badge.category]: badge,
    }));
    showToast(`Saved custom ${badge.category} badge.`);
  }

  function handleUpdateBudget(nextBudget: number) {
    setMonthlyBudget(nextBudget);
    showToast("Monthly budget updated.");
  }

  function handleHeroExportCsv() {
    if (transactions.length === 0) return;
    const count = exportTransactionsToCsv(transactions);
    showToast(`Exported ${count} transactions to CSV.`);
  }

  const monthHeading = new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen text-[#13251E]">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        {activeView === "overview" && (
          <div className="space-y-6">
            <HeroBanner
              monthlyBudget={monthlyBudget}
              totalSpent={totalSpent}
              transactionCount={transactions.length}
              monthHeading={monthHeading}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              onExportCsv={handleHeroExportCsv}
            />

            <SummaryCards
              monthlyBudget={monthlyBudget}
              totalSpent={totalSpent}
              transactionCount={transactions.length}
              onUpdateBudget={handleUpdateBudget}
            />

            <AnalyticsCharts
              transactions={transactions}
              totalSpent={totalSpent}
            />

            <TransactionsTable
              transactions={transactions}
              customBadges={customBadges}
              onDeleteTransaction={handleDeleteTransaction}
              onResetDemoData={handleResetDemoData}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              onExportedCsv={(count) =>
                showToast(`Exported ${count} transactions to CSV.`)
              }
            />
          </div>
        )}

        {activeView === "transactions" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#13251E]">
                Transaction Ledger
              </h1>
              <p className="mt-1 text-sm text-[#4C6359]">
                Search, filter, sort, or export your complete spending history as CSV.
              </p>
            </div>

            <TransactionsTable
              transactions={transactions}
              customBadges={customBadges}
              onDeleteTransaction={handleDeleteTransaction}
              onResetDemoData={handleResetDemoData}
              onOpenAddModal={() => setIsAddModalOpen(true)}
              onExportedCsv={(count) =>
                showToast(`Exported ${count} transactions to CSV.`)
              }
              fullPage
            />
          </div>
        )}

        {activeView === "badges" && (
          <BadgeStudio
            customBadges={customBadges}
            onSaveBadge={handleSaveBadge}
          />
        )}
      </main>

      <footer className="border-t border-[#DCE8E1]/80 bg-white/40 py-6 text-xs text-[#6B8278]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <p>SpendWise · Personal student budget stored locally on your device</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView("overview")}
              className="cursor-pointer transition-colors hover:text-[#1B5E43]"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveView("transactions")}
              className="cursor-pointer transition-colors hover:text-[#1B5E43]"
            >
              Transactions
            </button>
            <button
              type="button"
              onClick={() => setActiveView("badges")}
              className="cursor-pointer transition-colors hover:text-[#1B5E43]"
            >
              Badges
            </button>
          </div>
        </div>
      </footer>

      <AddExpenseModal
        isOpen={isAddModalOpen}
        monthlyBudget={monthlyBudget}
        onClose={() => setIsAddModalOpen(false)}
        onAddTransaction={handleAddTransaction}
      />

      <AiAssistantBubble
        monthlyBudget={monthlyBudget}
        totalSpent={totalSpent}
        transactions={transactions}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-panel-in fixed bottom-5 left-5 z-50 rounded-xl bg-[#13251E] px-4 py-2.5 text-xs font-medium text-white shadow-[0_12px_28px_-10px_rgba(19,37,30,0.45)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
