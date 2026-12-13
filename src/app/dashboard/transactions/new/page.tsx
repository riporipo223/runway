import type { Metadata } from "next";
import { Suspense } from "react";

import { FreshOnNavigation } from "@/components/form";
import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import { todayInJakarta } from "@/domain/dates";
import { getTransactionOptions } from "@/features/transactions/queries";
import { TransactionForm } from "@/features/transactions/transaction-form";

export const metadata: Metadata = { title: "Tambah transaksi - Runway" };

type SearchParams = PageProps<"/dashboard/transactions/new">["searchParams"];

async function NewTransaction({ params }: { params: SearchParams }) {
  const { type, project } = await params;
  const { categories, projects, obligations } = await getTransactionOptions();
  const today = todayInJakarta();

  return (
    <FreshOnNavigation>
      <TransactionForm
        id={null}
        categories={categories}
        projects={projects}
        obligations={obligations}
        today={today}
        initial={{
          type: type === "income" ? "income" : "expense",
          amount: "",
          date: today,
          categoryId: "",
          projectId: projects.find((p) => p.id === project)?.id ?? "",
          obligationId: "",
          description: "",
        }}
      />
    </FreshOnNavigation>
  );
}

export default function NewTransactionPage({
  searchParams,
}: PageProps<"/dashboard/transactions/new">) {
  return (
    <div className="grid max-w-lg gap-6">
      <PageHeader title="Tambah transaksi" />
      <Suspense fallback={<PageSkeleton />}>
        <NewTransaction params={searchParams} />
      </Suspense>
    </div>
  );
}
