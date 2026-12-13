import { z } from "zod";

import { optional, pastDate, rupiah } from "@/features/schema";

/** Accepts "2,5" or "2.5". */
const percent = z
  .string()
  .trim()
  .regex(/^\d{1,3}([.,]\d{1,2})?$/, "Masukkan persen, contoh 2,5.")
  .transform((text) => Number(text.replace(",", ".")))
  .refine((value) => value <= 100, "Maksimal 100 persen.");

export const financeSchema = z.object({
  openingBalance: rupiah({ allowZero: true }),
  openingBalanceDate: pastDate,
  estimatedPersonalExpense: optional(rupiah({ allowZero: true })),
  estimatedBusinessExpense: optional(rupiah({ allowZero: true })),
  taxReservePercent: percent,
  plannedMonthlySavings: rupiah({ allowZero: true }),
  safetyMonths: z
    .string()
    .trim()
    .regex(/^\d{1,2}$/, "Masukkan angka 0 sampai 24.")
    .transform(Number)
    .refine((value) => value <= 24, "Masukkan angka 0 sampai 24."),
});
