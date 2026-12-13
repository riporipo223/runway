import Link from "next/link";

import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";

// Minimal navigation. The sidebar arrives in Phase 3.
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <header className="border-b">
        <nav className="mx-auto flex w-full max-w-4xl items-center gap-4 px-4 py-3 text-sm">
          <Link href="/dashboard" className="mr-auto font-semibold">
            Runway
          </Link>
          <Link href="/dashboard/settings">Pengaturan</Link>
          <form action={logout}>
            <Button type="submit" variant="outline" size="sm">
              Keluar
            </Button>
          </form>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {children}
      </main>
    </>
  );
}
