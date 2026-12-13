import { describe, expect, it } from "vitest";

import { effectivePlan, type SubscriptionState } from "./entitlements";

const NOW = new Date("2026-04-15T00:00:00Z");
const PAST = "2026-04-01T00:00:00Z";
const FUTURE = "2026-05-01T00:00:00Z";

describe("effectivePlan", () => {
  it.each<[SubscriptionState["status"], string | null, "free" | "pro"]>([
    ["active", null, "pro"],
    ["active", FUTURE, "pro"],
    ["active", PAST, "free"],
    ["trialing", FUTURE, "pro"],
    ["canceled", FUTURE, "pro"],
    ["canceled", null, "free"],
    ["past_due", FUTURE, "free"],
    ["expired", FUTURE, "free"],
  ])("pro with status %s until %s is %s", (status, currentPeriodEnd, plan) => {
    expect(
      effectivePlan({ plan: "pro", status, currentPeriodEnd }, NOW),
    ).toBe(plan);
  });

  it("never upgrades a free plan", () => {
    expect(
      effectivePlan(
        { plan: "free", status: "active", currentPeriodEnd: FUTURE },
        NOW,
      ),
    ).toBe("free");
  });
});
