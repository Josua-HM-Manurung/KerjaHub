import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/dal";
import { getSavedJobs } from "@/server/queries/candidate";
import { toggleSavedJob } from "@/server/actions/saved-jobs";
import { formatRelativeTime } from "@/lib/format";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import { TrashIcon } from "@/components/icons";
import { JobCard } from "@/components/job-card";

export const metadata: Metadata = { title: "Lowongan tersimpan" };

export default async function SavedJobsPage() {
  const user = await requireRole("CANDIDATE", "/dashboard/saved");
  const saved = await getSavedJobs(user.id);

  return (
    <div className="space-y-6">
      <PageHeader title="Lowongan tersimpan" description="Lowongan yang kamu tandai untuk dilamar nanti." />

      {saved.length === 0 ? (
        <EmptyState
          illustration="bookmark"
          title="Belum ada lowongan tersimpan"
          description="Tekan Simpan di halaman lowongan untuk mengumpulkannya di sini."
          action={
            <Link href="/jobs" className={buttonClasses()}>
              Jelajahi lowongan
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {saved.map(({ job, createdAt }) => (
            <li key={job.id} className="flex flex-col gap-2">
              <JobCard job={job} />
              <div className="flex items-center justify-between gap-3 px-2">
                <p className="text-[13px] text-slate-500">
                  {job.status !== "PUBLISHED"
                    ? "Lowongan ini sudah tidak menerima lamaran."
                    : `Disimpan ${formatRelativeTime(createdAt)}`}
                </p>
                <form action={toggleSavedJob}>
                  <input type="hidden" name="jobId" value={job.id} />
                  <SubmitButton variant="ghost" size="sm" aria-label={`Hapus ${job.title} dari tersimpan`}>
                    <TrashIcon size={15} />
                    Hapus
                  </SubmitButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
