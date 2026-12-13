import { addMonths, monthOf, monthsBetween } from "./dates";
import type { SummaryInput } from "./summary";

export type Scenario = {
  /** Months at the start with no income from new work. */
  noIncomeMonths: number;
  /** Percentage cut to the usual income afterwards. */
  incomeCut: number;
  /** Percentage added to monthly expenses. */
  expenseIncrease: number;
  /** Count unpaid project payments in the month they are due. */
  includeScheduled: boolean;
};

export type ScheduledPayment = { amount: number; dueDate: string | null };

export type ForecastPoint = {
  month: string;
  income: number;
  expense: number;
  balance: number;
};

export type Forecast = {
  points: ForecastPoint[];
  /** First month that ends below zero, or null if the money lasts. */
  shortfallMonth: string | null;
};

/** Average income over the recent full months, counting months without any. */
export function averageMonthlyIncome(
  input: SummaryInput,
  today: string,
): { amount: number; months: number } {
  const currentMonth = monthOf(today);
  const firstMonth = input.transactions.map((t) => monthOf(t.date)).sort()[0];
  const months = firstMonth
    ? Math.max(
        0,
        Math.min(
          input.settings.lookbackMonths,
          monthsBetween(firstMonth, currentMonth),
        ),
      )
    : 0;
  if (months === 0) return { amount: 0, months };

  const from = addMonths(currentMonth, -months);
  const total = input.transactions
    .filter(
      (t) =>
        t.type === "income" &&
        monthOf(t.date) >= from &&
        monthOf(t.date) < currentMonth,
    )
    .reduce((sum, t) => sum + t.amount, 0);

  return { amount: Math.round(total / months), months };
}

/**
 * Projects the balance from next month onward. Scheduled payments are money
 * from work already agreed, so they also arrive in months without new work.
 * Overdue ones are expected next month; undated ones are left out.
 */
export function forecast({
  balance,
  usualIncome,
  monthlyExpense,
  scheduled,
  scenario,
  today,
  months = 12,
}: {
  balance: number;
  usualIncome: number;
  monthlyExpense: number;
  scheduled: ScheduledPayment[];
  scenario: Scenario;
  today: string;
  months?: number;
}): Forecast {
  const firstMonth = addMonths(monthOf(today), 1);
  const expense = Math.round(
    monthlyExpense * (1 + scenario.expenseIncrease / 100),
  );
  let running = balance;

  const points = Array.from({ length: months }, (_, index) => {
    const month = addMonths(firstMonth, index);
    const fromWork =
      index < scenario.noIncomeMonths
        ? 0
        : Math.round(usualIncome * (1 - scenario.incomeCut / 100));
    const fromSchedule = scenario.includeScheduled
      ? scheduled
          .filter(
            (p) =>
              p.dueDate !== null &&
              (monthOf(p.dueDate) === month ||
                (index === 0 && monthOf(p.dueDate) < month)),
          )
          .reduce((sum, p) => sum + p.amount, 0)
      : 0;
    // The usual income already includes project payments, so never add both.
    const income = Math.max(fromWork, fromSchedule);
    running += income - expense;

    return { month, income, expense, balance: running };
  });

  return {
    points,
    shortfallMonth: points.find((p) => p.balance < 0)?.month ?? null,
  };
}
