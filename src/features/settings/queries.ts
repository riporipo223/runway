import "server-only";

import { requireUser } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function getFinanceSettings() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("financial_settings")
    .select("*")
    .single();
  if (error) throw new Error(`settings query failed: ${error.code}`);

  return data;
}
