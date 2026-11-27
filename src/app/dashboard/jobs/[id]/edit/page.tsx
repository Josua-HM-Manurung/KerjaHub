import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireEmployerWithCompany } from "@/lib/auth/dal";
import { getEmployerJob } from "@/server/queries/employer";
import { JOB_STATUS_LABELS } from "@/lib/constants";
import { Card, PageHeader } from "@/components/ui/card";
import { JobForm } from "@/components/forms/job-form";

export const metadata: Metadata = { title: "Edit lowongan" };

type Props = { params: Promise<{ id: string }> };

export default async function EditJobPage({ params }: Props) {
  const [user, { id }] = await Promise.all([requireEmployerWithCompany(), params]);
  const job = await getEmployerJob(id, user.company.id);
  if (!job) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title="Edit lowongan" description={`${job.title} · status: ${JOB_STATUS_LABELS[job.status]}`} />
      <Card className="p-6 sm:p-8">
        <JobForm
          job={{
            id: job.id,
            title: job.title,
            category: job.category,
            description: job.description,
            requirements: job.requirements,
            benefits: job.benefits,
            location: job.location,
            workMode: job.workMode,
            employmentType: job.employmentType,
            experienceLevel: job.experienceLevel,
            salaryMin: job.salaryMin,
            salaryMax: job.salaryMax,
            showSalary: job.showSalary,
            skills: job.skills,
            status: job.status,
          }}
        />
      </Card>
    </div>
  );
}
