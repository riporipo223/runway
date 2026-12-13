"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/features/auth/session";
import { formValues, type FormState } from "@/features/form-state";
import { uuid } from "@/features/schema";
import { createClient } from "@/lib/supabase/server";

import { obligationSchema } from "./schema";

/** `id` is null when creating. */
export async function saveObligation(
  id: string | null,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const values = formValues(formData, [
    "name",
    "amount",
    "scope",
    "frequency",
    "startDate",
    "endDate",
  ]);
  const parsed = obligationSchema.safeParse(values);
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const { startDate, endDate, ...rest } = parsed.data;
  const row = { ...rest, start_date: startDate, end_date: endDate };
  const { error } =
    id === null
      ? await supabase.from("recurring_obligations").insert(row)
      : await supabase
          .from("recurring_obligations")
          .update(row)
          .eq("id", uuid.parse(id))
          .select("id")
          .single();
  if (error) return { values, error: "Kewajiban gagal disimpan. Coba lagi." };

  revalidatePath("/dashboard", "layout");
  return {
    values: id === null ? undefined : values,
    success: "Kewajiban tersimpan.",
  };
}

export async function deleteObligation(id: string) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("recurring_obligations")
    .delete()
    .eq("id", uuid.parse(id));
  if (error) throw new Error(`obligation delete failed: ${error.code}`);

  revalidatePath("/dashboard", "layout");
}
