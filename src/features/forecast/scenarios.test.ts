import { describe, expect, it } from "vitest";

import { scenarioFrom } from "./scenarios";

describe("scenarioFrom", () => {
  it("falls back to the normal preset", () => {
    expect(scenarioFrom({ scenario: "nope" }).id).toBe("normal");
  });

  it("reads custom values and drops unusable ones", () => {
    expect(
      scenarioFrom({
        scenario: "custom",
        noIncomeMonths: "2",
        incomeCut: "500",
        includeScheduled: "on",
      }).scenario,
    ).toEqual({
      noIncomeMonths: 2,
      incomeCut: 0,
      expenseIncrease: 0,
      includeScheduled: true,
    });
  });
});
