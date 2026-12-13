import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { todayInJakarta } from "@/domain/dates";
import {
  averageMonthlyIncome,
  forecast,
  type Scenario,
} from "@/domain/forecast";
import { computeSummary } from "@/domain/summary";
import { getSummaryInput } from "@/features/dashboard/queries";
import { ForecastChart } from "@/features/forecast/chart";
import { getScheduledPayments } from "@/features/forecast/queries";
import { presets, scenarioFrom } from "@/features/forecast/scenarios";
import { formatMonth, formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Proyeksi - Runway" };

type SearchParams = PageProps<"/dashboard/forecast">["searchParams"];

function Breakdown({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-2 text-sm">
      {rows.map(([label, value], index) => (
        <div
          key={label}
          className={`flex justify-between gap-4 ${index === rows.length - 1 ? "border-t pt-2 font-semibold" : ""}`}
        >
          <dt>{label}</dt>
          <dd className="shrink-0 tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

async function ForecastContent({ params }: { params: SearchParams }) {
  const query = await params;
  const [input, scheduled] = await Promise.all([
    getSummaryInput(),
    getScheduledPayments(),
  ]);
  const today = todayInJakarta();
  const { balance, runway, safeToSpend } = computeSummary(input, today);
  const { monthlyBurn } = runway;

  if (monthlyBurn === null || safeToSpend === null) {
    return (
      <Card>
        <CardContent className="grid justify-items-start gap-4 text-sm text-muted-foreground">
          <p>
            Proyeksi membutuhkan data pengeluaran: minimal satu bulan penuh
            transaksi, atau perkiraan pengeluaran bulanan.
          </p>
          <Button asChild>
            <Link href="/dashboard/settings">Isi perkiraan pengeluaran</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const usual = averageMonthlyIncome(input, today);
  const run = (scenario: Scenario) =>
    forecast({
      balance,
      usualIncome: usual.amount,
      monthlyExpense: monthlyBurn,
      scheduled,
      scenario,
      today,
    });
  const selected = scenarioFrom(query);
  const result = run(selected.scenario);
  const last = result.points[result.points.length - 1];
  const shortfall = (month: string | null) =>
    month === null ? "Cukup 12 bulan" : `Habis ${formatMonth(month)}`;

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Aman dipakai</CardTitle>
            <CardDescription>
              Tagihan yang belum diterima tidak dihitung.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Breakdown
              rows={[
                ["Saldo tersedia", formatRupiah(balance)],
                [
                  `Cadangan pengeluaran (${input.settings.safetyMonths} bulan)`,
                  formatRupiah(-safeToSpend.expenseReserve),
                ],
                [
                  `Cadangan pajak (${input.settings.taxReservePercent.toLocaleString("id-ID")}% pemasukan tahun ini, dikurangi pajak dibayar)`,
                  formatRupiah(-safeToSpend.taxReserve),
                ],
                ["Target tabungan bulan ini", formatRupiah(-safeToSpend.savingsReserve)],
                [
                  safeToSpend.amount < 0 ? "Kekurangan cadangan" : "Aman dipakai",
                  formatRupiah(safeToSpend.amount),
                ],
              ]}
            />
            <Link href="/dashboard/settings" className="text-sm underline">
              Ubah asumsi
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              Runway ± {(runway.months ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })} bulan
            </CardTitle>
            <CardDescription>Saldo dibagi pengeluaran per bulan.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Breakdown
              rows={[
                ["Kewajiban rutin", formatRupiah(runway.obligationsMonthly)],
                [
                  runway.basis === "history"
                    ? `Pengeluaran lain (rata-rata ${runway.historyMonths} bulan)`
                    : "Tambahan dari perkiraan Anda",
                  formatRupiah(runway.otherMonthly),
                ],
                ["Pengeluaran per bulan", formatRupiah(monthlyBurn)],
              ]}
            />
            <p className="text-sm text-muted-foreground">
              {usual.months === 0
                ? "Belum ada riwayat satu bulan penuh, jadi proyeksi menganggap tidak ada pemasukan rutin."
                : `Pemasukan biasa: ${formatRupiah(usual.amount)} per bulan (rata-rata ${usual.months} bulan terakhir).`}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Simulasi skenario</CardTitle>
          <CardDescription>
            12 bulan mulai bulan depan. Ini perkiraan, bukan jaminan atau nasihat
            keuangan.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <Button
                key={preset.id}
                asChild
                size="sm"
                variant={selected.id === preset.id ? "default" : "outline"}
              >
                <Link href={`/dashboard/forecast?scenario=${preset.id}`} scroll={false}>
                  {preset.label}
                </Link>
              </Button>
            ))}
          </div>

          <Form
            key={JSON.stringify(selected.scenario)}
            action="/dashboard/forecast"
            scroll={false}
            className="grid items-end gap-3 sm:grid-cols-4"
          >
            <input type="hidden" name="scenario" value="custom" />
            {(
              [
                ["noIncomeMonths", "Bulan tanpa proyek", 12],
                ["incomeCut", "Pemasukan turun (%)", 100],
                ["expenseIncrease", "Pengeluaran naik (%)", 200],
              ] as const
            ).map(([name, label, max]) => (
              <div key={name} className="grid gap-2">
                <Label htmlFor={name}>{label}</Label>
                <Input
                  id={name}
                  name={name}
                  type="number"
                  min={0}
                  max={max}
                  defaultValue={selected.scenario[name]}
                />
              </div>
            ))}
            <Button type="submit" variant="outline">
              Hitung
            </Button>
            <label className="flex items-center gap-2 text-sm sm:col-span-4">
              <input
                type="checkbox"
                name="includeScheduled"
                defaultChecked={selected.scenario.includeScheduled}
              />
              Hitung termin proyek yang belum dibayar sesuai jatuh temponya
            </label>
          </Form>

          <p role="status" className="text-sm font-medium">
            {selected.label}:{" "}
            {result.shortfallMonth
              ? `dana tidak cukup mulai ${formatMonth(result.shortfallMonth)}.`
              : `dana cukup, sisa ${formatRupiah(last.balance)} pada ${formatMonth(last.month)}.`}
          </p>
          <ForecastChart points={result.points} />

          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm tabular-nums">
              <caption className="pb-2 text-left text-muted-foreground">
                Perbandingan saldo
              </caption>
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-1 text-left font-medium">Skenario</th>
                  <th className="pl-4 font-medium">3 bulan</th>
                  <th className="pl-4 font-medium">6 bulan</th>
                  <th className="pl-4 font-medium">12 bulan</th>
                  <th className="pl-4 font-medium">Hasil</th>
                </tr>
              </thead>
              <tbody>
                {presets.map((preset) => {
                  const { points, shortfallMonth } = run(preset.scenario);
                  return (
                    <tr key={preset.id} className="border-t whitespace-nowrap">
                      <td className="py-1 text-left">{preset.label}</td>
                      {[2, 5, 11].map((index) => (
                        <td key={index} className="pl-4">
                          {formatRupiah(points[index].balance)}
                        </td>
                      ))}
                      <td className="pl-4">{shortfall(shortfallMonth)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export default function ForecastPage({
  searchParams,
}: PageProps<"/dashboard/forecast">) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <PageHeader title="Proyeksi" />
      <Suspense fallback={<PageSkeleton />}>
        <ForecastContent params={searchParams} />
      </Suspense>
    </div>
  );
}
