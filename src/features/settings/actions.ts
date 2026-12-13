"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/features/auth/session";
import { formValues, type FormState } from "@/features/form-state";
import { createClient } from "@/lib/supabase/server";

import { financeSchema } from "./schema";

export async function updateFinanceSettings(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const values = formValues(formData, [
    "openingBalance",
    "openingBalanceDate",
    "estimatedPersonalExpense",
    "estimatedBusinessExpense",
    "taxReservePercent",
    "plannedMonthlySavings",
    "safetyMonths",
  ]);
  const parsed = financeSchema.safeParse(values);
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("financial_settings")
    .update({
      opening_balance: parsed.data.openingBalance,
      opening_balance_date: parsed.data.openingBalanceDate,
      estimated_monthly_personal_expense: parsed.data.estimatedPersonalExpense,
      estimated_monthly_business_expense: parsed.data.estimatedBusinessExpense,
      tax_reserve_percent: parsed.data.taxReservePercent,
      planned_monthly_savings: parsed.data.plannedMonthlySavings,
      safety_months: parsed.data.safetyMonths,
    })
    .eq("user_id", user.id)
    .select("user_id")
    .single();
  if (error) return { values, error: "Pengaturan gagal disimpan. Coba lagi." };

  revalidatePath("/dashboard", "layout");
  return { values, success: "Pengaturan tersimpan." };
}
