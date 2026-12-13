import "server-only";

import { notFound } from "next/navigation";

import { projectTotals, type TransactionInput } from "@/domain/summary";
import { requireUser } from "@/features/auth/session";
import { uuid } from "@/features/schema";
import { fetchAll } from "@/lib/supabase/fetch-all";
import { createClient } from "@/lib/supabase/server";

export async function listProjects() {
  await requireUser();
  const supabase = await createClient();

  const [projects, rows] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .order("deadline", { ascending: true, nullsFirst: false })
      .order("name"),
    fetchAll("project transactions", (from, to) =>
      supabase
        .from("transactions")
        .select("type, amount, transaction_date, project_id")
        .not("project_id", "is", null)
        .order("id")
        .range(from, to),
    ),
  ]);
  if (projects.error) {
    throw new Error(`projects query failed: ${projects.error.code}`);
  }

  const transactions: TransactionInput[] = rows.map((row) => ({
    type: row.type,
    amount: row.amount,
    date: row.transaction_date,
    projectId: row.project_id,
    obligationId: null,
  }));

  return projects.data.map((project) => ({
    ...project,
    totals: projectTotals(project, transactions),
  }));
}

export async function getProject(id: string) {
  await requireUser();
  if (!uuid.safeParse(id).success) notFound();

  const supabase = await createClient();
  const [project, payments, rows] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("project_payments")
      .select("*")
      .eq("project_id", id)
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("created_at"),
    fetchAll("project transactions", (from, to) =>
      supabase
        .from("transactions")
        .select(
          "id, type, amount, transaction_date, description, project_payment_id",
        )
        .eq("project_id", id)
        .order("transaction_date", { ascending: false })
        .order("id")
        .range(from, to),
    ),
  ]);
  const error = project.error ?? payments.error;
  if (error) throw new Error(`project query failed: ${error.code}`);
  if (!project.data) notFound();

  const totals = projectTotals(
    project.data,
    rows.map((row) => ({
      type: row.type,
      amount: row.amount,
      date: row.transaction_date,
      projectId: id,
      obligationId: null,
    })),
  );

  return {
    project: project.data,
    payments: (payments.data ?? []).map((payment) => ({
      ...payment,
      received: rows.find((r) => r.project_payment_id === payment.id) ?? null,
    })),
    expenses: rows.filter((r) => r.type === "expense"),
    totals,
  };
}
