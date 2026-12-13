import "server-only";

import type { ScheduledPayment } from "@/domain/forecast";
import { requireUser } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Unpaid payments of projects that are actually agreed. */
export async function getScheduledPayments(): Promise<ScheduledPayment[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_payments")
    .select(
      "amount, due_date, project:projects!project_payments_project_id_user_id_fkey(status), transactions!transactions_project_payment_id_project_id_user_id_fkey(id)",
    );
  if (error) throw new Error(`scheduled payments query failed: ${error.code}`);

  return data
    .filter(
      (p) =>
        p.project.status !== "prospect" &&
        p.project.status !== "cancelled" &&
        // The relation is one-to-one: an object, or null while unpaid.
        [p.transactions].flat().filter(Boolean).length === 0,
    )
    .map((p) => ({ amount: p.amount, dueDate: p.due_date }));
}
