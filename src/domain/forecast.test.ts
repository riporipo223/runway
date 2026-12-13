import { describe, expect, it } from "vitest";

import { averageMonthlyIncome, forecast, type Scenario } from "./forecast";
import type { SummaryInput } from "./summary";

const TODAY = "2026-04-15";
const baseline: Scenario = {
  noIncomeMonths: 0,
  incomeCut: 0,
  expenseIncrease: 0,
  includeScheduled: false,
};
const run = (
  scenario: Partial<Scenario>,
  scheduled: { amount: number; dueDate: string | null }[] = [],
) =>
  forecast({
    balance: 2500,
    usualIncome: 1000,
    monthlyExpense: 1000,
    scheduled,
    scenario: { ...baseline, ...scenario },
    today: TODAY,
    months: 4,
  });

describe("forecast", () => {
  it("starts next month and holds steady when income covers expenses", () => {
    const result = run({});

    expect(result.points[0].month).toBe("2026-05");
    expect(result.points.map((p) => p.balance)).toEqual([
      2500, 2500, 2500, 2500,
    ]);
    expect(result.shortfallMonth).toBeNull();
  });

  it("names the month the money runs out without new work", () => {
    expect(run({ noIncomeMonths: 4 }).shortfallMonth).toBe("2026-07");
  });

  it("applies income cuts and expense increases", () => {
    const result = run({ incomeCut: 30, expenseIncrease: 20 });

    expect(result.points[0]).toMatchObject({ income: 700, expense: 1200 });
  });

  it("counts scheduled payments, with overdue ones next month", () => {
    const result = run({ noIncomeMonths: 4, includeScheduled: true }, [
      { amount: 400, dueDate: "2026-01-10" },
      { amount: 900, dueDate: "2026-06-01" },
      { amount: 999, dueDate: null },
    ]);

    expect(result.points.map((p) => p.income)).toEqual([400, 900, 0, 0]);
  });

  it("does not add scheduled payments on top of usual income", () => {
    const result = run({ includeScheduled: true }, [
      { amount: 400, dueDate: "2026-05-10" },
    ]);

    expect(result.points[0].income).toBe(1000);
  });
});

describe("averageMonthlyIncome", () => {
  it("counts months without income", () => {
    const input = {
      transactions: [
        { type: "income", amount: 900, date: "2026-01-05" },
        { type: "income", amount: 999, date: "2026-04-05" },
      ],
      settings: { lookbackMonths: 3 },
    } as SummaryInput;

    expect(averageMonthlyIncome(input, TODAY)).toEqual({
      amount: 300,
      months: 3,
    });
  });
});
