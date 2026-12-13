"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { MonthlyPoint } from "@/domain/summary";
import { formatCompact, formatMonth, formatRupiah } from "@/lib/format";

// Validated for colour-vision deficiency and contrast (light and dark steps).
const config = {
  income: { label: "Pemasukan", theme: { light: "#2a78d6", dark: "#338ced" } },
  expense: { label: "Pengeluaran", theme: { light: "#eb6834", dark: "#e76624" } },
  balance: { label: "Saldo", theme: { light: "#2a78d6", dark: "#338ced" } },
} satisfies ChartConfig;

const tooltip = (
  <ChartTooltipContent
    labelFormatter={(_, payload) => formatMonth(payload[0]?.payload.month)}
    formatter={(value, name) => (
      <div className="flex w-full items-center gap-2">
        <span
          className="size-2.5 rounded-[2px]"
          style={{ backgroundColor: `var(--color-${name})` }}
        />
        <span className="text-muted-foreground">
          {config[name as keyof typeof config].label}
        </span>
        <span className="ml-auto pl-3 font-medium tabular-nums">
          {formatRupiah(Number(value))}
        </span>
      </div>
    )}
  />
);

const axes = (withYear: boolean) => (
  <>
    <CartesianGrid vertical={false} />
    <XAxis
      dataKey="month"
      tickLine={false}
      axisLine={false}
      tickMargin={8}
      tickFormatter={(month: string) => {
        const [name, year] = formatMonth(month).split(" ");
        // Month names repeat in ranges longer than a year.
        return withYear ? `${name} ${year.slice(2)}` : name;
      }}
    />
    <YAxis
      width={56}
      tickLine={false}
      axisLine={false}
      tickFormatter={formatCompact}
    />
  </>
);

export function DashboardCharts({
  monthly,
  tableOpen = false,
}: {
  monthly: MonthlyPoint[];
  tableOpen?: boolean;
}) {
  const withYear = monthly.length > 12;
  // Change against the previous month in the range.
  const change = (index: number) => {
    const current = monthly[index].balance;
    const previous = monthly[index - 1]?.balance;
    return current === null || previous === null || previous === undefined
      ? null
      : current - previous;
  };
  const money = (value: number | null) =>
    value === null ? "-" : formatRupiah(value);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Pemasukan vs pengeluaran</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={config} className="aspect-auto h-64 w-full">
            <BarChart accessibilityLayer data={monthly} barGap={2}>
              {axes(withYear)}
              <ChartTooltip content={tooltip} />
              <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
              <Bar dataKey="income" fill="var(--color-income)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
              <Bar dataKey="expense" fill="var(--color-expense)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Saldo akhir bulan</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={config} className="aspect-auto h-64 w-full">
            <LineChart accessibilityLayer data={monthly}>
              {axes(withYear)}
              <ChartTooltip content={tooltip} />
              <Line
                dataKey="balance"
                stroke="var(--color-balance)"
                strokeWidth={2}
                isAnimationActive={false}
                dot={{ r: 4, fill: "var(--color-balance)" }}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <details open={tableOpen} className="text-sm xl:col-span-2">
        <summary className="cursor-pointer text-muted-foreground">
          Lihat angka dalam tabel
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-right tabular-nums">
            <thead className="text-muted-foreground">
              <tr>
                <th className="py-1 text-left font-medium">Bulan</th>
                <th className="pl-4 font-medium">Pemasukan</th>
                <th className="pl-4 font-medium">Pengeluaran</th>
                <th className="pl-4 font-medium">Bersih</th>
                <th className="pl-4 font-medium">Saldo akhir</th>
                <th className="pl-4 font-medium">Perubahan saldo</th>
              </tr>
            </thead>
            <tbody>
              {monthly.map((point, index) => (
                <tr key={point.month} className="border-t whitespace-nowrap">
                  <td className="py-1 text-left">{formatMonth(point.month)}</td>
                  <td className="pl-4">{formatRupiah(point.income)}</td>
                  <td className="pl-4">{formatRupiah(point.expense)}</td>
                  <td className="pl-4">{formatRupiah(point.income - point.expense)}</td>
                  <td className="pl-4">{money(point.balance)}</td>
                  <td className="pl-4">{money(change(index))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
