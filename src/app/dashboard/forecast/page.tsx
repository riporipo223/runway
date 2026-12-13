import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Proyeksi - Runway" };

export default function ForecastPage() {
  return (
    <ComingSoon title="Proyeksi" description="Simulasi skenario dan perkiraan saldo." />
  );
}
