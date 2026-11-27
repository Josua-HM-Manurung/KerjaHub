import "server-only";
import { db } from "@/lib/db";
import type { ApplicationStatusValue } from "@/lib/constants";

export function getEmployerJobs(companyId: string) {
  return db.job.findMany({
    where: { companyId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
      location: true,
      workMode: true,
      employmentType: true,
      publishedAt: true,
      updatedAt: true,
      _count: { select: { applications: true } },
    },
  });
}

/** A job only if it belongs to the given company (ownership check). */
export function getEmployerJob(jobId: string, companyId: string) {
  return db.job.findFirst({ where: { id: jobId, companyId } });
}

export async function getJobApplicants(jobId: string, companyId: string, status?: ApplicationStatusValue) {
  const job = await db.job.findFirst({
    where: { id: jobId, companyId },
    select: { id: true, title: true, status: true },
  });
  if (!job) return null;

  const [applications, byStatus] = await Promise.all([
    db.application.findMany({
      where: { jobId, ...(status && { status }) },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        resumeUrl: true,
        coverLetter: true,
        employerNote: true,
        createdAt: true,
        candidate: {
          select: {
            name: true,
            email: true,
            phone: true,
            headline: true,
            location: true,
            skills: true,
          },
        },
      },
    }),
    db.application.groupBy({
      by: ["status"],
      where: { jobId },
      _count: { _all: true },
    }),
  ]);

  const counts: Partial<Record<ApplicationStatusValue, number>> = {};
  for (const row of byStatus) counts[row.status] = row._count._all;

  return { job, applications, counts };
}

export async function getEmployerStats(companyId: string) {
  const [jobsByStatus, applicationsByStatus] = await Promise.all([
    db.job.groupBy({
      by: ["status"],
      where: { companyId },
      _count: { _all: true },
    }),
    db.application.groupBy({
      by: ["status"],
      where: { job: { companyId } },
      _count: { _all: true },
    }),
  ]);

  const jobCount = (status: string) => jobsByStatus.find((row) => row.status === status)?._count._all ?? 0;
  const byStatus: Partial<Record<ApplicationStatusValue, number>> = {};
  for (const row of applicationsByStatus) byStatus[row.status] = row._count._all;

  return {
    activeJobs: jobCount("PUBLISHED"),
    draftJobs: jobCount("DRAFT"),
    totalApplicants: applicationsByStatus.reduce((sum, row) => sum + row._count._all, 0),
    newApplicants: byStatus.APPLIED ?? 0,
    hired: byStatus.HIRED ?? 0,
    byStatus,
  };
}

export function getRecentApplicants(companyId: string, limit = 5) {
  return db.application.findMany({
    where: { job: { companyId } },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      status: true,
      createdAt: true,
      candidate: { select: { name: true, headline: true } },
      job: { select: { id: true, title: true } },
    },
  });
}
