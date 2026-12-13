import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

import type { PaymentEvent } from "./scalev";

/** The only path that changes a subscription. */
export async function applyPaymentEvent(event: PaymentEvent) {
  const { data, error } = await createAdminClient().rpc(
    "apply_subscription_event",
    {
      p_provider: "scalev",
      p_event_id: event.eventId,
      p_occurred_at: event.occurredAt,
      p_user_id: event.userId,
      p_plan: event.plan,
      p_status: event.status,
      p_provider_subscription_id: event.providerSubscriptionId,
      p_current_period_end: event.currentPeriodEnd,
    },
  );
  if (error) throw new Error(`payment event failed: ${error.code}`);

  return data;
}
