import Link from "next/link";
import { requireUser, type CurrentUser } from "@/lib/auth/dal";
import { getCandidateApplications, getCandidateProfile, getCandidateStats } from "@/server/queries/candidate";
import { getEmployerJobs, getEmployerStats, getRecentApplicants } from "@/server/queries/employer";
import { getRecommendedJobs } from "@/server/queries/jobs";
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_TONES,
  JOB_STATUS_LABELS,
  JOB_STATUS_TONES,
} from "@/lib/constants";
import { formatRelativeTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, EmptyState, PageHeader, SectionTitle, StatCard } from "@/components/ui/card";
import { CompanyAvatar, PersonAvatar } from "@/components/company-avatar";
import { Checklist, PipelineBar, ProgressRing } from "@/components/dashboard-widgets";
import {
  BookmarkIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ClockIcon,
  EyeIcon,
  FileTextIcon,
  PlusIcon,
  SearchIcon,
  SparkleIcon,
  UsersIcon,
} from "@/components/icons";
import { JobRow } from "@/components/job-card";
import { StatusRoute } from "@/components/status-route";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  return user.role === "EMPLOYER" ? <EmployerOverview user={user} /> : <CandidateOverview user={user} />;
}

async function CandidateOverview({ user }: { user: CurrentUser }) {
  const [stats, applications, profile] = await Promise.all([
    getCandidateStats(user.id),
    getCandidateApplications(user.id),
    getCandidateProfile(user.id),
  ]);
  const recommended = await getRecommendedJobs(user.id, profile?.skills ?? [], 4);

  const checklist = [
    { done: Boolean(profile?.headline), label: "Tulis headline profesional", href: "/dashboard/profile" },
    { done: Boolean(profile?.skills.length), label: "Tambahkan skill", href: "/dashboard/profile" },
    { done: Boolean(profile?.resumeUrl), label: "Tambahkan link CV", href: "/dashboard/profile" },
    { done: Boolean(profile?.location), label: "Isi kota domisili", href: "/dashboard/profile" },
    { done: Boolean(profile?.bio), label: "Ceritakan tentang dirimu", href: "/dashboard/profile" },
  ];
  const completeness = Math.round((checklist.filter((item) => item.done).length / checklist.length) * 100);
  const active = applications.filter((application) => application.status !== "REJECTED").slice(0, 4);

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Halo, ${user.name.split(" ")[0]}`}
        description="Ini perkembangan pencarian kerjamu."
        actions={
          <Link href="/jobs" className={buttonClasses()}>
            <SearchIcon size={16} />
            Cari lowongan
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total lamaran" value={stats.total} icon={FileTextIcon} />
        <StatCard label="Sedang diproses" value={stats.inProgress} icon={ClockIcon} tone="brand" />
        <StatCard label="Interview & penawaran" value={stats.interview} icon={SparkleIcon} tone="signal" />
        <StatCard label="Lowongan tersimpan" value={stats.saved} icon={BookmarkIcon} tone="moss" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-6">
          <SectionTitle
            action={
              <Link href="/dashboard/applications" className="text-sm font-bold text-brand-700 hover:underline">
                Semua lamaran
              </Link>
            }
          >
            Lamaran aktif
          </SectionTitle>
          {active.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                illustration="inbox"
                title="Belum ada lamaran aktif"
                description="Lamaran yang kamu kirim akan muncul di sini lengkap dengan tahapannya."
                action={
                  <Link href="/jobs" className={buttonClasses()}>
                    Cari lowongan
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100">
              {active.map((application) => (
                <li key={application.id} className="py-5">
                  <div className="flex items-start gap-3">
                    <CompanyAvatar
                      name={application.job.company.name}
                      logoUrl={application.job.company.logoUrl}
                      brandColor={application.job.company.brandColor}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/jobs/${application.job.id}`}
                        className="block truncate font-bold text-ink hover:underline"
                      >
                        {application.job.title}
                      </Link>
                      <p className="truncate text-[13px] text-slate-500">
                        {application.job.company.name}, dikirim {formatRelativeTime(application.createdAt)}
                      </p>
                    </div>
                    <Badge tone={APPLICATION_STATUS_TONES[application.status]}>
                      {APPLICATION_STATUS_LABELS[application.status]}
                    </Badge>
                  </div>
                  <div className="mt-4 pl-[52px]">
                    <StatusRoute status={application.status} compact />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <SectionTitle>Kelengkapan profil</SectionTitle>
            <div className="mt-4 flex items-center gap-5">
              <ProgressRing value={completeness} />
              <p className="text-sm text-slate-600">
                {completeness === 100
                  ? "Profilmu sudah lengkap. Perekrut bisa langsung mengenalmu."
                  : "Profil yang lengkap membantu perekrut memahami keahlianmu lebih cepat."}
              </p>
            </div>
            {completeness < 100 && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <Checklist items={checklist} />
              </div>
            )}
          </Card>

          <Card className="p-6">
            <SectionTitle>Cocok dengan skill-mu</SectionTitle>
            {recommended.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Tambahkan skill di profil untuk mendapat rekomendasi.</p>
            ) : (
              <div className="-mx-3 mt-2">
                {recommended.map((job) => (
                  <JobRow key={job.id} job={job} />
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

async function EmployerOverview({ user }: { user: CurrentUser }) {
  if (!user.company) {
    return (
      <div className="space-y-8">
        <PageHeader title={`Halo, ${user.name.split(" ")[0]}`} description="Satu langkah lagi sebelum memasang lowongan." />
        <EmptyState
          illustration="board"
          title="Lengkapi profil perusahaan"
          description="Kandidat ingin tahu siapa yang merekrut. Buat profil perusahaan dulu, lalu pasang lowongan pertamamu."
          action={
            <Link href="/dashboard/company?setup=1" className={buttonClasses()}>
              Buat profil perusahaan
            </Link>
          }
        />
      </div>
    );
  }

  const [stats, recent, jobs] = await Promise.all([
    getEmployerStats(user.company.id),
    getRecentApplicants(user.company.id, 6),
    getEmployerJobs(user.company.id),
  ]);
  const topJobs = [...jobs].sort((a, b) => b._count.applications - a._count.applications).slice(0, 5);

  return (
    <div className="space-y-8">
      <PageHeader
        title={user.company.name}
        description="Ringkasan rekrutmen timmu hari ini."
        actions={
          <>
            <Link href={`/companies/${user.company.slug}`} className={buttonClasses({ variant: "outline" })}>
              <EyeIcon size={16} />
              Halaman publik
            </Link>
            <Link href="/dashboard/jobs/new" className={buttonClasses()}>
              <PlusIcon size={16} />
              Pasang lowongan
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Lowongan tayang" value={stats.activeJobs} hint={`${stats.draftJobs} masih draf`} icon={BriefcaseIcon} />
        <StatCard label="Total pelamar" value={stats.totalApplicants} icon={UsersIcon} tone="brand" />
        <StatCard label="Perlu ditinjau" value={stats.newApplicants} hint="Status masih terkirim" icon={ClockIcon} tone="signal" />
        <StatCard label="Diterima" value={stats.hired} icon={CheckCircleIcon} tone="moss" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card className="p-6">
            <SectionTitle>Pipeline pelamar</SectionTitle>
            <div className="mt-5">
              <PipelineBar byStatus={stats.byStatus} />
            </div>
          </Card>

          <Card className="p-6">
            <SectionTitle
              action={
                <Link href="/dashboard/jobs" className="text-sm font-bold text-brand-700 hover:underline">
                  Kelola lowongan
                </Link>
              }
            >
              Pelamar terbaru
            </SectionTitle>
            {recent.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">Belum ada pelamar. Pastikan lowonganmu sudah tayang.</p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100">
                {recent.map((application) => (
                  <li key={application.id}>
                    <Link
                      href={`/dashboard/jobs/${application.job.id}/applicants`}
                      className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-mist"
                    >
                      <PersonAvatar name={application.candidate.name} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-ink">{application.candidate.name}</p>
                        <p className="truncate text-[13px] text-slate-500">
                          {application.job.title}, {formatRelativeTime(application.createdAt)}
                        </p>
                      </div>
                      <Badge tone={APPLICATION_STATUS_TONES[application.status]}>
                        {APPLICATION_STATUS_LABELS[application.status]}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="self-start p-6">
          <SectionTitle>Lowongan paling diminati</SectionTitle>
          {topJobs.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Belum ada lowongan.</p>
          ) : (
            <ol className="mt-3 space-y-1">
              {topJobs.map((job) => (
                <li key={job.id}>
                  <Link
                    href={`/dashboard/jobs/${job.id}/applicants`}
                    className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-mist"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-bold text-ink">{job.title}</p>
                      <Badge tone={JOB_STATUS_TONES[job.status]} className="mt-1">
                        {JOB_STATUS_LABELS[job.status]}
                      </Badge>
                    </div>
                    <span className="text-right">
                      <span className="block text-xl font-extrabold text-ink">{job._count.applications}</span>
                      <span className="block text-xs text-slate-500">pelamar</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
