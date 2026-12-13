import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { todayInJakarta } from "@/domain/dates";
import { monthlySeries } from "@/domain/summary";
import { cashFlowRange } from "@/features/cashflow/range";
import { DashboardCharts } from "@/features/dashboard/charts";
import { getSummaryInput } from "@/features/dashboard/queries";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Arus kas - Runway" };

type SearchParams = PageProps<"/dashboard/cash-flow">["searchParams"];

async function CashFlow({ params }: { params: SearchParams }) {
  const query = await params;
  const input = await getSummaryInput();
  const today = todayInJakarta();
  const { from, to, preset } = cashFlowRange(query, today);
  const monthly = monthlySeries(input, from, to, today);

  const income = monthly.reduce((sum, m) => sum + m.income, 0);
  const expense = monthly.reduce((sum, m) => sum + m.expense, 0);
  const totals = [
    ["Total pemasukan", income],
    ["Total pengeluaran", expense],
    ["Arus kas bersih", income - expense],
    ["Rata-rata bersih per bulan", Math.round((income - expense) / monthly.length)],
  ] as const;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex gap-2">
          {[3, 6, 12].map((months) => (
            <Button key={months} asChild size="sm" variant={preset === months ? "default" : "outline"}>
              <Link href={`/dashboard/cash-flow?months=${months}`}>{months} bulan</Link>
            </Button>
          ))}
        </div>
        <Form
          key={`${from}-${to}`}
          action="/dashboard/cash-flow"
          className="flex flex-wrap items-end gap-2"
        >
          <div className="grid gap-1">
            <Label htmlFor="from">Dari bulan</Label>
            <Input id="from" name="from" type="month" defaultValue={from} />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="to">Sampai bulan</Label>
            <Input id="to" name="to" type="month" defaultValue={to} />
          </div>
          <Button type="submit" variant="outline">
            Terapkan
          </Button>
        </Form>
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {totals.map(([label, value]) => (
          <div key={label} className="rounded-lg border p-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-semibold tabular-nums">{formatRupiah(value)}</dd>
          </div>
        ))}
      </dl>

      <DashboardCharts monthly={monthly} tableOpen />
    </>
  );
}

export default function CashFlowPage({
  searchParams,
}: PageProps<"/dashboard/cash-flow">) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <PageHeader title="Arus kas" />
      <Suspense fallback={<PageSkeleton />}>
        <CashFlow params={searchParams} />
      </Suspense>
    </div>
  );
}
