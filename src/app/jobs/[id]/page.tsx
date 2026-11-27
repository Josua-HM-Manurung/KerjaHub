import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import { getCurrentUser, type CurrentUser } from "@/lib/auth/dal";
import { getJobDetail, getSimilarJobs, type JobDetail } from "@/server/queries/jobs";
import { getApplicationForJob, getCandidateProfile, isJobSaved } from "@/server/queries/candidate";
import { toggleSavedJob } from "@/server/actions/saved-jobs";
import {
  APPLICATION_STATUS_HINTS,
  EXPERIENCE_LEVEL_LABELS,
  JOB_CATEGORY_LABELS,
  JOB_STATUS_LABELS,
} from "@/lib/constants";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { buttonClasses } from "@/components/ui/button";
import { Card, Container } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import { CategoryIcon } from "@/components/category";
import { CompanyAvatar } from "@/components/company-avatar";
import { CompanyCover } from "@/components/company-card";
import {
  ArrowLeftIcon,
  BookmarkFilledIcon,
  BookmarkIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  ExternalLinkIcon,
  GraduationIcon,
  MapPinIcon,
  MoneyIcon,
  UsersIcon,
  type IconProps,
} from "@/components/icons";
import { JobFacts, JobRow, salaryText } from "@/components/job-card";
import { RichText } from "@/components/rich-text";
import { StatusRoute } from "@/components/status-route";
import { ApplyForm } from "@/components/forms/apply-form";

type Props = { params: Promise<{ id: string }> };

