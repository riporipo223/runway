"use client";

import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { ForecastPoint } from "@/domain/forecast";
import { formatCompact, formatMonth, formatRupiah } from "@/lib/format";

const config = {
  balance: { label: "Saldo", theme: { light: "#2a78d6", dark: "#338ced" } },
};

export function ForecastChart({ points }: { points: ForecastPoint[] }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <LineChart accessibilityLayer data={points}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(month: string) => formatMonth(month).split(" ")[0]}
        />
        <YAxis width={64} tickLine={false} axisLine={false} tickFormatter={formatCompact} />
        {/* Below this line the money has run out. */}
        <ReferenceLine y={0} stroke="var(--destructive)" strokeDasharray="4 4" />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => formatMonth(payload[0]?.payload.month)}
              formatter={(value) => (
                <span className="font-medium tabular-nums">
                  Saldo {formatRupiah(Number(value))}
                </span>
              )}
            />
          }
        />
        <Line
          dataKey="balance"
          stroke="var(--color-balance)"
          strokeWidth={2}
          dot={{ r: 4, fill: "var(--color-balance)" }}
          isAnimationActive={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
