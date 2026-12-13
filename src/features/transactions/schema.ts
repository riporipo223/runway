import { z } from "zod";

import { date, optional, pastDate, rupiah, uuid } from "@/features/schema";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: rupiah(),
  date: pastDate,
  categoryId: uuid,
  projectId: optional(uuid),
  obligationId: optional(uuid),
  description: optional(z.string().trim().max(500, "Maksimal 500 karakter.")),
});

/** Filters come from the URL, so bad values are ignored rather than reported. */
export const filterSchema = z.object({
  from: date.optional().catch(undefined),
  to: date.optional().catch(undefined),
  type: z.enum(["income", "expense"]).optional().catch(undefined),
  category: uuid.optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
});

export type TransactionFilters = z.infer<typeof filterSchema>;
