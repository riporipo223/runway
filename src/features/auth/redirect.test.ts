import { describe, expect, it } from "vitest";

import { safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it("keeps dashboard paths with their query", () => {
    expect(safeNextPath("/dashboard/settings?tab=1")).toBe(
      "/dashboard/settings?tab=1",
    );
  });

  it.each([
    undefined,
    "",
    "https://evil.example",
    "//evil.example/dashboard",
    "/\\evil.example/dashboard",
    "/login",
    "/dashboardevil",
    "/dashboard/../login",
  ])("falls back for %j", (value) => {
    expect(safeNextPath(value)).toBe("/dashboard");
  });
});
