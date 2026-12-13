import type { Metadata } from "next";
import { Suspense } from "react";

import { ConfirmAction, FreshOnNavigation } from "@/components/form";
import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import { todayInJakarta } from "@/domain/dates";
import { deleteTransaction } from "@/features/transactions/actions";
import {
  getTransaction,
  getTransactionOptions,
} from "@/features/transactions/queries";
import { TransactionForm } from "@/features/transactions/transaction-form";
import { formatAmountInput } from "@/lib/format";

export const metadata: Metadata = { title: "Ubah transaksi - Runway" };

type Params = PageProps<"/dashboard/transactions/[id]">["params"];

async function EditTransaction({ params }: { params: Params }) {
  const { id } = await params;
  const [transaction, { categories, projects, obligations }] = await Promise.all([
    getTransaction(id),
    getTransactionOptions(),
  ]);

  return (
    <FreshOnNavigation>
      <TransactionForm
        id={transaction.id}
        categories={categories}
        projects={projects}
        obligations={obligations}
        today={todayInJakarta()}
        linkedToPayment={transaction.project_payment_id !== null}
        initial={{
          type: transaction.type,
          amount: formatAmountInput(transaction.amount),
          date: transaction.transaction_date,
          categoryId: transaction.category_id,
          projectId: transaction.project_id ?? "",
          obligationId: transaction.recurring_obligation_id ?? "",
          description: transaction.description ?? "",
        }}
      />
      <ConfirmAction
        action={deleteTransaction.bind(null, transaction.id)}
        label="Hapus"
        warning={
          transaction.project_payment_id
            ? "Termin proyek akan kembali berstatus belum diterima."
            : "Tidak bisa dibatalkan."
        }
      />
    </FreshOnNavigation>
  );
}

export default function EditTransactionPage({
  params,
}: PageProps<"/dashboard/transactions/[id]">) {
  return (
    <div className="grid max-w-lg justify-items-stretch gap-6">
      <PageHeader title="Ubah transaksi" />
      <Suspense fallback={<PageSkeleton />}>
        <EditTransaction params={params} />
      </Suspense>
    </div>
  );
}
