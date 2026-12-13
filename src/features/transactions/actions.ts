"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireUser } from "@/features/auth/session";
import { formValues, type FormState } from "@/features/form-state";
import { uuid } from "@/features/schema";
import { createClient } from "@/lib/supabase/server";

import { transactionSchema } from "./schema";

const FIELDS = [
  "type",
  "amount",
  "date",
  "categoryId",
  "projectId",
  "obligationId",
  "description",
] as const;

export async function saveTransaction(
  id: string | null,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const values = formValues(formData, FIELDS);
  const parsed = transactionSchema.safeParse(values);
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const { type, amount, date, categoryId, projectId, description } =
    parsed.data;
  // Only expenses can settle a recurring obligation.
  const obligationId = type === "expense" ? parsed.data.obligationId : null;
  const common = {
    amount,
    transaction_date: date,
    category_id: categoryId,
    description,
    recurring_obligation_id: obligationId,
  };

  let error;
  if (id === null) {
    ({ error } = await supabase
      .from("transactions")
      .insert({ ...common, type, project_id: projectId }));
  } else {
    const existing = await supabase
      .from("transactions")
      .select("project_payment_id")
      .eq("id", uuid.parse(id))
      .maybeSingle();
    if (!existing.data) {
      return { values, error: "Transaksi tidak ditemukan." };
    }
    // A received project payment keeps its type and project.
    ({ error } = await supabase
      .from("transactions")
      .update(
        existing.data.project_payment_id
          ? common
          : { ...common, type, project_id: projectId },
      )
      .eq("id", id)
      .select("id")
      .single());
  }

  if (error) {
    console.error("transaction save failed", error.code);
    return {
      values,
      error:
        error.code === "23503"
          ? "Kategori atau proyek tidak cocok. Muat ulang halaman."
          : "Transaksi gagal disimpan. Coba lagi.",
    };
  }

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/transactions");
}

export async function deleteTransaction(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", uuid.parse(id));
  if (error) throw new Error(`transaction delete failed: ${error.code}`);

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/transactions");
}
