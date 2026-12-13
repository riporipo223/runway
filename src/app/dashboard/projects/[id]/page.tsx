import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ConfirmAction, FreshOnNavigation } from "@/components/form";
import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { todayInJakarta } from "@/domain/dates";
import {
  cancelReceipt,
  deletePayment,
  deleteProject,
} from "@/features/projects/actions";
import {
  PaymentForm,
  ProjectForm,
  ReceiveForm,
} from "@/features/projects/forms";
import { getProject } from "@/features/projects/queries";
import { paymentKinds } from "@/features/projects/schema";
import { formatAmountInput, formatDate, formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Detail proyek - Runway" };

type Params = PageProps<"/dashboard/projects/[id]">["params"];

async function ProjectDetail({ params }: { params: Params }) {
  const { id } = await params;
  const { project, payments, expenses, totals } = await getProject(id);
  const today = todayInJakarta();
  const planned = payments.reduce((sum, p) => sum + p.amount, 0);
  const figures = [
    ["Nilai proyek", project.value],
    ["Sudah diterima", totals.received],
    ["Sisa tagihan", totals.outstanding],
    ["Biaya proyek", totals.expense],
    ["Untung sejauh ini", totals.profit],
  ] as const;

  return (
    <FreshOnNavigation>
      <PageHeader title={project.name} />

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {figures.map(([label, value]) => (
          <div key={label} className="rounded-lg border p-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-semibold tabular-nums">{formatRupiah(value)}</dd>
          </div>
        ))}
      </dl>

      <Card>
        <CardHeader>
          <CardTitle>Termin pembayaran</CardTitle>
          {planned > project.value && (
            <CardDescription className="text-destructive">
              Total termin {formatRupiah(planned)} melebihi nilai proyek.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="grid gap-6">
          {payments.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada termin.</p>
          ) : (
            <ul className="divide-y">
              {payments.map((payment) => (
                <li key={payment.id} className="grid gap-2 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-medium">{payment.title}</span>
                    <span className="text-sm tabular-nums">{formatRupiah(payment.amount)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {paymentKinds[payment.kind]}
                    {payment.due_date && ` · Jatuh tempo ${formatDate(payment.due_date)}`}
                    {payment.received
                      ? ` · Diterima ${formatRupiah(payment.received.amount)} pada ${formatDate(payment.received.transaction_date)}`
                      : payment.due_date && payment.due_date < today
                        ? " · Lewat jatuh tempo"
                        : " · Belum diterima"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {payment.received ? (
                      <ConfirmAction
                        action={cancelReceipt.bind(null, payment.received.id)}
                        label="Batalkan penerimaan"
                        warning="Transaksi pemasukannya akan dihapus."
                      />
                    ) : (
                      <ReceiveForm
                        paymentId={payment.id}
                        amount={formatAmountInput(payment.amount)}
                        today={today}
                      />
                    )}
                    <ConfirmAction
                      action={deletePayment.bind(null, payment.id)}
                      label="Hapus termin"
                      warning={
                        payment.received
                          ? "Pemasukan yang sudah dicatat tetap ada."
                          : "Tidak bisa dibatalkan."
                      }
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <PaymentForm projectId={project.id} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Biaya proyek</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/transactions/new?type=expense&project=${project.id}`}>
              Tambah biaya
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada biaya.</p>
          ) : (
            <ul className="divide-y text-sm">
              {expenses.map((expense) => (
                <li key={expense.id}>
                  <Link
                    href={`/dashboard/transactions/${expense.id}`}
                    className="flex justify-between gap-4 py-2 hover:underline"
                  >
                    <span className="truncate">
                      {formatDate(expense.transaction_date)}
                      {expense.description && ` · ${expense.description}`}
                    </span>
                    <span className="tabular-nums">{formatRupiah(expense.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data proyek</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <ProjectForm
            id={project.id}
            initial={{
              name: project.name,
              clientName: project.client_name,
              value: formatAmountInput(project.value),
              startDate: project.start_date ?? "",
              deadline: project.deadline ?? "",
              status: project.status,
            }}
          />
          <div>
            <ConfirmAction
              action={deleteProject.bind(null, project.id)}
              label="Hapus proyek"
              warning="Termin ikut terhapus. Transaksi tetap ada."
            />
          </div>
        </CardContent>
      </Card>
    </FreshOnNavigation>
  );
}

export default function ProjectPage({
  params,
}: PageProps<"/dashboard/projects/[id]">) {
  return (
    <div className="grid gap-4">
      <Suspense fallback={<PageSkeleton />}>
        <ProjectDetail params={params} />
      </Suspense>
    </div>
  );
}
