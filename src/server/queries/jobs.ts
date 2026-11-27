import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { JOB_CATEGORIES, JOBS_PER_PAGE, type JobCategoryValue } from "@/lib/constants";
import type { JobFilters } from "@/lib/search-params";

/** Fields needed to render a job card (list views, API). */
export const jobCardSelect = {
  id: true,
  title: true,
  category: true,
  location: true,
  workMode: true,
  employmentType: true,
  experienceLevel: true,
  salaryMin: true,
  salaryMax: true,
  showSalary: true,
  skills: true,
  publishedAt: true,
  createdAt: true,
  company: { select: { name: true, slug: true, logoUrl: true, brandColor: true } },
} satisfies Prisma.JobSelect;

export type JobCardData = Prisma.JobGetPayload<{ select: typeof jobCardSelect }>;

/** Translates validated filters into a Prisma where clause (published jobs only). */
export function buildJobWhere(filters: JobFilters): Prisma.JobWhereInput {
  const and: Prisma.JobWhereInput[] = [{ status: "PUBLISHED" }];

  if (filters.q) {
    and.push({
      OR: [
        { title: { contains: filters.q, mode: "insensitive" } },
        { description: { contains: filters.q, mode: "insensitive" } },
        { company: { name: { contains: filters.q, mode: "insensitive" } } },
        { skills: { has: filters.q } },
      ],
    });
  }
  if (filters.location) {
    and.push({ location: { contains: filters.location, mode: "insensitive" } });
  }
  if (filters.category) and.push({ category: filters.category });
  if (filters.type) and.push({ employmentType: filters.type });
  if (filters.mode) and.push({ workMode: filters.mode });
  if (filters.level) and.push({ experienceLevel: filters.level });
  if (filters.minSalary) {
    // Match when the top of the range reaches the requested minimum,
    // or when only a minimum is published and it is high enough.
    and.push({
      OR: [
        { salaryMax: { gte: filters.minSalary } },
        { salaryMax: null, salaryMin: { gte: filters.minSalary } },
      ],
    });
  }

  return { AND: and };
}

export async function searchJobs(filters: JobFilters) {
  const where = buildJobWhere(filters);
  const orderBy: Prisma.JobOrderByWithRelationInput[] =
    filters.sort === "salary"
      ? [{ salaryMax: { sort: "desc", nulls: "last" } }, { publishedAt: "desc" }]
      : [{ publishedAt: "desc" }, { createdAt: "desc" }];

  const [total, jobs] = await db.$transaction([
    db.job.count({ where }),
    db.job.findMany({
      where,
      orderBy,
      select: jobCardSelect,
      skip: (filters.page - 1) * JOBS_PER_PAGE,
      take: JOBS_PER_PAGE,
    }),
  ]);

  return {
    jobs,
    total,
    page: filters.page,
    pageSize: JOBS_PER_PAGE,
    totalPages: Math.max(1, Math.ceil(total / JOBS_PER_PAGE)),
  };
}

export function getLatestJobs(limit = 6) {
  return db.job.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    select: jobCardSelect,
    take: limit,
  });
}

/**
 * Full job detail. Visibility (draft/closed) is decided by the caller.
 * Wrapped in React `cache` so generateMetadata and the page share one query.
 */
export const getJobDetail = cache((id: string) => {
  return db.job.findUnique({
    where: { id },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          tagline: true,
          logoUrl: true,
          brandColor: true,
          location: true,
          industry: true,
          size: true,
          founded: true,
          website: true,
          perks: true,
          _count: { select: { jobs: { where: { status: "PUBLISHED" } } } },
        },
      },
      _count: { select: { applications: true } },
    },
  });
});

export type JobDetail = NonNullable<Awaited<ReturnType<typeof getJobDetail>>>;

export function getSimilarJobs(job: Pick<JobDetail, "id" | "skills" | "experienceLevel">, limit = 3) {
  return db.job.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: job.id },
      OR: [
        ...(job.skills.length ? [{ skills: { hasSome: job.skills } }] : []),
        { experienceLevel: job.experienceLevel },
      ],
    },
    orderBy: { publishedAt: "desc" },
    select: jobCardSelect,
    take: limit,
  });
}

/** Number of published jobs per category, including categories with zero jobs. */
export async function getCategoryCounts() {
  const rows = await db.job.groupBy({
    by: ["category"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
  });
  const counts: Partial<Record<JobCategoryValue, number>> = {};
  for (const row of rows) counts[row.category] = row._count._all;
  return JOB_CATEGORIES.map((category) => ({ category, count: counts[category] ?? 0 }));
}

/** Published jobs that share skills with the candidate and that they have not applied to yet. */
export function getRecommendedJobs(userId: string, skills: string[], limit = 4) {
  return db.job.findMany({
    where: {
      status: "PUBLISHED",
      applications: { none: { candidateId: userId } },
      ...(skills.length > 0 && { skills: { hasSome: skills } }),
    },
    orderBy: { publishedAt: "desc" },
    select: jobCardSelect,
    take: limit,
  });
}

/** Jobs with a published salary, highest first — used for the "well paid" strip. */
export function getTopPayingJobs(limit = 4) {
  return db.job.findMany({
    where: { status: "PUBLISHED", showSalary: true, salaryMax: { not: null } },
    orderBy: { salaryMax: "desc" },
    select: jobCardSelect,
    take: limit,
  });
}

export async function getPlatformStats() {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [jobs, companies, candidates, newThisWeek] = await Promise.all([
    db.job.count({ where: { status: "PUBLISHED" } }),
    db.company.count(),
    db.user.count({ where: { role: "CANDIDATE" } }),
    db.job.count({ where: { status: "PUBLISHED", publishedAt: { gte: weekAgo } } }),
  ]);
  return { jobs, companies, candidates, newThisWeek };
}
