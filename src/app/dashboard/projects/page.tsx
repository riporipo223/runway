import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listProjects } from "@/features/projects/queries";
import { projectStatuses } from "@/features/projects/schema";
import { formatDate, formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Proyek - Runway" };

async function Projects() {
  const projects = await listProjects();

  if (projects.length === 0) {
    return (
      <Card>
        <CardContent className="text-sm text-muted-foreground">
          Belum ada proyek. Tambahkan proyek untuk melacak DP, termin, dan sisa
          tagihan.
        </CardContent>
      </Card>
    );
  }

  return (
    <ul className="divide-y rounded-lg border">
      {projects.map((project) => (
        <li key={project.id}>
          <Link
            href={`/dashboard/projects/${project.id}`}
            className="grid gap-2 px-4 py-3 hover:bg-muted/50 sm:grid-cols-[1fr_auto] sm:items-center"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{project.name}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {[
                  project.client_name,
                  projectStatuses[project.status],
                  project.deadline && `Tenggat ${formatDate(project.deadline)}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            <span className="text-sm tabular-nums sm:text-right">
              <span className="block font-medium">{formatRupiah(project.value)}</span>
              <span className="block text-xs text-muted-foreground">
                Diterima {formatRupiah(project.totals.received)}, sisa{" "}
                {formatRupiah(project.totals.outstanding)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ProjectsPage() {
  return (
    <div className="grid gap-4">
      <PageHeader title="Proyek">
        <Button asChild>
          <Link href="/dashboard/projects/new">Tambah proyek</Link>
        </Button>
      </PageHeader>
      <Suspense fallback={<PageSkeleton />}>
        <Projects />
      </Suspense>
    </div>
  );
}
