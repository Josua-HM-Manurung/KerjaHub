import type { Metadata } from "next";
import Link from "next/link";
import { requireEmployerWithCompany } from "@/lib/auth/dal";
import { getEmployerJobs } from "@/server/queries/employer";
import { deleteJob, setJobStatus } from "@/server/actions/jobs";
import {
  EMPLOYMENT_TYPE_LABELS,
  JOB_CATEGORY_LABELS,
  JOB_STATUS_LABELS,
  JOB_STATUS_TONES,
  WORK_MODE_LABELS,
  type JobStatusValue,
} from "@/lib/constants";
import { formatRelativeTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { ConfirmSubmitButton, SubmitButton } from "@/components/ui/submit-button";
import { CategoryIcon } from "@/components/category";
import { EyeIcon, PencilIcon, PlusIcon, TrashIcon, UsersIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Lowongan & pelamar" };

type Props = { searchParams: Promise<{ saved?: string }> };

const statusActions: Record<JobStatusValue, { status: JobStatusValue; label: string }> = {
  DRAFT: { status: "PUBLISHED", label: "Tayangkan" },
  PUBLISHED: { status: "CLOSED", label: "Tutup" },
  CLOSED: { status: "PUBLISHED", label: "Buka lagi" },
};

export default async function EmployerJobsPage({ searchParams }: Props) {
  const user = await requireEmployerWithCompany();
  const [jobs, { saved }] = await Promise.all([getEmployerJobs(user.company.id), searchParams]);
  const published = jobs.filter((job) => job.status === "PUBLISHED").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lowongan & pelamar"
        description={`${jobs.length} lowongan, ${published} sedang tayang.`}
        actions={
          <Link href="/dashboard/jobs/new" className={buttonClasses()}>
            <PlusIcon size={16} />
            Pasang lowongan
          </Link>
        }
      />

      {saved && (
        <div role="status" className="rounded-xl border border-moss-600/25 bg-moss-50 px-4 py-3 text-sm font-semibold text-moss-700">
          Lowongan berhasil disimpan.
        </div>
      )}

      {jobs.length === 0 ? (
        <EmptyState
          illustration="board"
          title="Belum ada lowongan"
          description="Pasang lowongan pertamamu. Kandidat bisa langsung melamar setelah lowongan tayang."
          action={
            <Link href="/dashboard/jobs/new" className={buttonClasses()}>
              Pasang lowongan
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {jobs.map((job) => {
              const next = statusActions[job.status];
              return (
                <li key={job.id} className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
                  <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-mist text-ink sm:flex">
                    <CategoryIcon category={job.category} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/jobs/${job.id}`} className="truncate text-[17px] font-bold text-ink hover:underline">
                        {job.title}
                      </Link>
                      <Badge tone={JOB_STATUS_TONES[job.status]}>{JOB_STATUS_LABELS[job.status]}</Badge>
                    </div>
                    <p className="mt-1 text-[13px] text-slate-500">
                      {JOB_CATEGORY_LABELS[job.category]}, {job.location}, {WORK_MODE_LABELS[job.workMode]},{" "}
                      {EMPLOYMENT_TYPE_LABELS[job.employmentType]}. Diperbarui {formatRelativeTime(job.updatedAt)}.
                    </p>
                  </div>

                  <Link
                    href={`/dashboard/jobs/${job.id}/applicants`}
                    className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 hover:border-ink"
                  >
                    <UsersIcon size={18} className="text-slate-400" />
                    <span className="text-lg font-extrabold text-ink">{job._count.applications}</span>
                    <span className="text-[13px] text-slate-500">pelamar</span>
                  </Link>

                  <div className="flex shrink-0 flex-wrap items-center gap-1">
                    <Link
                      href={`/dashboard/jobs/${job.id}/edit`}
                      className={buttonClasses({ variant: "ghost", size: "sm" })}
                      aria-label={`Edit ${job.title}`}
                    >
                      <PencilIcon size={15} />
                      Edit
                    </Link>
                    <Link
                      href={`/jobs/${job.id}`}
                      className={buttonClasses({ variant: "ghost", size: "sm" })}
                      aria-label={`Lihat ${job.title}`}
                    >
                      <EyeIcon size={15} />
                      Lihat
                    </Link>
                    <form action={setJobStatus}>
                      <input type="hidden" name="jobId" value={job.id} />
                      <input type="hidden" name="status" value={next.status} />
                      <SubmitButton variant="outline" size="sm">
                        {next.label}
                      </SubmitButton>
                    </form>
                    <form action={deleteJob}>
                      <input type="hidden" name="jobId" value={job.id} />
                      <ConfirmSubmitButton
                        variant="ghost"
                        size="sm"
                        aria-label={`Hapus ${job.title}`}
                        title="Hapus lowongan"
                        confirmMessage={`Hapus “${job.title}”? Semua lamaran untuk lowongan ini juga akan terhapus.`}
                      >
                        <TrashIcon size={15} className="text-red-500" />
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
