import { addMonths, monthOf, monthsBetween } from "./dates";

export type TransactionInput = {
  type: "income" | "expense";
  amount: number;
  date: string;
  projectId: string | null;
  obligationId: string | null;
};

export type ObligationInput = {
  amount: number;
  frequency: "monthly" | "quarterly" | "yearly";
  startDate: string;
  endDate: string | null;
};

export type ProjectInput = {
  id: string;
  value: number;
  status: "prospect" | "active" | "on_hold" | "completed" | "cancelled";
};

export type SettingsInput = {
  openingBalance: number;
  openingBalanceDate: string;
  estimatedPersonalExpense: number | null;
  estimatedBusinessExpense: number | null;
  lookbackMonths: number;
};

export type SummaryInput = {
  transactions: TransactionInput[];
  obligations: ObligationInput[];
  projects: ProjectInput[];
  settings: SettingsInput;
};

export type Runway = {
  /** null when there is not enough data to estimate. */
  months: number | null;
  monthlyBurn: number | null;
  /** Where the non-obligation part of the burn comes from. */
  basis: "history" | "estimate" | null;
  historyMonths: number;
};

export type MonthlyPoint = {
  month: string;
  income: number;
  expense: number;
  /** Balance at the end of the month; null before the opening balance date. */
  balance: number | null;
};

export type Summary = {
  balance: number;
  monthIncome: number;
  monthExpense: number;
  netCashFlow: number;
  outstanding: number;
  activeProjects: number;
  runway: Runway;
  monthly: MonthlyPoint[];
};

const MONTHS_PER_PERIOD = { monthly: 1, quarterly: 3, yearly: 12 } as const;

const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);

const totalOf = (
  transactions: TransactionInput[],
  type: TransactionInput["type"],
) => sum(transactions.filter((t) => t.type === type).map((t) => t.amount));

function balanceAt(input: SummaryInput, until: string): number {
  const { openingBalance, openingBalanceDate } = input.settings;
  const counted = input.transactions.filter(
    (t) => t.date >= openingBalanceDate && t.date <= until,
  );

  return (
    openingBalance + totalOf(counted, "income") - totalOf(counted, "expense")
  );
}

/** Money received, spent and still owed for one project. */
export function projectTotals(
  project: { id: string; value: number; status: ProjectInput["status"] },
  transactions: TransactionInput[],
) {
  const own = transactions.filter((t) => t.projectId === project.id);
  const received = totalOf(own, "income");
  const expense = totalOf(own, "expense");
  const owed =
    project.status !== "prospect" && project.status !== "cancelled";

  return {
    received,
    expense,
    profit: received - expense,
    outstanding: owed ? Math.max(0, project.value - received) : 0,
  };
}

/**
 * Burn = active obligations + average of the other expenses over the last full
 * months. Without history, the user's estimate is used instead; it describes
 * total spending, so it is not added on top of the obligations.
 */
function computeRunway(
  input: SummaryInput,
  balance: number,
  today: string,
): Runway {
  const { settings } = input;
  const currentMonth = monthOf(today);

  const obligations = Math.round(
    sum(
      input.obligations
        .filter(
          (o) => o.startDate <= today && (!o.endDate || o.endDate >= today),
        )
        .map((o) => o.amount / MONTHS_PER_PERIOD[o.frequency]),
    ),
  );

  const expenses = input.transactions.filter((t) => t.type === "expense");
  const firstMonth = expenses.map((t) => monthOf(t.date)).sort()[0];
  const historyMonths = firstMonth
    ? Math.max(
        0,
        Math.min(
          settings.lookbackMonths,
          monthsBetween(firstMonth, currentMonth),
        ),
      )
    : 0;

  let monthlyBurn: number | null = null;
  let basis: Runway["basis"] = null;

  if (historyMonths > 0) {
    const from = addMonths(currentMonth, -historyMonths);
    const variable = expenses.filter(
      (t) =>
        !t.obligationId &&
        monthOf(t.date) >= from &&
        monthOf(t.date) < currentMonth,
    );
    monthlyBurn =
      obligations +
      Math.round(sum(variable.map((t) => t.amount)) / historyMonths);
    basis = "history";
  } else if (
    settings.estimatedPersonalExpense !== null ||
    settings.estimatedBusinessExpense !== null
  ) {
    const estimate =
      (settings.estimatedPersonalExpense ?? 0) +
      (settings.estimatedBusinessExpense ?? 0);
    monthlyBurn = Math.max(estimate, obligations);
    basis = "estimate";
  }

  return {
    months: monthlyBurn ? Math.max(0, balance) / monthlyBurn : null,
    monthlyBurn,
    basis,
    historyMonths,
  };
}

/** One point per month from `fromMonth` to `toMonth`, never past today. */
export function monthlySeries(
  input: SummaryInput,
  fromMonth: string,
  toMonth: string,
  today: string,
): MonthlyPoint[] {
  const currentMonth = monthOf(today);
  const openingMonth = monthOf(input.settings.openingBalanceDate);
  const past = input.transactions.filter((t) => t.date <= today);

  return Array.from(
    { length: monthsBetween(fromMonth, toMonth) + 1 },
    (_, index) => {
      const month = addMonths(fromMonth, index);
      const transactions = past.filter((t) => monthOf(t.date) === month);
      // "-31" sorts after every real day of the month.
      const until = month >= currentMonth ? today : `${month}-31`;

      return {
        month,
        income: totalOf(transactions, "income"),
        expense: totalOf(transactions, "expense"),
        balance: month < openingMonth ? null : balanceAt(input, until),
      };
    },
  );
}

export function computeSummary(
  input: SummaryInput,
  today: string,
  chartMonths = 6,
): Summary {
  const currentMonth = monthOf(today);
  const past = input.transactions.filter((t) => t.date <= today);
  const inMonth = (month: string) =>
    past.filter((t) => monthOf(t.date) === month);

  const balance = balanceAt(input, today);
  const thisMonth = inMonth(currentMonth);
  const monthIncome = totalOf(thisMonth, "income");
  const monthExpense = totalOf(thisMonth, "expense");

  // Money still owed on agreed work. Prospects and cancelled projects are not owed.
  const outstanding = sum(
    input.projects
      .filter((p) => p.status !== "prospect" && p.status !== "cancelled")
      .map((p) => projectTotals(p, past).outstanding),
  );

  const monthly = monthlySeries(
    input,
    addMonths(currentMonth, 1 - chartMonths),
    currentMonth,
    today,
  );

  return {
    balance,
    monthIncome,
    monthExpense,
    netCashFlow: monthIncome - monthExpense,
    outstanding,
    activeProjects: input.projects.filter((p) => p.status === "active").length,
    runway: computeRunway(input, balance, today),
    monthly,
  };
}
