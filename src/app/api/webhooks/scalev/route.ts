import { applyPaymentEvent } from "@/features/billing/apply-event";
import { verifyScalevWebhook } from "@/features/billing/scalev";

export async function POST(request: Request) {
  const event = await verifyScalevWebhook(request);
  if (!event) {
    return Response.json({ error: "not configured" }, { status: 503 });
  }

  // A thrown error returns 500, so the provider retries the delivery.
  const result = await applyPaymentEvent(event);
  return Response.json({ result });
}
