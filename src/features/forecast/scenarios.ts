import { z } from "zod";

import type { Scenario } from "@/domain/forecast";

const base: Scenario = {
  noIncomeMonths: 0,
  incomeCut: 0,
  expenseIncrease: 0,
  includeScheduled: false,
};

export const presets = [
  { id: "normal", label: "Kondisi biasa", scenario: base },
  { id: "tanpa1", label: "Tanpa proyek 1 bulan", scenario: { ...base, noIncomeMonths: 1 } },
  { id: "tanpa3", label: "Tanpa proyek 3 bulan", scenario: { ...base, noIncomeMonths: 3 } },
  { id: "tanpa6", label: "Tanpa proyek 6 bulan", scenario: { ...base, noIncomeMonths: 6 } },
  { id: "turun", label: "Pemasukan turun 30%", scenario: { ...base, incomeCut: 30 } },
  { id: "naik", label: "Pengeluaran naik 20%", scenario: { ...base, expenseIncrease: 20 } },
] as const;

const whole = (max: number) => z.coerce.number().int().min(0).max(max).catch(0);

const customSchema = z.object({
  noIncomeMonths: whole(12),
  incomeCut: whole(100),
  expenseIncrease: whole(200),
  includeScheduled: z.literal("on").optional().catch(undefined),
});

/** Scenario from the URL: a preset id, or custom values. */
export function scenarioFrom(
  params: Record<string, string | string[] | undefined>,
): { id: string; label: string; scenario: Scenario } {
  const preset = presets.find((p) => p.id === params.scenario);
  if (preset) return preset;
  if (params.scenario !== "custom") return presets[0];

  const custom = customSchema.parse(params);
  return {
    id: "custom",
    label: "Skenario buatan sendiri",
    scenario: { ...custom, includeScheduled: custom.includeScheduled === "on" },
  };
}
