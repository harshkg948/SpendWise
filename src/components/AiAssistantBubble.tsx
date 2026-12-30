import { type FormEvent, useEffect, useRef, useState } from "react";
import { Loader2, MessageSquare, RotateCcw, Send, X } from "lucide-react";
import {
  CATEGORY_LIST,
  type Category,
  type ChatMessage,
  type Transaction,
} from "../types/expense";

interface AiAssistantBubbleProps {
  monthlyBudget: number;
  totalSpent: number;
  transactions: Transaction[];
}

const SUGGESTED_PROMPTS = [
  "Mera sabse zyada kharcha kaha hua?",
  "How can I save ₹1,000 this month?",
  "Summarize my spending",
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    role: "assistant",
    text: "Hi! I can analyze your live SpendWise transactions and ₹ budget. Ask me anything in English or Hinglish.",
    timestamp: new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export function AiAssistantBubble({
  monthlyBudget,
  totalSpent,
  transactions,
}: AiAssistantBubbleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([createWelcomeMessage()]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, isOpen]);

  function buildCategoryTotals(): Record<Category, number> {
    const totals = {} as Record<Category, number>;
    for (const c of CATEGORY_LIST) totals[c] = 0;
    for (const tx of transactions) {
      totals[tx.category] = (totals[tx.category] ?? 0) + tx.amount;
    }
    return totals;
  }

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextHistory = [
      ...messages.filter((m) => m.id !== "welcome" && !m.isError),
      userMsg,
    ];
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          context: {
            monthlyBudget,
            totalSpent,
            categoryTotals: buildCategoryTotals(),
            transactions: transactions.map((tx) => ({
              date: tx.date,
              category: tx.category,
              amount: tx.amount,
              note: tx.note,
              necessityLabel: tx.aiMeta?.necessityLabel,
            })),
          },
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Unable to reach SpendWise AI right now.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply!,
          timestamp: new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text:
            err instanceof Error
              ? err.message
              : "Something went wrong while fetching advice.",
          timestamp: new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div
          role="dialog"
          aria-label="SpendWise AI Assistant"
          className="animate-panel-in flex h-[min(540px,calc(100vh-110px))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[#DCE8E1] bg-white shadow-[0_24px_60px_-20px_rgba(19,37,30,0.3)]"
        >
          {/* Rich Forest Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#1B5E43] to-[#144732] px-4 py-3.5 text-white">
            <div>
              <h2 className="font-display text-sm font-semibold tracking-tight">
                SpendWise AI
              </h2>
              <p className="text-[11px] text-[#C7E1D4]">
                Aware of your {transactions.length} live transactions
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([createWelcomeMessage()])}
                aria-label="Reset conversation"
                title="Clear chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#D6EAE0] cursor-pointer transition-colors hover:bg-white/15 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#D6EAE0] cursor-pointer transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="soft-scroll flex-1 space-y-3 overflow-y-auto bg-[#FAFDFB] px-4 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[86%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-[#1B5E43] text-white shadow-xs"
                      : msg.isError
                        ? "rounded-bl-sm border border-[#E7C6C0] bg-[#FDF1EF] text-[#8E3527]"
                        : "rounded-bl-sm border border-[#E2ECE6] bg-white text-[#13251E] shadow-xs"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 px-1 text-[10px] text-[#6B8278] tabular-nums">
                  {msg.timestamp}
                </span>
              </div>
            ))}

            {loading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#E2ECE6] bg-white px-3.5 py-2.5 text-xs text-[#376051] shadow-xs">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B5E43]" />
                  <span>Reviewing your ledger...</span>
                </div>
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="space-y-2 pt-2">
                <p className="text-[11px] font-medium text-[#6B8278]">
                  Quick questions
                </p>
                {SUGGESTED_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="block w-full rounded-xl border border-[#DCE8E1] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#1B5E43] cursor-pointer transition-all hover:border-[#1B5E43]/40 hover:bg-[#E6F2EC]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#EAF2EE] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your spending..."
              aria-label="Message SpendWise AI"
              className="flex-1 rounded-xl border border-[#DCE8E1] bg-[#F5F9F6] px-3.5 py-2.5 text-sm text-[#13251E] placeholder:text-[#6B8278] focus:border-[#1B5E43] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B5E43] text-white cursor-pointer transition-colors hover:bg-[#144732] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Elevated Floating Bottom-Right Chat Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close SpendWise AI assistant" : "Open SpendWise AI assistant"}
        className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#1B5E43] to-[#144732] px-5 text-sm font-medium text-white shadow-[0_12px_28px_-8px_rgba(27,94,67,0.65)] cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-8px_rgba(27,94,67,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E43]"
      >
        {isOpen ? (
          <X className="h-4 w-4" />
        ) : (
          <MessageSquare className="h-4 w-4" />
        )}
        <span className="whitespace-nowrap">Ask AI</span>
      </button>
    </div>
  );
}
