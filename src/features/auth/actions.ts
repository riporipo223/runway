"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { FormState } from "@/features/form-state";
import { getSiteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

import { safeNextPath } from "./redirect";
import { loginSchema, registerSchema } from "./schema";

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

const RATE_LIMITED = "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";

export async function login(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = { email: text(formData, "email") };
  const parsed = loginSchema.safeParse({
    ...values,
    password: text(formData, "password"),
  });
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.status === 429) return { values, error: RATE_LIMITED };
    if (error.code === "email_not_confirmed") {
      return { values, error: "Konfirmasi email Anda terlebih dahulu." };
    }
    if (error.code === "invalid_credentials") {
      return { values, error: "Email atau kata sandi salah." };
    }
    console.error("login failed", error.code);
    return { values, error: "Tidak dapat masuk. Coba lagi." };
  }

  redirect(safeNextPath(formData.get("next")));
}

export async function register(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = {
    fullName: text(formData, "fullName"),
    email: text(formData, "email"),
  };
  const parsed = registerSchema.safeParse({
    ...values,
    password: text(formData, "password"),
  });
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const { email, password, fullName } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${getSiteUrl()}/auth/confirm`,
    },
  });

  if (error) {
    if (error.status === 429) return { values, error: RATE_LIMITED };
    if (error.code === "weak_password") {
      return { values, error: "Kata sandi terlalu lemah." };
    }
    console.error("register failed", error.code);
    return {
      values,
      error: "Pendaftaran gagal. Jika sudah punya akun, silakan masuk.",
    };
  }

  // No session means the project requires email confirmation.
  if (!data.session) {
    return { success: `Cek ${email} untuk mengonfirmasi akun Anda.` };
  }

  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    throw new Error("logout failed");
  }

  redirect("/login");
}
