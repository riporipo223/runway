import { describe, expect, it } from "vitest";

import { addMonths, monthsBetween, todayInJakarta } from "./dates";
import {
  computeSummary,
  monthlySeries,
  projectTotals,
  type SummaryInput,
  type TransactionInput,
} from "./summary";

const TODAY = "2026-04-15";

const tx = (
  type: TransactionInput["type"],
  amount: number,
  date: string,
  extra: Partial<TransactionInput> = {},
): TransactionInput => ({
  type,
  amount,
  date,
  projectId: null,
  obligationId: null,
  ...extra,
});

const input = (overrides: Partial<SummaryInput> = {}): SummaryInput => ({
  transactions: [],
  obligations: [],
  projects: [],
  settings: {
    openingBalance: 0,
    openingBalanceDate: "2026-01-01",
    estimatedPersonalExpense: null,
    estimatedBusinessExpense: null,
    lookbackMonths: 3,
    taxReservePercent: 0,
    plannedMonthlySavings: 0,
    safetyMonths: 3,
  },
  ...overrides,
});

describe("dates", () => {
  it("crosses year boundaries", () => {
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(monthsBetween("2025-11", "2026-02")).toBe(3);
  });

  it("uses the Jakarta calendar day", () => {
    expect(todayInJakarta(new Date("2026-03-31T18:00:00Z"))).toBe("2026-04-01");
  });
});

describe("computeSummary", () => {
  it("ignores future transactions and those before the opening date", () => {
    const summary = computeSummary(
      input({
        transactions: [
          tx("income", 999, "2025-12-31"),
          tx("income", 500, "2026-04-01"),
          tx("expense", 200, "2026-04-10"),
          tx("income", 999, "2026-04-20"),
        ],
      }),
      TODAY,
    );

    expect(summary.balance).toBe(300);
    expect(summary.monthIncome).toBe(500);
    expect(summary.netCashFlow).toBe(300);
  });

  it("counts what is still owed on agreed projects only", () => {
    const summary = computeSummary(
      input({
        projects: [
          { id: "a", value: 1000, status: "active" },
          { id: "b", value: 500, status: "completed" },
          { id: "c", value: 900, status: "prospect" },
          { id: "d", value: 900, status: "cancelled" },
        ],
        transactions: [
          tx("income", 400, "2026-03-01", { projectId: "a" }),
          tx("income", 700, "2026-03-01", { projectId: "b" }),
        ],
      }),
      TODAY,
    );

    expect(summary.outstanding).toBe(600);
    expect(summary.activeProjects).toBe(1);
  });

  it("adds obligations to average other spending without double counting", () => {
    const summary = computeSummary(
      input({
        settings: { ...input().settings, openingBalance: 12_000 },
        obligations: [
          {
            amount: 1000,
            frequency: "monthly",
            startDate: "2026-01-01",
            endDate: null,
          },
          {
            amount: 1200,
            frequency: "yearly",
            startDate: "2026-01-01",
            endDate: null,
          },
        ],
        transactions: [
          tx("expense", 1000, "2026-01-05", { obligationId: "rent" }),
          tx("expense", 300, "2026-01-10"),
          tx("expense", 600, "2026-02-10"),
          tx("expense", 900, "2026-03-10"),
          // Current month is incomplete, so it does not move the average.
          tx("expense", 100, "2026-04-02"),
        ],
      }),
      TODAY,
    );

    expect(summary.runway.monthlyBurn).toBe(1100 + 600);
    expect(summary.runway.basis).toBe("history");
    expect(summary.runway.months).toBeCloseTo(9100 / 1700);
  });

  it("falls back to the estimate without a full month of history", () => {
    const summary = computeSummary(
      input({
        settings: {
          ...input().settings,
          openingBalance: 6000,
          estimatedPersonalExpense: 2000,
        },
        transactions: [tx("expense", 1000, "2026-04-02")],
      }),
      TODAY,
    );

    expect(summary.runway.basis).toBe("estimate");
    expect(summary.runway.months).toBe(2.5);
  });

  it("does not guess when there is no data", () => {
    expect(computeSummary(input(), TODAY).runway.months).toBeNull();
  });

  it("builds a monthly series with no balance before the opening date", () => {
    const { monthly } = computeSummary(input(), TODAY);

    expect(monthly.map((m) => m.month)).toEqual([
      "2025-11",
      "2025-12",
      "2026-01",
      "2026-02",
      "2026-03",
      "2026-04",
    ]);
    expect(monthly[1].balance).toBeNull();
    expect(monthly[2].balance).toBe(0);
  });
});

describe("monthlySeries", () => {
  it("carries the balance across a custom range", () => {
    const series = monthlySeries(
      input({
        transactions: [
          tx("income", 500, "2026-01-10"),
          tx("expense", 200, "2026-02-10"),
        ],
      }),
      "2026-01",
      "2026-03",
      TODAY,
    );

    expect(series.map((m) => m.balance)).toEqual([500, 300, 300]);
  });
});

describe("projectTotals", () => {
  it("separates received money from project costs", () => {
    const totals = projectTotals(
      { id: "a", value: 1000, status: "active" },
      [
        tx("income", 400, "2026-03-01", { projectId: "a" }),
        tx("expense", 150, "2026-03-02", { projectId: "a" }),
        tx("income", 999, "2026-03-02", { projectId: "b" }),
      ],
    );

    expect(totals).toEqual({
      received: 400,
      expense: 150,
      profit: 250,
      outstanding: 600,
    });
  });
});

describe("safe to spend", () => {
  it("keeps expense, tax and savings reserves aside", () => {
    const { safeToSpend } = computeSummary(
      input({
        settings: {
          ...input().settings,
          openingBalance: 10_000,
          estimatedPersonalExpense: 1000,
          taxReservePercent: 10,
          plannedMonthlySavings: 500,
        },
        transactions: [
          tx("income", 5000, "2026-04-02"),
          tx("expense", 200, "2026-04-03", { isTax: true }),
          // Last year's income does not need this year's reserve.
          tx("income", 7000, "2025-12-31"),
        ],
      }),
      TODAY,
    );

    expect(safeToSpend).toMatchObject({
      expenseReserve: 3000,
      taxReserve: 300,
      savingsReserve: 500,
      amount: 14_800 - 3800,
    });
  });

  it("is unknown without a spending figure", () => {
    expect(computeSummary(input(), TODAY).safeToSpend).toBeNull();
  });
});
