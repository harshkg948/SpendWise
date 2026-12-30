export type Category =
  | "Food"
  | "Travel"
  | "Bills"
  | "Shopping"
  | "Education"
  | "Other";

export const CATEGORY_LIST: Category[] = [
  "Food",
  "Travel",
  "Bills",
  "Shopping",
  "Education",
  "Other",
];

export interface AiClassificationMeta {
  categoryConfidence: number;
  isEssential: boolean;
  essentialProbability: number;
  necessityScore: number;
  necessityLevel: number;
  necessityLabel: string;
}

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  date: string; // YYYY-MM-DD
  note: string;
  aiMeta?: AiClassificationMeta;
}

export interface CategoryBadge {
  category: Category;
  svg: string;
  updatedAt: string;
  label: string;
  source: "starter" | "ai";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  isError?: boolean;
}

export const CATEGORY_COLORS: Record<Category, { hex: string; tint: string; text: string }> = {
  Food: { hex: "#1B5E43", tint: "#E6F2EC", text: "#144732" },
  Travel: { hex: "#3A7D68", tint: "#E8F3EF", text: "#265949" },
  Bills: { hex: "#5C917D", tint: "#EDF4F1", text: "#376051" },
  Shopping: { hex: "#8AB0A0", tint: "#F0F5F2", text: "#436355" },
  Education: { hex: "#4D6F63", tint: "#E9F0ED", text: "#2E473E" },
  Other: { hex: "#B5C9BF", tint: "#F3F6F4", text: "#4B6157" },
};

export const NECESSITY_LEVELS = [
  { level: 0, label: "Impulse / Treat", short: "Treat" },
  { level: 1, label: "Optional convenience", short: "Optional" },
  { level: 2, label: "Useful everyday", short: "Useful" },
  { level: 3, label: "Critical necessity", short: "Essential" },
];
