import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Runway, Summary } from "@/domain/summary";
import Link from "next/link";
import { formatRupiah } from "@/lib/format";

const months = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

function runwayExplanation({ monthlyBurn, basis, historyMonths }: Runway) {
  if (monthlyBurn === null) {
    return "Belum cukup data. Perlu pengeluaran minimal satu bulan penuh atau perkiraan pengeluaran bulanan.";
  }
  if (monthlyBurn === 0) {
    return "Belum ada pengeluaran yang bisa dipakai untuk menghitung.";
  }

  const source =
    basis === "history"
      ? `rata-rata ${historyMonths} bulan terakhir ditambah kewajiban rutin`
      : "perkiraan yang Anda isi";

  return `Saldo dibagi pengeluaran ${formatRupiah(monthlyBurn)} per bulan (${source}), tanpa pemasukan baru.`;
}

function RunwayCard({ runway }: { runway: Runway }) {
  return (
    <Card className="sm:col-span-2">
      <CardHeader>
        <CardDescription>Financial runway</CardDescription>
        <CardTitle className="text-4xl font-semibold tracking-tight">
          {runway.months === null
            ? "Belum dapat dihitung"
            : `± ${months.format(runway.months)} bulan`}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-1 text-sm text-muted-foreground">
        <p>{runwayExplanation(runway)}</p>
        <p>Ini perkiraan, bukan jaminan.</p>
      </CardContent>
    </Card>
  );
}

function StatCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tracking-tight">
          {value}
        </CardTitle>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </CardHeader>
    </Card>
  );
}

function SafeToSpendCard({ safe }: { safe: Summary["safeToSpend"] }) {
  return (
    <Card className="sm:col-span-2 lg:col-span-1">
      <CardHeader>
        <CardDescription>Aman dipakai</CardDescription>
        <CardTitle className="text-3xl font-semibold tracking-tight">
          {safe === null
            ? "Belum dapat dihitung"
            : formatRupiah(Math.max(0, safe.amount))}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2 text-sm text-muted-foreground">
        {safe !== null && safe.amount < 0 && (
          <p>Saldo kurang {formatRupiah(-safe.amount)} dari target cadangan.</p>
        )}
        <p>Perkiraan setelah cadangan pengeluaran, pajak, dan tabungan.</p>
        <Link href="/dashboard/forecast" className="text-foreground underline">
          Lihat rinciannya
        </Link>
      </CardContent>
    </Card>
  );
}

export function SummaryCards({ summary }: { summary: Summary }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RunwayCard runway={summary.runway} />
      <SafeToSpendCard safe={summary.safeToSpend} />
      <StatCard label="Saldo tersedia" value={formatRupiah(summary.balance)} />
      <StatCard
        label="Pemasukan bulan ini"
        value={formatRupiah(summary.monthIncome)}
      />
      <StatCard
        label="Pengeluaran bulan ini"
        value={formatRupiah(summary.monthExpense)}
      />
      <StatCard
        label="Arus kas bersih bulan ini"
        value={formatRupiah(summary.netCashFlow)}
        note={summary.netCashFlow < 0 ? "Defisit" : undefined}
      />
      <StatCard
        label="Tagihan belum dibayar klien"
        value={formatRupiah(summary.outstanding)}
      />
      <StatCard
        label="Proyek aktif"
        value={String(summary.activeProjects)}
      />
    </div>
  );
}
