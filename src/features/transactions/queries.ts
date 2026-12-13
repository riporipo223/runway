import "server-only";

import { notFound } from "next/navigation";

import { requireUser } from "@/features/auth/session";
import { uuid } from "@/features/schema";
import { fetchAll } from "@/lib/supabase/fetch-all";
import { createClient } from "@/lib/supabase/server";

import type { TransactionFilters } from "./schema";

export const PAGE_SIZE = 50;

export async function getTransactionOptions() {
  await requireUser();
  const supabase = await createClient();
  const [categories, projects, obligations] = await Promise.all([
    supabase.from("transaction_categories").select("id, name, type").order("name"),
    supabase.from("projects").select("id, name").order("name"),
    supabase.from("recurring_obligations").select("id, name").order("name"),
  ]);
  const error = categories.error ?? projects.error ?? obligations.error;
  if (error || !categories.data || !projects.data || !obligations.data) {
    throw new Error(`options query failed: ${error?.code}`);
  }

  return {
    categories: categories.data,
    projects: projects.data,
    obligations: obligations.data,
  };
}

export async function listTransactions(filters: TransactionFilters) {
  await requireUser();
  const supabase = await createClient();

  // All matching rows are read so the totals cover the whole filter.
  const rows = await fetchAll("transactions", (from, to) => {
    let query = supabase
      .from("transactions")
      .select(
        "id, type, amount, transaction_date, description, project_payment_id, category:transaction_categories!transactions_category_id_type_user_id_fkey(name), project:projects!transactions_project_id_user_id_fkey(name)",
      );
    if (filters.from) query = query.gte("transaction_date", filters.from);
    if (filters.to) query = query.lte("transaction_date", filters.to);
    if (filters.type) query = query.eq("type", filters.type);
    if (filters.category) query = query.eq("category_id", filters.category);

    return query
      .order("transaction_date", { ascending: false })
      .order("id")
      .range(from, to);
  });

  const total = (type: "income" | "expense") =>
    rows.reduce((sum, r) => (r.type === type ? sum + r.amount : sum), 0);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);

  return {
    rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    count: rows.length,
    income: total("income"),
    expense: total("expense"),
    page,
    pages,
  };
}

export async function getTransaction(id: string) {
  await requireUser();
  if (!uuid.safeParse(id).success) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`transaction query failed: ${error.code}`);
  if (!data) notFound();

  return data;
}
