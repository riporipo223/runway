"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/features/auth/session";
import type { FormState } from "@/features/form-state";
import { createClient } from "@/lib/supabase/server";

import { profileSchema } from "./schema";

export async function updateProfile(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const values = {
    fullName: String(formData.get("fullName") ?? ""),
    profession: String(formData.get("profession") ?? ""),
  };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      profession: parsed.data.profession,
    })
    .eq("user_id", user.id)
    .select("user_id")
    .single();

  if (error) {
    console.error("profile update failed", error.code);
    return { values, error: "Profil gagal disimpan. Coba lagi." };
  }

  revalidatePath("/dashboard", "layout");
  return { values, success: "Profil tersimpan." };
}
