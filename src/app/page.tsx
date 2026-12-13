import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Runway</h1>
      <p className="max-w-md text-muted-foreground">
        Manajemen keuangan untuk freelancer dengan penghasilan tidak tetap.
      </p>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/register">Daftar</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/login">Masuk</Link>
        </Button>
      </div>
    </main>
  );
}
