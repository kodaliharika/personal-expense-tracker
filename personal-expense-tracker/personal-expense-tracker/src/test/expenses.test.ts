import { describe, it, expect } from "vitest";
import { totalOf, byCategory, inMonth, parseStored, type Expense } from "../lib/expenses";

const list: Expense[] = [
  { id: "1", title: "Lunch", amount: 120.5, category: "Food", date: "2026-12-02" },
  { id: "2", title: "Bus", amount: 30, category: "Transport", date: "2026-12-05" },
  { id: "3", title: "Dinner", amount: 200, category: "Food", date: "2026-11-28" },
];

describe("expenses", () => {
  it("sums amounts", () => expect(totalOf(list)).toBe(350.5));
  it("groups by category, largest first", () =>
    expect(byCategory(list)).toEqual([
      { category: "Food", total: 320.5 },
      { category: "Transport", total: 30 },
    ]));
  it("filters by month", () => expect(inMonth(list, "2026-12").map((e) => e.id)).toEqual(["1", "2"]));
  it("ignores corrupt storage", () => {
    expect(parseStored("not json")).toEqual([]);
    expect(parseStored(JSON.stringify([{ id: 1 }]))).toEqual([]);
  });
});
