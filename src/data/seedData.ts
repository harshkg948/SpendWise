import type { Transaction } from "../types/expense";

export const DEFAULT_MONTHLY_BUDGET = 15000;

function daysAgoISO(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createDemoTransactions(): Transaction[] {
  return [
    {
      id: "demo-1",
      date: daysAgoISO(0),
      category: "Food",
      amount: 140,
      note: "Chai, samosa & evening snacks near campus",
      aiMeta: {
        categoryConfidence: 0.96,
        isEssential: false,
        essentialProbability: 0.34,
        necessityScore: 1.1,
        necessityLevel: 1,
        necessityLabel: "Optional convenience",
      },
    },
    {
      id: "demo-2",
      date: daysAgoISO(1),
      category: "Travel",
      amount: 320,
      note: "Auto-rickshaw rides to college & market",
      aiMeta: {
        categoryConfidence: 0.94,
        isEssential: true,
        essentialProbability: 0.78,
        necessityScore: 2.2,
        necessityLevel: 2,
        necessityLabel: "Useful everyday",
      },
    },
    {
      id: "demo-3",
      date: daysAgoISO(2),
      category: "Education",
      amount: 1450,
      note: "Algorithms textbook & lab manual printouts",
      aiMeta: {
        categoryConfidence: 0.98,
        isEssential: true,
        essentialProbability: 0.95,
        necessityScore: 2.8,
        necessityLevel: 3,
        necessityLabel: "Critical necessity",
      },
    },
    {
      id: "demo-4",
      date: daysAgoISO(4),
      category: "Bills",
      amount: 799,
      note: "Jio prepaid 5G recharge & hostel Wi-Fi share",
      aiMeta: {
        categoryConfidence: 0.99,
        isEssential: true,
        essentialProbability: 0.94,
        necessityScore: 2.9,
        necessityLevel: 3,
        necessityLabel: "Critical necessity",
      },
    },
    {
      id: "demo-5",
      date: daysAgoISO(5),
      category: "Other",
      amount: 560,
      note: "Weekend movie ticket & cold coffee",
      aiMeta: {
        categoryConfidence: 0.89,
        isEssential: false,
        essentialProbability: 0.08,
        necessityScore: 0.2,
        necessityLevel: 0,
        necessityLabel: "Impulse / Treat",
      },
    },
    {
      id: "demo-6",
      date: daysAgoISO(7),
      category: "Shopping",
      amount: 1480,
      note: "Desk study lamp & cotton kurta",
      aiMeta: {
        categoryConfidence: 0.92,
        isEssential: false,
        essentialProbability: 0.45,
        necessityScore: 1.7,
        necessityLevel: 2,
        necessityLabel: "Useful everyday",
      },
    },
    {
      id: "demo-7",
      date: daysAgoISO(9),
      category: "Travel",
      amount: 950,
      note: "Metro card monthly pass recharge",
      aiMeta: {
        categoryConfidence: 0.97,
        isEssential: true,
        essentialProbability: 0.92,
        necessityScore: 2.8,
        necessityLevel: 3,
        necessityLabel: "Critical necessity",
      },
    },
    {
      id: "demo-8",
      date: daysAgoISO(11),
      category: "Food",
      amount: 2400,
      note: "Hostel mess lunch & tiffin subscription",
      aiMeta: {
        categoryConfidence: 0.98,
        isEssential: true,
        essentialProbability: 0.97,
        necessityScore: 2.95,
        necessityLevel: 3,
        necessityLabel: "Critical necessity",
      },
    },
  ];
}
