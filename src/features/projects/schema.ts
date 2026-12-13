import { z } from "zod";

import {
  date,
  optional,
  pastDate,
  requiredText,
  rupiah,
} from "@/features/schema";

export const projectStatuses = {
  prospect: "Prospek",
  active: "Aktif",
  on_hold: "Ditunda",
  completed: "Selesai",
  cancelled: "Batal",
} as const;

export const paymentKinds = {
  deposit: "Uang muka (DP)",
  milestone: "Termin",
  final: "Pelunasan",
} as const;

export const projectSchema = z
  .object({
    name: requiredText("nama proyek", 160),
    clientName: requiredText("nama klien", 160),
    value: rupiah({ allowZero: true }),
    startDate: optional(date),
    deadline: optional(date),
    status: z.enum(["prospect", "active", "on_hold", "completed", "cancelled"]),
  })
  .refine((p) => !p.startDate || !p.deadline || p.deadline >= p.startDate, {
    path: ["deadline"],
    message: "Tenggat tidak boleh sebelum tanggal mulai.",
  });

export const paymentSchema = z.object({
  title: requiredText("nama termin", 120),
  kind: z.enum(["deposit", "milestone", "final"]),
  amount: rupiah(),
  dueDate: optional(date),
});

export const receiveSchema = z.object({
  amount: rupiah(),
  date: pastDate,
});
