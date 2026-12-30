import { useState } from "react";
import { Check, Pencil, PiggyBank, Scale, TrendingDown, Wallet, X } from "lucide-react";
import { formatINR } from "../utils/format";

interface SummaryCardsProps {
  monthlyBudget: number;
  totalSpent: number;
  transactionCount: number;
  onUpdateBudget: (nextBudget: number) => void;
}

export function SummaryCards({
  monthlyBudget,
  totalSpent,
  transactionCount,
  onUpdateBudget,
}: SummaryCardsProps) {
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(monthlyBudget));

  const remaining = monthlyBudget - totalSpent;
  const savings = Math.max(0, remaining);
  const isOverBudget = remaining < 0;
  const utilizationPct =
    monthlyBudget > 0 ? Math.min(100, Math.round((totalSpent / monthlyBudget) * 100)) : 0;

  function startEdit() {
    setBudgetDraft(String(monthlyBudget));
    setEditingBudget(true);
  }

  function commitBudget() {
    const parsed = Math.round(Number(budgetDraft));
    if (Number.isFinite(parsed) && parsed >= 500 && parsed <= 10_000_000) {
      onUpdateBudget(parsed);
    }
    setEditingBudget(false);
  }

  return (
    <section
      aria-label="Monthly budget summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* Total Budget */}
      <article className="surface-card surface-card-hover flex flex-col justify-between p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EC] text-[#1B5E43]"
            >
              <Wallet className="h-4.5 w-4.5" strokeWidth={1.9} />
            </span>
            <span className="text-[13px] font-medium text-[#4C6359]">
              Total Budget
            </span>
          </div>
          {!editingBudget && (
            <button
              type="button"
              onClick={startEdit}
              aria-label="Edit monthly budget"
              title="Edit monthly budget"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6B8278] cursor-pointer transition-colors hover:bg-[#E6F2EC] hover:text-[#1B5E43]"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {editingBudget ? (
          <div className="mt-4 flex items-center gap-1.5">
            <span className="text-base font-medium text-[#4C6359]">₹</span>
            <input
              type="number"
              min={500}
              step={100}
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitBudget();
                if (e.key === "Escape") setEditingBudget(false);
              }}
              autoFocus
              className="w-full rounded-md border border-[#1B5E43] bg-[#F7FAF8] px-2 py-1 font-mono text-lg font-semibold text-[#13251E] tabular-nums focus:outline-none"
            />
            <button
              type="button"
              onClick={commitBudget}
              aria-label="Save budget"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1B5E43] text-white cursor-pointer hover:bg-[#144732]"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setEditingBudget(false)}
              aria-label="Cancel budget edit"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#4C6359] cursor-pointer hover:bg-[#E6F2EC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <p className="mt-4 font-mono text-[28px] font-semibold tracking-tight text-[#13251E] tabular-nums">
            {formatINR(monthlyBudget)}
          </p>
        )}

        <p className="mt-2.5 text-xs text-[#6B8278]">
          Click edit icon to adjust limit
        </p>
      </article>

      {/* Total Spent */}
      <article className="surface-card surface-card-hover flex flex-col justify-between p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EC] text-[#1B5E43]"
            >
              <TrendingDown className="h-4.5 w-4.5" strokeWidth={1.9} />
            </span>
            <span className="text-[13px] font-medium text-[#4C6359]">
              Total Spent
            </span>
          </div>
          <span className="font-mono text-xs font-medium text-[#6B8278] tabular-nums">
            {utilizationPct}%
          </span>
        </div>

        <p className="mt-4 font-mono text-[28px] font-semibold tracking-tight text-[#13251E] tabular-nums">
          {formatINR(totalSpent)}
        </p>

        <div className="mt-2.5 space-y-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6F2EC]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverBudget ? "bg-[#B84A39]" : "bg-[#1B5E43]"
              }`}
              style={{ width: `${utilizationPct}%` }}
            />
          </div>
          <p className="text-xs text-[#6B8278] tabular-nums">
            Across {transactionCount} recorded {transactionCount === 1 ? "entry" : "entries"}
          </p>
        </div>
      </article>

      {/* Remaining Balance */}
      <article className="surface-card surface-card-hover flex flex-col justify-between p-5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              isOverBudget
                ? "bg-[#FDF1EF] text-[#B84A39]"
                : "bg-[#E6F2EC] text-[#1B5E43]"
            }`}
          >
            <Scale className="h-4.5 w-4.5" strokeWidth={1.9} />
          </span>
          <span className="text-[13px] font-medium text-[#4C6359]">
            Remaining Balance
          </span>
        </div>

        <p
          className={`mt-4 font-mono text-[28px] font-semibold tracking-tight tabular-nums ${
            isOverBudget ? "text-[#B84A39]" : "text-[#1B5E43]"
          }`}
        >
          {formatINR(remaining)}
        </p>

        <p className="mt-2.5 text-xs text-[#6B8278]">
          {isOverBudget ? "Exceeded monthly plan" : "Still available this month"}
        </p>
      </article>

      {/* Featured Monthly Savings Card (Deep Forest Emerald) */}
      <article className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1B5E43] via-[#17513A] to-[#113D2B] p-5 text-white shadow-[0_12px_28px_-14px_rgba(27,94,67,0.7)] transition-transform duration-200 hover:-translate-y-0.5">
        {/* Delicate botanical line-art accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="pointer-events-none absolute -bottom-5 -right-5 h-32 w-32 text-white/[0.09]"
          fill="none"
        >
          <path
            d="M100 20C55 20 22 46 16 98C62 94 94 64 100 20Z"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M18 96C42 74 68 50 96 24"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M46 70C46 56 54 46 66 42"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative flex flex-col justify-between h-full">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#E6F2EC]"
            >
              <PiggyBank className="h-4.5 w-4.5" strokeWidth={1.9} />
            </span>
            <span className="text-[13px] font-medium text-[#D6EAE0]">
              Monthly Savings
            </span>
          </div>

          <p className="mt-4 font-mono text-[28px] font-semibold tracking-tight text-white tabular-nums">
            {formatINR(savings)}
          </p>

          <p className="mt-2.5 text-xs text-[#C7E1D4] tabular-nums">
            {monthlyBudget > 0 && savings > 0
              ? `${Math.round((savings / monthlyBudget) * 100)}% of allowance retained`
              : isOverBudget
                ? "Trim optional spend to recover"
                : "Full allowance intact"}
          </p>
        </div>
      </article>
    </section>
  );
}
