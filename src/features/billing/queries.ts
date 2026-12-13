import "server-only";

import { effectivePlan } from "@/domain/entitlements";
import { requireUser } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

/** The signed-in user's plan. Read only: users cannot change it. */
export async function getSubscription() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("plan, status, current_period_end")
    .single();
  if (error) throw new Error(`subscription query failed: ${error.code}`);

  return {
    plan: effectivePlan(
      {
        plan: data.plan,
        status: data.status,
        currentPeriodEnd: data.current_period_end,
      },
      new Date(),
    ),
    currentPeriodEnd: data.current_period_end,
  };
}
