import "server-only";

import { requireUser } from "@/features/auth/session";
import type { SummaryInput, TransactionInput } from "@/domain/summary";
import { fetchAll } from "@/lib/supabase/fetch-all";
import { createClient } from "@/lib/supabase/server";

/** The signed-in user's records, limited by Row Level Security. */
export async function getSummaryInput(): Promise<SummaryInput> {
  await requireUser();
  const supabase = await createClient();

  const rows = await fetchAll("transactions", (from, to) =>
    supabase
      .from("transactions")
      .select(
        "type, amount, transaction_date, project_id, recurring_obligation_id, category:transaction_categories!transactions_category_id_type_user_id_fkey(name)",
      )
      .order("id")
      .range(from, to),
  );
  const transactions: TransactionInput[] = rows.map((row) => ({
    type: row.type,
    amount: row.amount,
    date: row.transaction_date,
    projectId: row.project_id,
    obligationId: row.recurring_obligation_id,
    // Matches the default category created at signup.
    isTax: row.category?.name === "Pajak",
  }));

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
      taxReservePercent: settings.data.tax_reserve_percent,
      plannedMonthlySavings: settings.data.planned_monthly_savings,
      safetyMonths: settings.data.safety_months,
    },
  };
}
