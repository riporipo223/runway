import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Transaksi - Runway" };

export default function TransactionsPage() {
  return (
    <ComingSoon title="Transaksi" description="Catat pemasukan dan pengeluaran." />
  );
}
