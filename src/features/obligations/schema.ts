import { z } from "zod";

import { date, optional, requiredText, rupiah } from "@/features/schema";

export const frequencies = {
  monthly: "Bulanan",
  quarterly: "Per 3 bulan",
  yearly: "Tahunan",
} as const;

export const scopes = { personal: "Pribadi", business: "Bisnis" } as const;

export const obligationSchema = z
  .object({
    name: requiredText("nama kewajiban", 120),
    amount: rupiah(),
    scope: z.enum(["personal", "business"]),
    frequency: z.enum(["monthly", "quarterly", "yearly"]),
    startDate: date,
    endDate: optional(date),
  })
  .refine((o) => !o.endDate || o.endDate >= o.startDate, {
    path: ["endDate"],
    message: "Tanggal akhir tidak boleh sebelum tanggal mulai.",
  });
