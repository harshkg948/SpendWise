import DOMPurify from "dompurify";
import type { Transaction } from "../types/expense";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(Math.round(amount));
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const date = new Date(year, month, day);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function sanitizeSvg(rawSvg: string): string {
  return DOMPurify.sanitize(rawSvg, {
    USE_PROFILES: { svg: true },
    ADD_ATTR: ["data-layer-name", "data-hidden"],
  });
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value ?? "");
  // Prevent CSV formula injection when opened in spreadsheet tools
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function exportTransactionsToCsv(transactions: Transaction[]): number {
  const headers = [
    "Date",
    "Category",
    "Note",
    "Amount (INR)",
    "Essential",
    "Necessity Rating",
  ];

  const rows = transactions.map((t) => [
    escapeCsvCell(t.date),
    escapeCsvCell(t.category),
    escapeCsvCell(t.note),
    escapeCsvCell(t.amount),
    escapeCsvCell(
      t.aiMeta ? (t.aiMeta.isEssential ? "Yes" : "No") : "Unrated"
    ),
    escapeCsvCell(t.aiMeta?.necessityLabel ?? "Unrated"),
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `spendwise-transactions-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return transactions.length;
}
