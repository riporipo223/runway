import "server-only";

import type { Enums } from "@/types/database.types";

/** A provider notification, after its authenticity has been proven. */
export type PaymentEvent = {
  eventId: string;
  occurredAt: string;
  userId: string;
  plan: Enums<"subscription_plan">;
  status: Enums<"subscription_status">;
  providerSubscriptionId?: string;
  currentPeriodEnd?: string;
};

/**
 * Scalev is not connected, so no request can be proven genuine and every one is
 * rejected. Before returning events here:
 *  1. verify the signature over the raw body, as Scalev documents it;
 *  2. map the order to our user id through a reference this server created,
 *     never through an email or id typed by the buyer;
 *  3. check the product and the amount paid.
 */
export async function verifyScalevWebhook(
  request: Request,
): Promise<PaymentEvent | null> {
  void request;
  return null;
}
