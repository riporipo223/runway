export type Plan = "free" | "pro";

export type SubscriptionState = {
  plan: Plan;
  status: "active" | "trialing" | "past_due" | "canceled" | "expired";
  currentPeriodEnd: string | null;
};

export const features = {
  transactions: "Transaksi",
  projects: "Proyek dan termin",
  cashFlow: "Arus kas",
  forecast: "Proyeksi dan skenario",
  safeToSpend: "Aman dipakai",
} as const;

export type Feature = keyof typeof features;

const all = Object.keys(features) as Feature[];

/** No limits yet: both plans include everything. Restrict `free` here later. */
export const planFeatures: Record<Plan, readonly Feature[]> = {
  free: all,
  pro: all,
};

/**
 * The plan the user may use right now. A cancelled subscription lasts until the
 * paid period ends; anything unpaid or expired falls back to free.
 */
export function effectivePlan(
  { plan, status, currentPeriodEnd }: SubscriptionState,
  now: Date,
): Plan {
  if (plan !== "pro") return "free";

  const ended =
    currentPeriodEnd !== null && new Date(currentPeriodEnd) <= now;
  if (status === "active" || status === "trialing") {
    return ended ? "free" : "pro";
  }
  if (status === "canceled") {
    return currentPeriodEnd !== null && !ended ? "pro" : "free";
  }
  return "free";
}
