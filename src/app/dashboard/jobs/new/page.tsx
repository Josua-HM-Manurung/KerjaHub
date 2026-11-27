import type { Metadata } from "next";
import { requireEmployerWithCompany } from "@/lib/auth/dal";
import { Card, PageHeader } from "@/components/ui/card";
import { JobForm } from "@/components/forms/job-form";

export const metadata: Metadata = { title: "Pasang lowongan" };

type Props = { searchParams: Promise<{ welcome?: string }> };

export default async function NewJobPage({ searchParams }: Props) {
  const [user, { welcome }] = await Promise.all([requireEmployerWithCompany(), searchParams]);

  return (
    <div className="space-y-6">
      <PageHeader title="Pasang lowongan" description={`Lowongan akan tampil atas nama ${user.company.name}.`} />
      {welcome && (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          Profil perusahaan tersimpan. Sekarang pasang lowongan pertamamu!
        </div>
      )}
      <Card className="p-6 sm:p-8">
        <JobForm />
      </Card>
    </div>
  );
}
