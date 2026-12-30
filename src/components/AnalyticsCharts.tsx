import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CATEGORY_COLORS,
  CATEGORY_LIST,
  type Category,
  type Transaction,
} from "../types/expense";
import { formatINR, formatShortDate } from "../utils/format";

interface AnalyticsChartsProps {
  transactions: Transaction[];
  totalSpent: number;
}

export function AnalyticsCharts({ transactions, totalSpent }: AnalyticsChartsProps) {
  const [barMode, setBarMode] = useState<"category" | "date">("category");

  const categoryData = useMemo(() => {
    const totals = new Map<Category, number>();
    for (const c of CATEGORY_LIST) totals.set(c, 0);
    for (const tx of transactions) {
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
    }
    return CATEGORY_LIST.map((category) => ({
      name: category,
      value: totals.get(category) ?? 0,
      color: CATEGORY_COLORS[category].hex,
    }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const dateData = useMemo(() => {
    const byDate = new Map<string, number>();
    for (const tx of transactions) {
      byDate.set(tx.date, (byDate.get(tx.date) ?? 0) + tx.amount);
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([iso, amount]) => ({
        name: formatShortDate(iso),
        value: amount,
      }));
  }, [transactions]);

  const barChartData = barMode === "category" ? categoryData : dateData;
  const topCategory = categoryData[0];

  return (
    <section
      aria-label="Spending analytics"
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* Category Donut Chart */}
      <article className="surface-card flex flex-col p-6 lg:col-span-5">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#13251E]">
              Category Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-[#6B8278]">
              {topCategory
                ? `Highest spend: ${topCategory.name} (${formatINR(topCategory.value)})`
                : "Share of current monthly spend"}
            </p>
          </div>
          <span className="font-mono text-xs text-[#4C6359] tabular-nums">
            {categoryData.length} active
          </span>
        </div>

        {categoryData.length === 0 ? (
          <div className="flex h-[260px] flex-col items-center justify-center rounded-xl bg-[#F5F9F6] text-center">
            <p className="text-sm font-medium text-[#4C6359]">No expenses yet</p>
            <p className="mt-1 text-xs text-[#6B8278]">
              Add your first transaction to see category shares.
            </p>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-5 sm:flex-row sm:items-center lg:flex-col xl:flex-row">
            <div className="relative mx-auto h-[215px] w-[215px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={64}
                    outerRadius={92}
                    paddingAngle={2.5}
                    cornerRadius={5}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [
                      formatINR(Number(value ?? 0)),
                      "Spent",
                    ]}
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#DCE8E1",
                      borderRadius: "10px",
                      fontSize: "12px",
                      color: "#13251E",
                      boxShadow: "0 10px 26px -10px rgba(19,37,30,0.16)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-medium text-[#6B8278]">Total</span>
                <span className="font-mono text-lg font-semibold text-[#13251E] tabular-nums">
                  {formatINR(totalSpent)}
                </span>
              </div>
            </div>

            <ul className="flex-1 space-y-3">
              {categoryData.map((item) => {
                const pct =
                  totalSpent > 0 ? Math.round((item.value / totalSpent) * 100) : 0;
                return (
                  <li key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate font-medium text-[#13251E]">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                        <span className="text-[#6B8278]">{pct}%</span>
                        <span className="font-semibold text-[#13251E]">
                          {formatINR(item.value)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-[#EFF5F1]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </article>

      {/* Spending Bar Chart */}
      <article className="surface-card flex flex-col p-6 lg:col-span-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#13251E]">
              Spending Comparison
            </h2>
            <p className="mt-0.5 text-xs text-[#6B8278]">
              {barMode === "category"
                ? "Compare total ₹ across active categories"
                : "Track daily expense peaks across recent entries"}
            </p>
          </div>
          <div className="inline-flex items-center rounded-lg bg-[#E6F2EC] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setBarMode("category")}
              className={`rounded-md px-3.5 py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                barMode === "category"
                  ? "bg-white text-[#1B5E43] font-semibold shadow-xs"
                  : "text-[#4C6359] hover:text-[#13251E]"
              }`}
            >
              By Category
            </button>
            <button
              type="button"
              onClick={() => setBarMode("date")}
              className={`rounded-md px-3.5 py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                barMode === "date"
                  ? "bg-white text-[#1B5E43] font-semibold shadow-xs"
                  : "text-[#4C6359] hover:text-[#13251E]"
              }`}
            >
              By Date
            </button>
          </div>
        </div>

        {barChartData.length === 0 ? (
          <div className="flex h-[260px] flex-col items-center justify-center rounded-xl bg-[#F5F9F6] text-center">
            <p className="text-sm font-medium text-[#4C6359]">No spending trend yet</p>
            <p className="mt-1 text-xs text-[#6B8278]">
              Recorded expenses will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barChartData}
                margin={{ top: 10, right: 12, left: -2, bottom: 2 }}
              >
                <defs>
                  <linearGradient id="emeraldBarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1B5E43" stopOpacity={1} />
                    <stop offset="100%" stopColor="#5C917D" stopOpacity={0.82} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#EAF2EE"
                  vertical={false}
                  strokeDasharray="3 4"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#4C6359", fontSize: 12 }}
                  axisLine={{ stroke: "#DCE8E1" }}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  tick={{ fill: "#6B8278", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  cursor={{ fill: "#F2F7F4", radius: 8 }}
                  formatter={(value) => [
                    formatINR(Number(value ?? 0)),
                    "Spent",
                  ]}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#DCE8E1",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#13251E",
                    boxShadow: "0 10px 26px -10px rgba(19,37,30,0.16)",
                  }}
                />
                <Bar
                  dataKey="value"
                  radius={[8, 8, 2, 2]}
                  maxBarSize={48}
                  fill="url(#emeraldBarGradient)"
                >
                  {barChartData.map((entry, idx) => (
                    <Cell
                      key={`${entry.name}-${idx}`}
                      fill={
                        barMode === "category" && "color" in entry
                          ? String(entry.color)
                          : "url(#emeraldBarGradient)"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>
    </section>
  );
}
