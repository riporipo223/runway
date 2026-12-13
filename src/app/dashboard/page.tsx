import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { todayInJakarta } from "@/domain/dates";
import { computeSummary } from "@/domain/summary";
import { DashboardCharts } from "@/features/dashboard/charts";
import { demoSummaryInput } from "@/features/dashboard/demo";
import { getSummaryInput } from "@/features/dashboard/queries";
import { SummaryCards } from "@/features/dashboard/summary-cards";
import { getProfile } from "@/features/profile/queries";

export const metadata: Metadata = { title: "Dasbor - Runway" };

type SearchParams = PageProps<"/dashboard">["searchParams"];

async function Overview({ params }: { params: SearchParams }) {
  const demo = (await params).demo === "1";
  // Also verifies the session, in demo mode too.
  const profile = await getProfile();
  const real = demo ? null : await getSummaryInput();
  const today = todayInJakarta();
  const input = real ?? demoSummaryInput(today);
  const summary = computeSummary(input, today);
  const empty =
    real !== null &&
    real.transactions.length === 0 &&
    real.projects.length === 0;

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        Halo, {profile.full_name ?? profile.email}
      </h1>

      {demo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed p-4 text-sm">
          <p>
            <strong>Data contoh.</strong> Semua angka di halaman ini karangan,
            bukan data Anda.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">Kembali ke data saya</Link>
          </Button>
        </div>
      )}

      {empty ? (
        <Card>
          <CardHeader>
            <CardTitle>Belum ada data keuangan</CardTitle>
          </CardHeader>
          <CardContent className="grid justify-items-start gap-4 text-sm text-muted-foreground">
            <p>
              Mulai dengan mengisi saldo awal, lalu catat transaksi atau
              tambahkan proyek.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link href="/dashboard/settings">Isi saldo awal</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/transactions/new">Tambah transaksi</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/dashboard?demo=1">Lihat data contoh</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <SummaryCards summary={summary} />
          <DashboardCharts monthly={summary.monthly} />
        </>
      )}
    </>
  );
}

function OverviewSkeleton() {
  return (
    <div className="grid gap-4" role="status" aria-label="Memuat">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-36" />
      <Skeleton className="h-64" />
    </div>
  );
}

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview params={searchParams} />
      </Suspense>
    </div>
  );
}
