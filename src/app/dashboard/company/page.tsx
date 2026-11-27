import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/dal";
import { getCompanyForOwner } from "@/server/queries/companies";
import { buttonClasses } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/card";
import { CompanyCard } from "@/components/company-card";
import { ExternalLinkIcon } from "@/components/icons";
import { CompanyForm } from "@/components/forms/company-form";

export const metadata: Metadata = { title: "Profil perusahaan" };

type Props = { searchParams: Promise<{ setup?: string }> };

export default async function CompanyPage({ searchParams }: Props) {
  const user = await requireRole("EMPLOYER", "/dashboard/company");
  const [company, { setup }] = await Promise.all([getCompanyForOwner(user.id), searchParams]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil perusahaan"
        description="Tampil di halaman publik perusahaan dan di setiap lowongan yang kamu pasang."
        actions={
          company && (
            <Link href={`/companies/${company.slug}`} className={buttonClasses({ variant: "outline" })}>
              Halaman publik
              <ExternalLinkIcon size={15} />
            </Link>
          )
        }
      />

      {!company && setup && (
        <div className="rounded-xl border border-signal-300 bg-signal-50 px-4 py-3 text-sm text-ink">
          <strong>Selamat datang!</strong> Lengkapi profil perusahaan dulu, lalu kamu bisa langsung memasang lowongan.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_300px]">
        <Card className="p-6 sm:p-8">
          <CompanyForm company={company} />
        </Card>
        {company && (
          <aside className="space-y-3 xl:sticky xl:top-24 xl:self-start">
            <p className="px-1 text-sm font-bold text-slate-500">Pratinjau kartu perusahaan</p>
            <CompanyCard company={company} />
            <p className="px-1 text-[13px] text-slate-500">Pratinjau diperbarui setelah perubahan disimpan.</p>
          </aside>
        )}
      </div>
    </div>
  );
}
