import "server-only";

import { requireUser } from "@/features/auth/session";
import type { SummaryInput, TransactionInput } from "@/domain/summary";
import { createClient } from "@/lib/supabase/server";

// Matches max_rows in supabase/config.jsonc and the hosted default.
const PAGE_SIZE = 1000;

/** The signed-in user's records, limited by Row Level Security. */
export async function getSummaryInput(): Promise<SummaryInput> {
  await requireUser();
  const supabase = await createClient();

  // Read every page: a truncated list would silently give a wrong balance.
  const transactions: TransactionInput[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("transactions")
      .select(
        "type, amount, transaction_date, project_id, recurring_obligation_id",
      )
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`transactions query failed: ${error.code}`);

    for (const row of data) {
      transactions.push({
        type: row.type,
        amount: row.amount,
        date: row.transaction_date,
        projectId: row.project_id,
        obligationId: row.recurring_obligation_id,
      });
    }
    if (data.length < PAGE_SIZE) break;
  }

  const [settings, projects, obligations] = await Promise.all([
    supabase.from("financial_settings").select("*").single(),
    supabase.from("projects").select("id, value, status"),
    supabase
      .from("recurring_obligations")
      .select("amount, frequency, start_date, end_date"),
  ]);
  const failed = settings.error ?? projects.error ?? obligations.error;
  if (failed || !settings.data || !projects.data || !obligations.data) {
    throw new Error(`dashboard query failed: ${failed?.code}`);
  }

  return {
    transactions,
    projects: projects.data,
    obligations: obligations.data.map((o) => ({
      amount: o.amount,
      frequency: o.frequency,
      startDate: o.start_date,
      endDate: o.end_date,
    })),
    settings: {
      openingBalance: settings.data.opening_balance,
      openingBalanceDate: settings.data.opening_balance_date,
      estimatedPersonalExpense:
        settings.data.estimated_monthly_personal_expense,
      estimatedBusinessExpense:
        settings.data.estimated_monthly_business_expense,
      lookbackMonths: settings.data.runway_lookback_months,
    },
  };
}
