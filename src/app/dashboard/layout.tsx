import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth/dal";
import { ROLE_LABELS } from "@/lib/constants";
import { Container } from "@/components/ui/card";
import { PersonAvatar } from "@/components/company-avatar";
import { DashboardNav } from "@/components/dashboard-nav";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard KerjaHub" },
  robots: { index: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser("/dashboard");

  return (
    <Container className="py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex">
            <PersonAvatar name={user.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-ink">{user.name}</p>
              <p className="truncate text-[13px] text-slate-500">{user.company?.name ?? ROLE_LABELS[user.role]}</p>
            </div>
          </div>
          <DashboardNav role={user.role} />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
