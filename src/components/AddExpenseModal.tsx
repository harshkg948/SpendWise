import { type FormEvent, useEffect, useRef, useState } from "react";
import { Loader2, SlidersHorizontal, X } from "lucide-react";
import {
  CATEGORY_LIST,
  NECESSITY_LEVELS,
  type AiClassificationMeta,
  type Category,
  type Transaction,
} from "../types/expense";
import { getTodayISO } from "../utils/format";

interface AddExpenseModalProps {
  isOpen: boolean;
  monthlyBudget: number;
  onClose: () => void;
  onAddTransaction: (tx: Transaction) => void;
}

interface ClassifyResponse {
  category: Category;
  categoryConfidence: number;
  isEssential: boolean;
  essentialProbability: number;
  necessityScore: number;
  necessityLevel: number;
  necessityLabel: string;
  necessityTopDescription: string;
  error?: string;
}

export function AddExpenseModal({
  isOpen,
  monthlyBudget,
  onClose,
  onAddTransaction,
}: AddExpenseModalProps) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(getTodayISO());
  const [category, setCategory] = useState<Category>("Food");
  const [categoryTouchedManually, setCategoryTouchedManually] = useState(false);

  const [classifying, setClassifying] = useState(false);
  const [classifyError, setClassifyError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<ClassifyResponse | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const lastClassifiedNoteRef = useRef<string>("");
  const authBlockedRef = useRef<boolean>(false);
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setAmount("");
      setNote("");
      setDate(getTodayISO());
      setCategory("Food");
      setCategoryTouchedManually(false);
      setSuggestion(null);
      setClassifyError(null);
      setFormError(null);
      lastClassifiedNoteRef.current = "";
      authBlockedRef.current = false;
    }
  }, [isOpen]);

  async function runSmartSort(noteText: string, amountText: string, force = false) {
    const trimmed = noteText.trim();
    if (trimmed.length < 3) {
      if (force) {
        setClassifyError("Enter a short note first (at least 3 characters).");
      }
      return;
    }

    if (force) {
      authBlockedRef.current = false;
    } else if (authBlockedRef.current) {
      return;
    }

    const cacheKey = `${trimmed}|${amountText}`;
    if (!force && lastClassifiedNoteRef.current === cacheKey) return;
    lastClassifiedNoteRef.current = cacheKey;

    setClassifying(true);
    setClassifyError(null);

    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: trimmed,
          amount: Number(amountText) || 0,
          monthlyBudget,
        }),
      });
      const data = (await res.json()) as ClassifyResponse;
      if (!res.ok) {
        if (res.status === 401 || res.status === 403 || res.status === 503) {
          authBlockedRef.current = true;
        }
        throw new Error(data.error || "Unable to auto-sort this expense right now.");
      }
      setSuggestion(data);
      if (
        (force || !categoryTouchedManually) &&
        CATEGORY_LIST.includes(data.category)
      ) {
        setCategory(data.category);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Smart sorting failed. Pick a category manually.";
      setClassifyError(msg);
      setSuggestion(null);
    } finally {
      setClassifying(false);
    }
  }

  // Auto-categorize gently while typing a note inside the Add Expense form
  useEffect(() => {
    if (!isOpen || authBlockedRef.current) return;
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    if (note.trim().length < 4) {
      setSuggestion(null);
      setClassifyError(null);
      return;
    }
    debounceTimerRef.current = window.setTimeout(() => {
      void runSmartSort(note, amount, false);
    }, 650);

    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [note, amount, isOpen]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("Please enter an amount greater than ₹0.");
      return;
    }
    if (!note.trim()) {
      setFormError("Please enter a short note describing the expense.");
      return;
    }
    if (!date) {
      setFormError("Please choose a valid date.");
      return;
    }

    const aiMeta: AiClassificationMeta | undefined = suggestion
      ? {
          categoryConfidence: suggestion.categoryConfidence,
          isEssential: suggestion.isEssential,
          essentialProbability: suggestion.essentialProbability,
          necessityScore: suggestion.necessityScore,
          necessityLevel: suggestion.necessityLevel,
          necessityLabel: suggestion.necessityLabel,
        }
      : undefined;

    onAddTransaction({
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount: Math.round(numericAmount),
      category,
      date,
      note: note.trim(),
      aiMeta,
    });
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-expense-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B23]/35 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-panel-in w-full max-w-lg rounded-2xl border border-[#DCE8E1] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#EDF4F1] px-6 py-4">
          <div>
            <h2 id="add-expense-title" className="text-base font-semibold text-[#172B23]">
              Add Expense
            </h2>
            <p className="mt-0.5 text-xs text-[#6E847A]">
              Category and necessity auto-score as you describe the spend
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#52685F] cursor-pointer hover:bg-[#E6F2EC] hover:text-[#1B5E43]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Amount & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="expense-amount"
                className="block text-xs font-medium text-[#52685F]"
              >
                Amount (₹ INR)
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-[#6E847A]">
                  ₹
                </span>
                <input
                  id="expense-amount"
                  type="number"
                  min={1}
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="250"
                  className="w-full rounded-lg border border-[#DCE8E1] bg-[#F7FAF8] py-2.5 pl-7 pr-3 font-mono text-sm font-medium text-[#172B23] tabular-nums focus:border-[#1B5E43] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="expense-date"
                className="block text-xs font-medium text-[#52685F]"
              >
                Date
              </label>
              <input
                id="expense-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DCE8E1] bg-[#F7FAF8] px-3 py-2.5 font-mono text-sm text-[#172B23] tabular-nums focus:border-[#1B5E43] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Note with Smart Sort */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="expense-note"
                className="block text-xs font-medium text-[#52685F]"
              >
                Note
              </label>
              <button
                type="button"
                onClick={() => void runSmartSort(note, amount, true)}
                disabled={classifying}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1B5E43] cursor-pointer hover:underline disabled:opacity-50"
              >
                {classifying ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <SlidersHorizontal className="h-3 w-3" />
                )}
                <span>{classifying ? "Scoring..." : "Smart Sort"}</span>
              </button>
            </div>
            <input
              id="expense-note"
              type="text"
              required
              maxLength={120}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setFormError(null);
              }}
              placeholder="e.g., Metro recharge, masala chai, DSA notebook"
              className="mt-1.5 w-full rounded-lg border border-[#DCE8E1] bg-[#F7FAF8] px-3 py-2.5 text-sm text-[#172B23] placeholder:text-[#6E847A] focus:border-[#1B5E43] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Live Smart Sort Feedback */}
          {(classifying || suggestion || classifyError) && (
            <div className="rounded-lg bg-[#E6F2EC]/60 px-4 py-3 text-xs">
              {classifying && (
                <p className="flex items-center gap-2 text-[#376051]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Checking best category and necessity score...</span>
                </p>
              )}

              {!classifying && classifyError && (
                <p className="text-[#8E3527]">{classifyError}</p>
              )}

              {!classifying && suggestion && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[#172B23]">
                    <span>
                      Suggested:{" "}
                      <strong className="font-semibold text-[#1B5E43]">
                        {suggestion.category}
                      </strong>
                      <span className="mx-1.5 text-[#8AB0A0]">·</span>
                      <span className="font-mono text-[#52685F] tabular-nums">
                        {Math.round(suggestion.categoryConfidence * 100)}% match
                      </span>
                    </span>
                    <span className="font-medium text-[#376051]">
                      {suggestion.isEssential ? "Essential need" : "Discretionary"}
                      <span className="ml-1 font-mono text-[#6E847A] tabular-nums">
                        ({Math.round(suggestion.essentialProbability * 100)}%)
                      </span>
                    </span>
                  </div>

                  {/* 4-Step Necessity Rubric Bar */}
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] text-[#52685F]">
                      <span>Necessity rating</span>
                      <span className="font-medium text-[#1B5E43]">
                        {suggestion.necessityLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {NECESSITY_LEVELS.map((step) => {
                        const active = step.level <= suggestion.necessityLevel;
                        return (
                          <div key={step.level} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full transition-colors ${
                                active ? "bg-[#1B5E43]" : "bg-[#C6D9CF]"
                              }`}
                            />
                            <span className="block truncate text-[10px] text-[#6E847A]">
                              {step.short}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-medium text-[#52685F]">
              Category
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {CATEGORY_LIST.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setCategoryTouchedManually(true);
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      selected
                        ? "border-[#1B5E43] bg-[#1B5E43] text-white"
                        : "border-[#DCE8E1] bg-white text-[#52685F] hover:bg-[#E6F2EC] hover:text-[#1B5E43]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#B84A39]">{formError}</p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#EDF4F1] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#DCE8E1] px-4 py-2 text-sm font-medium text-[#52685F] cursor-pointer hover:bg-[#F7FAF8] hover:text-[#172B23]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1B5E43] px-5 py-2 text-sm font-medium text-white cursor-pointer transition-colors hover:bg-[#144732]"
            >
              Save Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
