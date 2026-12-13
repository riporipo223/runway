import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Langganan - Runway" };

export default function BillingPage() {
  return (
    <ComingSoon title="Langganan" description="Kelola paket langganan." />
  );
}
