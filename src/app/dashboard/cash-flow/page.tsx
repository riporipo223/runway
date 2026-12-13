import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Arus kas - Runway" };

export default function CashFlowPage() {
  return (
    <ComingSoon title="Arus kas" description="Analisis arus kas bulanan." />
  );
}
