import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/dal";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata: Metadata = { title: "Daftar" };

type Props = { searchParams: Promise<{ role?: string | string[] }> };

export default async function RegisterPage({ searchParams }: Props) {
  if (await getCurrentUser()) redirect("/dashboard");

  const { role } = await searchParams;
  const defaultRole = role === "employer" ? "EMPLOYER" : "CANDIDATE";

  return (
    <>
      <h1 className="text-[32px] font-extrabold tracking-tight text-ink">Buat akun gratis</h1>
      <p className="mt-2 mb-8 text-[15px] text-slate-500">Satu akun untuk mencari kerja atau merekrut. Selesai dalam satu menit.</p>
      <RegisterForm defaultRole={defaultRole} />
    </>
  );
}
