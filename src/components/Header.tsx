import { Plus } from "lucide-react";

export type AppView = "overview" | "transactions" | "badges";

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenAddModal: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "transactions", label: "Transactions" },
  { id: "badges", label: "Badges" },
];

export function Header({ activeView, onSelectView, onOpenAddModal }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE8E1]/90 bg-[#F7FAF8]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand mark */}
        <button
          type="button"
          onClick={() => onSelectView("overview")}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-85"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B5E43] text-[#E6F2EC] shadow-[0_4px_12px_-4px_rgba(27,94,67,0.55)]"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
              <path
                d="M19 5C12.5 5 6.5 8.5 5 15.5C5 16.5 5.5 18 7 18.5C13.5 18 18.5 12.5 19 5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.5 18.5L13.5 10.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-display text-[18px] font-bold tracking-tight text-[#13251E]">
            SpendWise
          </span>
        </button>

        {/* Zone 2: Clean typographic navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden sm:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? "text-[#1B5E43] font-semibold"
                    : "text-[#4C6359] hover:text-[#13251E]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] rounded-full bg-[#1B5E43]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B5E43] px-4 py-2 text-sm font-medium text-white shadow-[0_6px_16px_-8px_rgba(27,94,67,0.65)] whitespace-nowrap shrink-0 cursor-pointer transition-all hover:-translate-y-[1px] hover:bg-[#144732] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E43]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Compact mobile switcher */}
      <nav
        aria-label="Mobile navigation"
        className="flex sm:hidden items-center justify-around border-t border-[#DCE8E1]/80 px-2 py-1 text-xs font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`min-h-[36px] px-3 py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? "text-[#1B5E43] font-semibold border-b-2 border-[#1B5E43]"
                  : "text-[#4C6359]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
