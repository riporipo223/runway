"use client";

import {
  ArrowLeftRight,
  ChartColumn,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Settings,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { logout } from "@/features/auth/actions";

const items = [
  { href: "/dashboard", label: "Dasbor", icon: LayoutDashboard },
  { href: "/dashboard/projects", label: "Proyek", icon: FolderKanban },
  { href: "/dashboard/transactions", label: "Transaksi", icon: ArrowLeftRight },
  { href: "/dashboard/cash-flow", label: "Arus kas", icon: ChartColumn },
  { href: "/dashboard/forecast", label: "Proyeksi", icon: TrendingUp },
  { href: "/dashboard/billing", label: "Langganan", icon: CreditCard },
  { href: "/dashboard/settings", label: "Pengaturan", icon: Settings },
] as const;

function NavMenu({ pathname }: { pathname: string | null }) {
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      {items.map(({ href, label, icon: Icon }) => {
        // Detail pages keep their section highlighted.
        const active =
          pathname === href ||
          (href !== "/dashboard" && Boolean(pathname?.startsWith(`${href}/`)));

        return (
          <SidebarMenuItem key={href}>
            <SidebarMenuButton asChild isActive={active} tooltip={label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpenMobile(false)}
              >
                <Icon />
                <span>{label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function ActiveNavMenu() {
  return <NavMenu pathname={usePathname()} />;
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <span className="truncate px-2 py-1 font-semibold group-data-[collapsible=icon]:hidden">
          Runway
        </span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            {/* The URL is unknown until request time on [id] routes. */}
            <Suspense fallback={<NavMenu pathname={null} />}>
              <ActiveNavMenu />
            </Suspense>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <form action={logout}>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton type="submit" tooltip="Keluar">
                <LogOut />
                <span>Keluar</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </form>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