/** Drafts are only visible to the company that owns them. */
async function loadVisibleJob(id: string, user: CurrentUser | null) {
  const job = await getJobDetail(id);
  if (!job) return null;
  const isOwner = user?.company?.id === job.companyId;
  if (job.status === "DRAFT" && !isOwner) return null;
  return { job, isOwner };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const result = await loadVisibleJob(id, await getCurrentUser());
  if (!result) return { title: "Lowongan tidak ditemukan" };
  const { job } = result;
  return {
    title: `${job.title} di ${job.company.name}`,
    description: job.description.slice(0, 160),
  };
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  const result = await loadVisibleJob(id, user);
  if (!result) notFound();
  const { job, isOwner } = result;

  const salary = salaryText(job);
  const postedAt = job.publishedAt ?? job.createdAt;
  const [similarJobs, candidate] = await Promise.all([
    getSimilarJobs(job, 4),
    user?.role === "CANDIDATE" ? loadCandidateState(job.id, user.id) : null,
  ]);

  return (
    <>
      <Container className="pt-6">
        <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink">
          <ArrowLeftIcon size={16} />
          Kembali ke lowongan
        </Link>

        {job.status !== "PUBLISHED" && (
          <div className="mt-4 rounded-xl border border-signal-300 bg-signal-50 px-4 py-3 text-sm text-ink">
            Status lowongan: <strong>{JOB_STATUS_LABELS[job.status]}</strong>.{" "}
            {job.status === "DRAFT"
              ? "Hanya timmu yang bisa melihat halaman ini."
              : "Lowongan ini tidak lagi menerima lamaran."}
          </div>
        )}

        {/* Header */}
        <Card className="mt-4 overflow-hidden">
          <CompanyCover name={job.company.name} brandColor={job.company.brandColor} className="h-24 sm:h-28" />
          <div className="px-5 pb-6 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <CompanyAvatar
                name={job.company.name}
                logoUrl={job.company.logoUrl}
                brandColor={job.company.brandColor}
                size="xl"
                className="relative -mt-10 ring-4 ring-white"
              />
              <div className="flex gap-2 sm:pb-1">
                {!isOwner && job.status === "PUBLISHED" && user?.role !== "EMPLOYER" && (
                  <a href="#lamar" className={buttonClasses({ variant: candidate?.application ? "outline" : "primary" })}>
                    {candidate?.application ? "Lihat status lamaran" : "Lamar sekarang"}
                  </a>
                )}
              </div>
            </div>
            <Link
              href={`/companies/${job.company.slug}`}
              className="mt-4 inline-block text-[15px] font-semibold text-slate-600 hover:text-ink hover:underline"
            >
              {job.company.name}
            </Link>
            <h1 className="mt-1 max-w-3xl text-[28px] leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">
              {job.title}
            </h1>
            <JobFacts job={job} className="mt-4 text-[15px]" />
          </div>
        </Card>
      </Container>

      <Container className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          {/* Key facts */}
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 md:grid-cols-4">
            <Fact icon={MoneyIcon} label="Gaji per bulan" value={salary ?? "Tidak ditampilkan"} strong={Boolean(salary)} />
            <Fact
              icon={GraduationIcon}
              label="Pengalaman"
              value={EXPERIENCE_LEVEL_LABELS[job.experienceLevel].split(" (")[0]}
            />
            <Fact icon={CalendarIcon} label="Diposting" value={formatRelativeTime(postedAt)} />
            <Fact icon={UsersIcon} label="Pelamar" value={`${job._count.applications} orang`} />
          </dl>

          <Card className="space-y-10 p-6 sm:p-8">
            <Section title="Tentang pekerjaan ini">
              <RichText text={job.description} />
            </Section>
            <Section title="Kualifikasi">
              <RichText text={job.requirements} />
            </Section>
            {job.benefits && (
              <Section title="Benefit">
                <RichText text={job.benefits} />
              </Section>
            )}
            {job.skills.length > 0 && (
              <Section title="Skill yang dicari">
                <ul className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <li key={skill}>
                      <Link
                        href={`/jobs?q=${encodeURIComponent(skill)}`}
                        className="inline-block rounded-lg border border-slate-200 bg-mist px-3 py-1.5 text-sm font-semibold text-ink hover:border-ink"
                      >
                        {skill}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            <p className="flex items-center gap-2 border-t border-slate-100 pt-6 text-[13px] text-slate-500">
              <CategoryIcon category={job.category} size={16} />
              Kategori {JOB_CATEGORY_LABELS[job.category]}. Diposting {formatDate(postedAt)}.
            </p>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card id="lamar" className="scroll-mt-24 p-6">
            <ApplyPanel job={job} user={user} isOwner={isOwner} candidate={candidate} />
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <CompanyAvatar name={job.company.name} logoUrl={job.company.logoUrl} brandColor={job.company.brandColor} size="md" />
              <div className="min-w-0">
                <p className="truncate font-bold text-ink">{job.company.name}</p>
                <p className="truncate text-sm text-slate-500">{job.company.industry}</p>
              </div>
            </div>
            {job.company.tagline && <p className="mt-4 text-sm leading-relaxed text-slate-600">{job.company.tagline}</p>}
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <MapPinIcon size={16} className="text-slate-400" />
                {job.company.location}
              </li>
              {job.company.size && (
                <li className="flex items-center gap-2">
                  <UsersIcon size={16} className="text-slate-400" />
                  {job.company.size} karyawan
                </li>
              )}
              <li className="flex items-center gap-2">
                <BuildingIcon size={16} className="text-slate-400" />
                {job.company._count.jobs} lowongan dibuka
              </li>
            </ul>
            {job.company.perks.length > 0 && (
              <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm text-slate-700">
                {job.company.perks.slice(0, 3).map((perk) => (
                  <li key={perk} className="flex gap-2">
                    <CheckIcon size={16} className="mt-0.5 shrink-0 text-moss-600" />
                    {perk}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 grid gap-2">
              <Link href={`/companies/${job.company.slug}`} className={buttonClasses({ variant: "outline" })}>
                Lihat profil perusahaan
              </Link>
              {job.company.website && (
                <a
                  href={job.company.website}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={buttonClasses({ variant: "ghost", size: "sm" })}
                >
                  Website perusahaan
                  <ExternalLinkIcon size={14} />
                </a>
              )}
            </div>
          </Card>
        </aside>
      </Container>

      {similarJobs.length > 0 && (
        <Container className="mt-14">
          <h2 className="text-xl font-extrabold tracking-tight text-ink">Lowongan serupa</h2>
          <div className="mt-4 grid grid-cols-1 gap-1 rounded-2xl border border-slate-200 bg-white p-2 sm:grid-cols-2">
            {similarJobs.map((similar) => (
              <JobRow key={similar.id} job={similar} />
            ))}
          </div>
        </Container>
      )}
    </>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
  strong,
}: {
  icon: ComponentType<IconProps>;
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="bg-white p-4 sm:p-5">
      <dt className="flex items-center gap-1.5 text-[13px] text-slate-500">
        <Icon size={15} className="text-slate-400" />
        {label}
      </dt>
      <dd className={strong ? "mt-1 font-extrabold text-moss-700" : "mt-1 font-bold text-ink"}>{value}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-xl font-extrabold tracking-tight text-ink">{title}</h2>
      {children}
    </section>
  );
}

async function loadCandidateState(jobId: string, userId: string) {
  const [application, saved, profile] = await Promise.all([
    getApplicationForJob(jobId, userId),
    isJobSaved(jobId, userId),
    getCandidateProfile(userId),
  ]);
  return { application, saved, resumeUrl: profile?.resumeUrl ?? null };
}

type CandidateState = Awaited<ReturnType<typeof loadCandidateState>>;

function ApplyPanel({
  job,
  user,
  isOwner,
  candidate,
}: {
  job: JobDetail;
  user: CurrentUser | null;
  isOwner: boolean;
  candidate: CandidateState | null;
}) {
  const loginHref = `/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`;

  if (isOwner) {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-ink">Lowongan milik timmu</h2>
        <p className="text-sm text-slate-500">{job._count.applications} pelamar sejauh ini.</p>
        <Link href={`/dashboard/jobs/${job.id}/applicants`} className={buttonClasses({ className: "w-full" })}>
          Tinjau pelamar
        </Link>
        <Link href={`/dashboard/jobs/${job.id}/edit`} className={buttonClasses({ variant: "outline", className: "w-full" })}>
          Edit lowongan
        </Link>
      </div>
    );
  }

  if (job.status !== "PUBLISHED") {
    return (
      <div>
        <h2 className="text-lg font-extrabold text-ink">Lowongan ditutup</h2>
        <p className="mt-2 text-sm text-slate-600">Perusahaan sudah tidak menerima lamaran baru untuk posisi ini.</p>
        <Link href="/jobs" className={buttonClasses({ variant: "outline", className: "mt-4 w-full" })}>
          Cari lowongan lain
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-ink">Tertarik dengan posisi ini?</h2>
        <p className="text-sm text-slate-500">Masuk atau buat akun gratis untuk melamar dan menyimpan lowongan.</p>
        <Link href={loginHref} className={buttonClasses({ size: "lg", className: "w-full" })}>
          Masuk untuk melamar
        </Link>
        <Link href="/register" className={buttonClasses({ variant: "outline", className: "w-full" })}>
          Buat akun gratis
        </Link>
      </div>
    );
  }

  if (user.role !== "CANDIDATE" || !candidate) {
    return (
      <div>
        <h2 className="text-lg font-extrabold text-ink">Masuk sebagai perusahaan</h2>
        <p className="mt-2 text-sm text-slate-600">Gunakan akun pencari kerja untuk melamar lowongan.</p>
      </div>
    );
  }

  const { application, saved, resumeUrl } = candidate;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-extrabold text-ink">{application ? "Status lamaranmu" : "Lamar posisi ini"}</h2>
        <form action={toggleSavedJob}>
          <input type="hidden" name="jobId" value={job.id} />
          <SubmitButton variant="outline" size="sm" aria-pressed={saved}>
            {saved ? <BookmarkFilledIcon size={16} className="text-signal-500" /> : <BookmarkIcon size={16} />}
            {saved ? "Tersimpan" : "Simpan"}
          </SubmitButton>
        </form>
      </div>

      {application ? (
        <div className="space-y-4">
          <StatusRoute status={application.status} />
          <p className="rounded-xl bg-mist p-3 text-sm text-slate-700">{APPLICATION_STATUS_HINTS[application.status]}</p>
          <p className="text-[13px] text-slate-500">Dikirim {formatDate(application.createdAt)}.</p>
          <Link href="/dashboard/applications" className={buttonClasses({ variant: "outline", className: "w-full" })}>
            Lihat semua lamaran
          </Link>
        </div>
      ) : (
        <ApplyForm jobId={job.id} defaultResumeUrl={resumeUrl} />
      )}
    </div>
  );
}
