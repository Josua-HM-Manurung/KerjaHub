import Link from "next/link";
import type { CSSProperties } from "react";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  JOB_CATEGORY_LABELS,
  WORK_MODE_LABELS,
  type EmploymentTypeValue,
  type ExperienceLevelValue,
  type JobCategoryValue,
  type WorkModeValue,
} from "@/lib/constants";
import { formatRelativeTime, formatSalaryRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CompanyAvatar } from "@/components/company-avatar";
import { BriefcaseIcon, ClockIcon, LaptopIcon, MapPinIcon, MoneyIcon } from "@/components/icons";

export type JobCardData = {
  id: string;
  title: string;
  category: JobCategoryValue;
  location: string;
  workMode: WorkModeValue;
  employmentType: EmploymentTypeValue;
  experienceLevel: ExperienceLevelValue;
  salaryMin: number | null;
  salaryMax: number | null;
  showSalary: boolean;
  skills: string[];
  publishedAt: Date | null;
  createdAt: Date;
  company: { name: string; slug: string; logoUrl: string | null; brandColor?: string | null };
};

const NEW_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

export function isNewJob(job: Pick<JobCardData, "publishedAt" | "createdAt">, now = Date.now()) {
  return now - (job.publishedAt ?? job.createdAt).getTime() < NEW_WINDOW_MS;
}

export function salaryText(job: Pick<JobCardData, "showSalary" | "salaryMin" | "salaryMax">) {
  return job.showSalary ? formatSalaryRange(job.salaryMin, job.salaryMax) : null;
}

/** Icon + text facts about a job. Used on cards and the detail page. */
export function JobFacts({ job, className }: { job: JobCardData; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-600", className)}>
      <li className="flex items-center gap-1.5">
        <MapPinIcon size={16} className="text-slate-400" />
        {job.location}
      </li>
      <li className="flex items-center gap-1.5">
        <LaptopIcon size={16} className="text-slate-400" />
        {WORK_MODE_LABELS[job.workMode]}
      </li>
      <li className="flex items-center gap-1.5">
        <BriefcaseIcon size={16} className="text-slate-400" />
        {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
      </li>
    </ul>
  );
}

export function JobCard({ job, highlight = false }: { job: JobCardData; highlight?: boolean }) {
  const salary = salaryText(job);
  const fresh = isNewJob(job);

  return (
    <article
      className={cn(
        "group relative flex flex-col gap-4 rounded-2xl border bg-white p-5 transition-colors sm:p-6",
        highlight ? "border-ink" : "border-slate-200 hover:border-slate-400",
      )}
    >
      <div className="flex items-start gap-4">
        <CompanyAvatar
          name={job.company.name}
          logoUrl={job.company.logoUrl}
          brandColor={job.company.brandColor}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-500">{job.company.name}</p>
          <h3 className="mt-0.5 text-[17px] leading-snug font-bold text-ink">
            <Link
              href={`/jobs/${job.id}`}
              className="rounded-sm after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {job.title}
            </Link>
          </h3>
        </div>
        {fresh && (
          <span className="shrink-0 rounded-full bg-signal-400 px-2.5 py-0.5 text-xs font-bold text-ink">Baru</span>
        )}
      </div>

      <JobFacts job={job} />

      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className={cn("flex items-center gap-1.5 text-[15px] font-bold", salary ? "text-ink" : "text-slate-400")}>
            <MoneyIcon size={17} className={salary ? "text-moss-600" : "text-slate-300"} />
            {salary ? `${salary} / bulan` : "Gaji tidak ditampilkan"}
          </p>
          <p className="mt-1 text-[13px] text-slate-500">
            {JOB_CATEGORY_LABELS[job.category]}, {EXPERIENCE_LEVEL_LABELS[job.experienceLevel].split(" (")[0]}
          </p>
        </div>
        <p className="flex items-center gap-1 text-[13px] text-slate-400">
          <ClockIcon size={14} />
          <time dateTime={(job.publishedAt ?? job.createdAt).toISOString()}>
            {formatRelativeTime(job.publishedAt ?? job.createdAt)}
          </time>
        </p>
      </div>
    </article>
  );
}

/** Compact row used in sidebars ("Lowongan serupa", recommendations). */
export function JobRow({ job }: { job: JobCardData }) {
  const salary = salaryText(job);
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-brand-600"
    >
      <CompanyAvatar name={job.company.name} logoUrl={job.company.logoUrl} brandColor={job.company.brandColor} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-bold text-ink">{job.title}</p>
        <p className="truncate text-[13px] text-slate-500">
          {job.company.name}, {job.location}
        </p>
        {salary && <p className="mt-0.5 text-[13px] font-semibold text-moss-700">{salary}</p>}
      </div>
    </Link>
  );
}

/** A job pinned to the hero noticeboard. */
export function PinnedNote({
  job,
  tilt,
  delay,
  className,
}: {
  job: JobCardData;
  tilt: number;
  delay: number;
  className?: string;
}) {
  const salary = salaryText(job);
  const style = { "--tilt": `${tilt}deg`, animationDelay: `${delay}ms` } as CSSProperties;

  return (
    <Link
      href={`/jobs/${job.id}`}
      style={style}
      className={cn(
        "group absolute block w-60 animate-pin-drop rounded-md bg-white p-4 pt-5 text-ink shadow-[0_18px_30px_-12px_rgb(0_0_0/0.55)] [transform:rotate(var(--tilt))]",
        "transition-[box-shadow] hover:shadow-[0_24px_40px_-12px_rgb(0_0_0/0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal-400",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rounded-full bg-signal-400 shadow-[inset_-2px_-2px_0_rgb(0_0_0/0.18),0_2px_3px_rgb(0_0_0/0.35)]"
      />
      <div className="flex items-center gap-2">
        <CompanyAvatar name={job.company.name} logoUrl={job.company.logoUrl} brandColor={job.company.brandColor} size="xs" />
        <span className="truncate text-xs font-semibold text-slate-500">{job.company.name}</span>
      </div>
      <p className="mt-3 text-[15px] leading-snug font-extrabold">{job.title}</p>
      <p className="mt-2 text-xs text-slate-500">
        {job.location}, {WORK_MODE_LABELS[job.workMode]}
      </p>
      {salary && (
        <p className="mt-3 inline-block rounded bg-moss-50 px-2 py-0.5 text-xs font-bold text-moss-700">{salary}</p>
      )}
    </Link>
  );
}
