import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "@/features/nav/app-sidebar";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <header className="flex h-14 items-center gap-2 border-b px-4">
            <SidebarTrigger aria-label="Buka atau tutup menu" />
            <span className="text-sm font-medium md:hidden">Runway</span>
          </header>
          <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
