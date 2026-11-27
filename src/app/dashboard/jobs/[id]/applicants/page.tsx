import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEmployerWithCompany } from "@/lib/auth/dal";
import { getJobApplicants } from "@/server/queries/employer";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_TONES,
  JOB_STATUS_LABELS,
  type ApplicationStatusValue,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { PersonAvatar } from "@/components/company-avatar";
import { ArrowLeftIcon, CalendarIcon, ExternalLinkIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import { ApplicationStatusForm } from "@/components/forms/application-status-form";

export const metadata: Metadata = { title: "Pelamar" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
};

export default async function ApplicantsPage({ params, searchParams }: Props) {
  const [user, { id }, query] = await Promise.all([requireEmployerWithCompany(), params, searchParams]);
  const status = APPLICATION_STATUSES.find((value) => value === query.status) as ApplicationStatusValue | undefined;

  const result = await getJobApplicants(id, user.company.id, status);
  if (!result) notFound();
  const { job, applications, counts } = result;
  const total = Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0);

  const tabs: { label: string; value?: ApplicationStatusValue; count: number }[] = [
    { label: "Semua", count: total },
    ...APPLICATION_STATUSES.map((value) => ({
      label: APPLICATION_STATUS_LABELS[value],
      value,
      count: counts[value] ?? 0,
    })),
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink">
          <ArrowLeftIcon size={16} />
          Semua lowongan
        </Link>
        <div className="mt-3">
          <PageHeader
            title={job.title}
            description={`${total} pelamar. Status lowongan: ${JOB_STATUS_LABELS[job.status]}.`}
            actions={
              <Link href={`/jobs/${job.id}`} className={buttonClasses({ variant: "outline" })}>
                Lihat lowongan
                <ExternalLinkIcon size={15} />
              </Link>
            }
          />
        </div>
      </div>

      <nav className="scrollbar-none -mx-4 overflow-x-auto px-4" aria-label="Filter status">
        <ul className="flex gap-2">
          {tabs.map((tab) => {
            const active = tab.value === status;
            const href = tab.value
              ? `/dashboard/jobs/${job.id}/applicants?status=${tab.value}`
              : `/dashboard/jobs/${job.id}/applicants`;
            return (
              <li key={tab.label}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap",
                    active ? "border-ink bg-ink text-white" : "border-slate-300 bg-white text-ink hover:border-ink",
                  )}
                >
                  {tab.label}
                  <span className={cn("rounded-full px-1.5 text-xs", active ? "bg-white/15" : "bg-mist")}>{tab.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {applications.length === 0 ? (
        <EmptyState
          illustration="inbox"
          title={status ? "Tidak ada pelamar di tahap ini" : "Belum ada pelamar"}
          description={status ? "Pilih tahap lain untuk melihat kandidat." : "Bagikan link lowongan agar lebih banyak kandidat melamar."}
        />
      ) : (
        <ul className="space-y-4">
          {applications.map((application) => (
            <li key={application.id}>
              <Card className="grid grid-cols-1 gap-6 p-5 sm:p-6 xl:grid-cols-[1fr_280px]">
                <div className="min-w-0">
                  <div className="flex items-start gap-4">
                    <PersonAvatar name={application.candidate.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[17px] font-bold text-ink">{application.candidate.name}</h2>
                        <Badge tone={APPLICATION_STATUS_TONES[application.status]}>
                          {APPLICATION_STATUS_LABELS[application.status]}
                        </Badge>
                      </div>
                      {application.candidate.headline && (
                        <p className="text-[15px] text-slate-600">{application.candidate.headline}</p>
                      )}
                    </div>
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-slate-500">
                    <li>
                      <a href={`mailto:${application.candidate.email}`} className="flex items-center gap-1.5 hover:text-ink">
                        <MailIcon size={15} />
                        {application.candidate.email}
                      </a>
                    </li>
                    {application.candidate.phone && (
                      <li className="flex items-center gap-1.5">
                        <PhoneIcon size={15} />
                        {application.candidate.phone}
                      </li>
                    )}
                    {application.candidate.location && (
                      <li className="flex items-center gap-1.5">
                        <MapPinIcon size={15} />
                        {application.candidate.location}
                      </li>
                    )}
                    <li className="flex items-center gap-1.5">
                      <CalendarIcon size={15} />
                      Melamar {formatDate(application.createdAt)}
                    </li>
                  </ul>

                  {application.candidate.skills.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skill kandidat">
                      {application.candidate.skills.map((skill) => (
                        <li key={skill} className="rounded-md bg-mist px-2 py-0.5 text-xs font-semibold text-ink">
                          {skill}
                        </li>
                      ))}
                    </ul>
                  )}

                  {application.coverLetter && (
                    <blockquote className="mt-4 border-l-[3px] border-signal-400 pl-4 text-sm leading-relaxed text-slate-600">
                      {application.coverLetter}
                    </blockquote>
                  )}

                  <a
                    href={application.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className={buttonClasses({ variant: "outline", size: "sm", className: "mt-5" })}
                  >
                    Buka CV
                    <ExternalLinkIcon size={14} />
                  </a>
                </div>

                <div className="rounded-2xl bg-mist p-4">
                  <p className="mb-3 text-sm font-bold text-ink">Pindahkan ke tahap</p>
                  <ApplicationStatusForm
                    applicationId={application.id}
                    status={application.status}
                    employerNote={application.employerNote}
                  />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
