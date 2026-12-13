import "server-only";

import { requireUser } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function getProfile() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, profession")
    .eq("user_id", user.id)
    .single();

  if (error) {
    throw new Error(`profile query failed: ${error.code}`);
  }

  return { ...data, email: user.email };
}
