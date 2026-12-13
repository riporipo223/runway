import { describe, expect, it } from "vitest";

import { projectSchema } from "./projects/schema";
import { filterSchema, transactionSchema } from "./transactions/schema";

const transaction = {
  type: "expense",
  amount: "150.000",
  date: "2026-01-02",
  categoryId: "00000000-0000-0000-0000-000000000001",
  projectId: "",
  obligationId: "",
  description: "",
};

describe("transactionSchema", () => {
  it("turns form text into stored values", () => {
    expect(transactionSchema.parse(transaction)).toMatchObject({
      amount: 150_000,
      projectId: null,
      description: null,
    });
  });

  it.each([
    { amount: "0" },
    { amount: "-1" },
    { date: "2026-02-30" },
    { date: "2999-01-01" },
    { categoryId: "" },
  ])("rejects %j", (override) => {
    expect(
      transactionSchema.safeParse({ ...transaction, ...override }).success,
    ).toBe(false);
  });
});

describe("filterSchema", () => {
  it("drops values that are not usable", () => {
    expect(filterSchema.parse({ from: "x", type: "y", page: "-2" })).toEqual({
      page: 1,
    });
  });
});

describe("projectSchema", () => {
  it("rejects a deadline before the start date", () => {
    const result = projectSchema.safeParse({
      name: "Logo",
      clientName: "Klien",
      value: "1.000.000",
      startDate: "2026-05-02",
      deadline: "2026-05-01",
      status: "active",
    });

    expect(result.success).toBe(false);
  });
});
