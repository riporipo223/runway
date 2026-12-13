import type { Metadata } from "next";

import { FreshOnNavigation } from "@/components/form";
import { PageHeader } from "@/components/page-header";
import { ProjectForm } from "@/features/projects/forms";

export const metadata: Metadata = { title: "Tambah proyek - Runway" };

export default function NewProjectPage() {
  return (
    <div className="grid max-w-2xl gap-6">
      <PageHeader title="Tambah proyek" />
      <FreshOnNavigation>
        <ProjectForm
          id={null}
          initial={{ name: "", clientName: "", value: "", startDate: "", deadline: "", status: "active" }}
        />
      </FreshOnNavigation>
    </div>
  );
}
