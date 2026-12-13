"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <div className="grid justify-items-start gap-3">
      <p>Data gagal dimuat.</p>
      <Button onClick={() => retry()}>Coba lagi</Button>
    </div>
  );
}
