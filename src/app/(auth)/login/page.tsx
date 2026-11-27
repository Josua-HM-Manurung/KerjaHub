import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/dal";
import { safeRedirectPath } from "@/lib/utils";
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = { title: "Masuk" };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

const DEMO_ACCOUNTS = [
  { role: "Pencari kerja", email: "kandidat@demo.id" },
  { role: "Perusahaan", email: "hr@nusantarapay.id" },
];

export default async function LoginPage({ searchParams }: Props) {
  const { next } = await searchParams;
  const nextPath = safeRedirectPath(Array.isArray(next) ? next[0] : next) ?? undefined;

  if (await getCurrentUser()) redirect(nextPath ?? "/dashboard");

  return (
    <>
      <h1 className="text-[32px] font-extrabold tracking-tight text-ink">Masuk ke KerjaHub</h1>
      <p className="mt-2 mb-8 text-[15px] text-slate-500">Lanjutkan pencarian kerja atau kelola lowongan timmu.</p>
      <LoginForm next={nextPath} />

      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-4">
        <p className="text-sm font-bold text-ink">Coba dengan akun demo</p>
        <p className="mt-0.5 text-[13px] text-slate-500">
          Password semua akun: <code className="rounded bg-mist px-1.5 py-0.5 font-semibold text-ink">password123</code>
        </p>
        <ul className="mt-3 space-y-1.5 text-sm">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.email} className="flex items-center justify-between gap-3">
              <span className="text-slate-500">{account.role}</span>
              <code className="font-semibold text-ink">{account.email}</code>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
