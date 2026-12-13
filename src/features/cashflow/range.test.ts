import { describe, expect, it } from "vitest";

import { cashFlowRange } from "./range";

const TODAY = "2026-04-15";

describe("cashFlowRange", () => {
  it("defaults to the last six months", () => {
    expect(cashFlowRange({}, TODAY)).toEqual({
      from: "2025-11",
      to: "2026-04",
      preset: 6,
    });
  });

  it("orders a reversed range", () => {
    expect(
      cashFlowRange({ from: "2026-03", to: "2026-01" }, TODAY),
    ).toMatchObject({ from: "2026-01", to: "2026-03" });
  });

  it("stays out of the future and within the limit", () => {
    expect(
      cashFlowRange({ from: "1990-01", to: "2099-01" }, TODAY),
    ).toMatchObject({ from: "2021-05", to: "2026-04" });
    expect(cashFlowRange({ from: "2030-01" }, TODAY)).toMatchObject({
      from: "2026-04",
      to: "2026-04",
    });
  });

  it("ignores unusable values", () => {
    expect(cashFlowRange({ from: "2026-13", months: "999" }, TODAY).preset).toBe(
      6,
    );
  });
});
