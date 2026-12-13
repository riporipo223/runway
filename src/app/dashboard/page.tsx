import type { Metadata } from "next";
import { Suspense } from "react";

import { getProfile } from "@/features/profile/queries";

export const metadata: Metadata = { title: "Dasbor - Runway" };

async function Greeting() {
  const profile = await getProfile();

  return (
    <h1 className="text-2xl font-semibold tracking-tight">
      Halo, {profile.full_name ?? profile.email}
    </h1>
  );
}

export default function DashboardPage() {
  return (
    <div className="grid gap-2">
      <Suspense fallback={<p className="text-muted-foreground">Memuat…</p>}>
        <Greeting />
      </Suspense>
      <p className="text-muted-foreground">Ringkasan keuangan segera hadir.</p>
    </div>
  );
}
