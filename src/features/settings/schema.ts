import { z } from "zod";

import { optional, pastDate, rupiah } from "@/features/schema";

export const financeSchema = z.object({
  openingBalance: rupiah({ allowZero: true }),
  openingBalanceDate: pastDate,
  estimatedPersonalExpense: optional(rupiah({ allowZero: true })),
  estimatedBusinessExpense: optional(rupiah({ allowZero: true })),
});
