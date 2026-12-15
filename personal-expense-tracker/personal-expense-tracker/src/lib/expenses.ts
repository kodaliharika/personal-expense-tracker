export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
};

export const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Health", "Entertainment", "Other"] as const;

export const STORAGE_KEY = "expense-tracker:v1";

export function totalOf(expenses: Expense[]): number {
  return Math.round(expenses.reduce((s, e) => s + e.amount, 0) * 100) / 100;
}

export function byCategory(expenses: Expense[]): { category: string; total: number }[] {
  const map = new Map<string, number>();
  for (const e of expenses) map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
  return [...map.entries()]
    .map(([category, total]) => ({ category, total: Math.round(total * 100) / 100 }))
    .sort((a, b) => b.total - a.total);
}

export function inMonth(expenses: Expense[], month: string): Expense[] {
  return expenses.filter((e) => e.date.startsWith(month));
}

export function parseStored(raw: string | null): Expense[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (e): e is Expense =>
        typeof e === "object" && e !== null &&
        typeof (e as Expense).id === "string" &&
        typeof (e as Expense).title === "string" &&
        typeof (e as Expense).amount === "number" &&
        typeof (e as Expense).category === "string" &&
        typeof (e as Expense).date === "string",
    );
  } catch {
    return [];
  }
}
