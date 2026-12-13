"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireUser } from "@/features/auth/session";
import { formValues, type FormState } from "@/features/form-state";
import { uuid } from "@/features/schema";
import { createClient } from "@/lib/supabase/server";

import { paymentSchema, projectSchema, receiveSchema } from "./schema";

const PROJECT_FIELDS = [
  "name",
  "clientName",
  "value",
  "startDate",
  "deadline",
  "status",
  "deposit",
] as const;

const refresh = () => revalidatePath("/dashboard", "layout");

/** `id` is null when creating. */
export async function saveProject(
  id: string | null,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const values = formValues(formData, PROJECT_FIELDS);
  const parsed = projectSchema.safeParse(values);
  const deposit = paymentSchema.shape.amount.safeParse(values.deposit);
  const hasDeposit = id === null && values.deposit !== "";

  const fieldErrors: FormState["fieldErrors"] = parsed.success
    ? {}
    : z.flattenError(parsed.error).fieldErrors;
  if (hasDeposit && !deposit.success) {
    fieldErrors.deposit = [deposit.error.issues[0].message];
  } else if (hasDeposit && parsed.success && deposit.data! > parsed.data.value) {
    fieldErrors.deposit = ["DP tidak boleh melebihi nilai proyek."];
  }
  if (!parsed.success || Object.keys(fieldErrors).length > 0) {
    return { values, fieldErrors };
  }

  const supabase = await createClient();
  const { name, clientName, value, startDate, deadline, status } = parsed.data;
  const row = {
    name,
    client_name: clientName,
    value,
    start_date: startDate,
    deadline,
    status,
  };
  const failed = { values, error: "Proyek gagal disimpan. Coba lagi." };

  if (id !== null) {
    const { error } = await supabase
      .from("projects")
      .update(row)
      .eq("id", uuid.parse(id))
      .select("id")
      .single();
    if (error) return failed;
    refresh();
    return { values, success: "Proyek tersimpan." };
  }

  const created = await supabase.from("projects").insert(row).select("id").single();
  if (created.error) return failed;

  if (hasDeposit) {
    const { error } = await supabase.from("project_payments").insert({
      project_id: created.data.id,
      title: "Uang muka (DP)",
      kind: "deposit",
      amount: deposit.data!,
      due_date: startDate,
    });
    if (error) {
      // Undo, so that retrying does not create the project twice.
      await supabase.from("projects").delete().eq("id", created.data.id);
      return failed;
    }
  }

  refresh();
  redirect(`/dashboard/projects/${created.data.id}`);
}

export async function deleteProject(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", uuid.parse(id));
  if (error) throw new Error(`project delete failed: ${error.code}`);

  refresh();
  redirect("/dashboard/projects");
}

export async function addPayment(
  projectId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const values = formValues(formData, ["title", "kind", "amount", "dueDate"]);
  const parsed = paymentSchema.safeParse(values);
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const { title, kind, amount, dueDate } = parsed.data;
  const { error } = await supabase.from("project_payments").insert({
    project_id: uuid.parse(projectId),
    title,
    kind,
    amount,
    due_date: dueDate,
  });
  if (error) return { values, error: "Termin gagal disimpan. Coba lagi." };

  refresh();
  return { success: "Termin ditambahkan." };
}

export async function deletePayment(paymentId: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("project_payments")
    .delete()
    .eq("id", uuid.parse(paymentId));
  if (error) throw new Error(`payment delete failed: ${error.code}`);

  refresh();
}

/** Marking a payment as received records the income that proves it. */
export async function receivePayment(
  paymentId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const values = formValues(formData, ["amount", "date"]);
  const parsed = receiveSchema.safeParse(values);
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const [payment, categories] = await Promise.all([
    supabase
      .from("project_payments")
      .select("project_id, title")
      .eq("id", uuid.parse(paymentId))
      .maybeSingle(),
    supabase
      .from("transaction_categories")
      .select("id, name")
      .eq("type", "income")
      .order("created_at"),
  ]);
  const category =
    categories.data?.find((c) => c.name === "Pembayaran Proyek") ??
    categories.data?.[0];
  if (!payment.data || !category) {
    return { values, error: "Termin atau kategori pemasukan tidak ditemukan." };
  }

  const { error } = await supabase.from("transactions").insert({
    type: "income",
    amount: parsed.data.amount,
    transaction_date: parsed.data.date,
    category_id: category.id,
    project_id: payment.data.project_id,
    project_payment_id: paymentId,
    description: payment.data.title,
  });
  if (error) {
    return {
      values,
      error:
        error.code === "23505"
          ? "Termin ini sudah ditandai diterima."
          : "Pembayaran gagal dicatat. Coba lagi.",
    };
  }

  refresh();
  return { success: "Pembayaran dicatat." };
}

export async function cancelReceipt(transactionId: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", uuid.parse(transactionId))
    .not("project_payment_id", "is", null);
  if (error) throw new Error(`receipt delete failed: ${error.code}`);

  refresh();
}
