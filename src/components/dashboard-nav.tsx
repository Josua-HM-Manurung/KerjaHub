"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import type { RoleValue } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  BookmarkIcon,
  BriefcaseIcon,
  BuildingIcon,
  DashboardIcon,
  FileTextIcon,
  PlusIcon,
  UserIcon,
  type IconProps,
} from "@/components/icons";

type NavItem = { href: string; label: string; icon: ComponentType<IconProps>; exact?: boolean };

const NAV: Record<RoleValue, NavItem[]> = {
  CANDIDATE: [
    { href: "/dashboard", label: "Ringkasan", icon: DashboardIcon, exact: true },
    { href: "/dashboard/applications", label: "Lamaran saya", icon: FileTextIcon },
    { href: "/dashboard/saved", label: "Tersimpan", icon: BookmarkIcon },
    { href: "/dashboard/profile", label: "Profil & CV", icon: UserIcon },
  ],
  EMPLOYER: [
    { href: "/dashboard", label: "Ringkasan", icon: DashboardIcon, exact: true },
    { href: "/dashboard/jobs", label: "Lowongan & pelamar", icon: BriefcaseIcon },
    { href: "/dashboard/jobs/new", label: "Pasang lowongan", icon: PlusIcon, exact: true },
    { href: "/dashboard/company", label: "Profil perusahaan", icon: BuildingIcon },
    { href: "/dashboard/profile", label: "Akun", icon: UserIcon },
  ],
};

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  if (item.href === "/dashboard/jobs" && pathname === "/dashboard/jobs/new") return false;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function DashboardNav({ role }: { role: RoleValue }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Menu dashboard" className="scrollbar-none -mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-1 lg:flex-col">
        {NAV[role].map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold whitespace-nowrap transition-colors",
                  active ? "bg-ink text-white" : "text-slate-600 hover:bg-white hover:text-ink",
                )}
              >
                <Icon size={18} className={active ? "text-signal-400" : "text-slate-400"} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
