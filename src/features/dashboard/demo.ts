/**
 * Invented sample figures for previewing the dashboard. Held in memory only and
 * never written to the database.
 */
import { addMonths, monthOf } from "@/domain/dates";
import type { SummaryInput, TransactionInput } from "@/domain/summary";

export function demoSummaryInput(today: string): SummaryInput {
  const current = monthOf(today);
  const income = [9, 14, 6, 17.5, 8, 12];
  const spending = [3.2, 3.9, 2.8, 4.1, 3.4, 1.6];

  const transactions: TransactionInput[] = income.flatMap((value, index) => {
    const month = addMonths(current, index - income.length + 1);
    // Day 01 keeps current-month samples from being in the future.
    const base = { date: `${month}-01`, obligationId: null };
    return [
      { ...base, type: "income", amount: value * 1_000_000, projectId: null },
      {
        ...base,
        type: "expense",
        amount: spending[index] * 1_000_000,
        projectId: null,
      },
    ];
  });

  return {
    transactions,
    projects: [
      { id: "demo-1", value: 12_000_000, status: "active" },
      { id: "demo-2", value: 7_500_000, status: "active" },
    ],
    obligations: [
      {
        amount: 2_500_000,
        frequency: "monthly",
        startDate: `${addMonths(current, -12)}-01`,
        endDate: null,
      },
    ],
    settings: {
      openingBalance: 8_000_000,
      openingBalanceDate: `${addMonths(current, -5)}-01`,
      estimatedPersonalExpense: null,
      estimatedBusinessExpense: null,
      lookbackMonths: 3,
      taxReservePercent: 2.5,
      plannedMonthlySavings: 1_000_000,
      safetyMonths: 3,
    },
  };
}
