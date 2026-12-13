import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";

import { selectClassName } from "@/components/form";
import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getTransactionOptions,
  listTransactions,
} from "@/features/transactions/queries";
import { filterSchema } from "@/features/transactions/schema";
import { formatDate, formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Transaksi - Runway" };

type SearchParams = PageProps<"/dashboard/transactions">["searchParams"];

async function Transactions({ params }: { params: SearchParams }) {
  const filters = filterSchema.parse(await params);
  const [list, { categories }] = await Promise.all([
    listTransactions(filters),
    getTransactionOptions(),
  ]);
  const filtered = Boolean(
    filters.from || filters.to || filters.type || filters.category,
  );
  const pageLink = (page: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...filters, page })) {
      if (value) query.set(key, String(value));
    }
    return `/dashboard/transactions?${query}`;
  };

  return (
    <>
      <Form
        // Remounts so the inputs follow the URL.
        key={JSON.stringify(filters)}
        action="/dashboard/transactions"
        className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="grid gap-2">
          <Label htmlFor="from">Dari tanggal</Label>
          <Input id="from" name="from" type="date" defaultValue={filters.from} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="to">Sampai tanggal</Label>
          <Input id="to" name="to" type="date" defaultValue={filters.to} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="type">Jenis</Label>
          <select id="type" name="type" defaultValue={filters.type ?? ""} className={selectClassName}>
            <option value="">Semua</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="category">Kategori</Label>
          <select id="category" name="category" defaultValue={filters.category ?? ""} className={selectClassName}>
            <option value="">Semua</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="outline">
            Terapkan
          </Button>
          {filtered && (
            <Button asChild variant="ghost">
              <Link href="/dashboard/transactions">Hapus filter</Link>
            </Button>
          )}
        </div>
      </Form>

      <p className="text-sm text-muted-foreground">
        {list.count} transaksi. Pemasukan {formatRupiah(list.income)},
        pengeluaran {formatRupiah(list.expense)}.
      </p>

      {list.rows.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">
            {filtered
              ? "Tidak ada transaksi yang cocok dengan filter."
              : "Belum ada transaksi. Tambahkan pemasukan atau pengeluaran pertama Anda."}
          </CardContent>
        </Card>
      ) : (
        <ul className="divide-y rounded-lg border">
          {list.rows.map((row) => (
            <li key={row.id}>
              <Link
                href={`/dashboard/transactions/${row.id}`}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-muted/50"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {row.description ?? row.category?.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {[formatDate(row.transaction_date), row.category?.name, row.project?.name]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-medium tabular-nums">
                  {row.type === "income" ? "+" : "−"}
                  {formatRupiah(row.amount)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {list.pages > 1 && (
        <nav aria-label="Halaman" className="flex items-center gap-3 text-sm">
          {list.page > 1 && <Link href={pageLink(list.page - 1)}>Sebelumnya</Link>}
          <span className="text-muted-foreground">
            Halaman {list.page} dari {list.pages}
          </span>
          {list.page < list.pages && <Link href={pageLink(list.page + 1)}>Berikutnya</Link>}
        </nav>
      )}
    </>
  );
}

export default function TransactionsPage({
  searchParams,
}: PageProps<"/dashboard/transactions">) {
  return (
    <div className="grid gap-4">
      <PageHeader title="Transaksi">
        <Button asChild>
          <Link href="/dashboard/transactions/new">Tambah transaksi</Link>
        </Button>
      </PageHeader>
      <Suspense fallback={<PageSkeleton />}>
        <Transactions params={searchParams} />
      </Suspense>
    </div>
  );
}
