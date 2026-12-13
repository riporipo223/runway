import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Proyek - Runway" };

export default function ProjectsPage() {
  return (
    <ComingSoon title="Proyek" description="Kelola proyek, klien, dan termin pembayaran." />
  );
}
