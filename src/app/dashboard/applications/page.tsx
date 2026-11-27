import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/dal";
import { getCandidateApplications } from "@/server/queries/candidate";
import { withdrawApplication } from "@/server/actions/applications";
import {
  APPLICATION_STATUS_HINTS,
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_TONES,
  WITHDRAWABLE_STATUSES,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { ConfirmSubmitButton } from "@/components/ui/submit-button";
import { CompanyAvatar } from "@/components/company-avatar";
import { CalendarIcon, ExternalLinkIcon, MapPinIcon } from "@/components/icons";
import { StatusRoute } from "@/components/status-route";

export const metadata: Metadata = { title: "Lamaran saya" };

export default async function ApplicationsPage() {
  const user = await requireRole("CANDIDATE", "/dashboard/applications");
  const applications = await getCandidateApplications(user.id);
  const active = applications.filter((application) => !["REJECTED", "HIRED"].includes(application.status)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lamaran saya"
        description={
          applications.length > 0
            ? `${applications.length} lamaran terkirim, ${active} masih berjalan.`
            : "Pantau setiap lamaran dari ditinjau sampai diterima."
        }
      />

      {applications.length === 0 ? (
        <EmptyState
          illustration="inbox"
          title="Belum ada lamaran"
          description="Lamaran yang kamu kirim akan muncul di sini lengkap dengan tahapannya."
          action={
            <Link href="/jobs" className={buttonClasses()}>
              Cari lowongan
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {applications.map((application) => (
            <li key={application.id}>
              <Card className="p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <CompanyAvatar
                    name={application.job.company.name}
                    logoUrl={application.job.company.logoUrl}
                    brandColor={application.job.company.brandColor}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/jobs/${application.job.id}`} className="text-[17px] font-bold text-ink hover:underline">
                        {application.job.title}
                      </Link>
                      <Badge tone={APPLICATION_STATUS_TONES[application.status]}>
                        {APPLICATION_STATUS_LABELS[application.status]}
                      </Badge>
                    </div>
                    <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-slate-500">
                      <li>
                        <Link href={`/companies/${application.job.company.slug}`} className="font-semibold hover:text-ink">
                          {application.job.company.name}
                        </Link>
                      </li>
                      <li className="flex items-center gap-1">
                        <MapPinIcon size={14} />
                        {application.job.location}
                      </li>
                      <li className="flex items-center gap-1">
                        <CalendarIcon size={14} />
                        Dikirim {formatDate(application.createdAt)}
                      </li>
                    </ul>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href={application.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className={buttonClasses({ variant: "ghost", size: "sm" })}
                    >
                      CV terkirim
                      <ExternalLinkIcon size={14} />
                    </a>
                    {WITHDRAWABLE_STATUSES.includes(application.status) && (
                      <form action={withdrawApplication}>
                        <input type="hidden" name="applicationId" value={application.id} />
                        <ConfirmSubmitButton
                          variant="danger"
                          size="sm"
                          confirmMessage="Tarik lamaran ini? Kamu bisa melamar lagi nanti selama lowongan masih dibuka."
                        >
                          Tarik lamaran
                        </ConfirmSubmitButton>
                      </form>
                    )}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-mist px-4 pt-5 pb-4">
                  <StatusRoute status={application.status} />
                  <p className="mt-4 border-t border-slate-200 pt-3 text-sm text-slate-600">
                    {APPLICATION_STATUS_HINTS[application.status]}
                    {application.job.status === "CLOSED" && " Lowongan ini sudah ditutup."}
                  </p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
