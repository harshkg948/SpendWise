import { ArrowUpRight, Download, Plus } from "lucide-react";
import { formatINR } from "../utils/format";

interface HeroBannerProps {
  monthlyBudget: number;
  totalSpent: number;
  transactionCount: number;
  monthHeading: string;
  onOpenAddModal: () => void;
  onExportCsv: () => void;
}

const HERO_IMAGE_URL = "/src/assets/images/spendwise_hero_botanical_1798627776560.jpg";

export function HeroBanner({
  monthlyBudget,
  totalSpent,
  transactionCount,
  monthHeading,
  onOpenAddModal,
  onExportCsv,
}: HeroBannerProps) {
  const remaining = monthlyBudget - totalSpent;
  const isOver = remaining < 0;
  const usedPct =
    monthlyBudget > 0 ? Math.min(100, Math.round((totalSpent / monthlyBudget) * 100)) : 0;

  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
  const safeDaily = remaining > 0 ? Math.floor(remaining / daysLeft) : 0;

  return (
    <section
      aria-label="Monthly snapshot"
      className="surface-card overflow-hidden"
    >
      <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
        {/* Left: Calm Editorial Summary & Budget Pace */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-[#4C6359]">
              {monthHeading}
              <span aria-hidden="true" className="mx-2 text-[#B5C9BF]">
                ·
              </span>
              <span>Personal Student Ledger</span>
            </p>
            <h1 className="mt-2.5 max-w-xl font-display text-[clamp(1.75rem,3vw,2.45rem)] font-bold leading-[1.15] tracking-tight text-[#13251E]">
              Calm clarity over every rupee you spend.
            </h1>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#4C6359]">
              {isOver ? (
                <>
                  You are currently{" "}
                  <span className="font-mono font-semibold text-[#B84A39] tabular-nums">
                    {formatINR(Math.abs(remaining))}
                  </span>{" "}
                  above your monthly plan. Pause optional treats to rebalance gently.
                </>
              ) : (
                <>
                  You have{" "}
                  <span className="font-mono font-semibold text-[#1B5E43] tabular-nums">
                    {formatINR(remaining)}
                  </span>{" "}
                  left across the next{" "}
                  <span className="font-mono font-medium text-[#13251E] tabular-nums">
                    {daysLeft}
                  </span>{" "}
                  {daysLeft === 1 ? "day" : "days"} — about{" "}
                  <span className="font-mono font-semibold text-[#1B5E43] tabular-nums">
                    {formatINR(safeDaily)}/day
                  </span>{" "}
                  safely available.
                </>
              )}
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {/* Budget Pace Strip */}
            <div className="max-w-lg">
              <div className="mb-1.5 flex items-baseline justify-between text-xs">
                <span className="font-medium text-[#4C6359]">
                  Budget pace
                </span>
                <span className="font-mono text-[#13251E] tabular-nums">
                  {formatINR(totalSpent)}{" "}
                  <span className="text-[#6B8278]">of {formatINR(monthlyBudget)}</span>
                  <span aria-hidden="true" className="mx-1.5 text-[#C2D7CC]">
                    ·
                  </span>
                  <span className={isOver ? "font-semibold text-[#B84A39]" : "font-semibold text-[#1B5E43]"}>
                    {usedPct}%
                  </span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6F2EC]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOver
                      ? "bg-[#B84A39]"
                      : "bg-gradient-to-r from-[#1B5E43] via-[#2B7859] to-[#4A9477]"
                  }`}
                  style={{ width: `${usedPct}%` }}
                />
              </div>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B5E43] px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_18px_-8px_rgba(27,94,67,0.6)] whitespace-nowrap shrink-0 cursor-pointer transition-all hover:-translate-y-[1px] hover:bg-[#144732]"
              >
                <Plus className="h-4 w-4" strokeWidth={2.2} />
                <span>Log Expense</span>
              </button>
              <button
                type="button"
                onClick={onExportCsv}
                disabled={transactionCount === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE8E1] bg-white px-4 py-2.5 text-sm font-medium text-[#1B5E43] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:border-[#C2D7CC] hover:bg-[#E6F2EC] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                <span>Export CSV</span>
              </button>
              <a
                href="#ledger-section"
                className="inline-flex items-center gap-1 px-2.5 py-2 text-sm font-medium text-[#4C6359] whitespace-nowrap shrink-0 transition-colors hover:text-[#1B5E43]"
              >
                <span>View ledger</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Right: Botanical Editorial Photograph */}
        <div className="relative min-h-[210px] overflow-hidden bg-gradient-to-br from-[#E6F2EC] to-[#D1E6DB] lg:col-span-5 lg:min-h-full">
          <img
            src={HERO_IMAGE_URL}
            alt="Fresh eucalyptus sprigs and ceramic tea cup in morning light"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
          />
          {/* Subtle seamless blend scrim along left edge on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-20 bg-gradient-to-r from-white via-white/40 to-transparent lg:block"
          />
          {/* Gentle bottom scrim for high-contrast caption */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#13251E]/60 via-[#13251E]/20 to-transparent"
          />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 text-white">
            <div>
              <p className="text-[11px] font-medium text-white/80">
                Preserved buffer
              </p>
              <p className="font-mono text-xl font-semibold tracking-tight tabular-nums">
                {formatINR(Math.max(0, remaining))}
              </p>
            </div>
            <p className="text-right font-mono text-xs text-white/90 tabular-nums">
              {transactionCount} {transactionCount === 1 ? "entry" : "entries"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
