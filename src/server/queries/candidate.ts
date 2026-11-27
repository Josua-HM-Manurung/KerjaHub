import "server-only";
import { db } from "@/lib/db";
import { jobCardSelect } from "@/server/queries/jobs";

export function getCandidateProfile(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      headline: true,
      bio: true,
      location: true,
      phone: true,
      skills: true,
      resumeUrl: true,
    },
  });
}

export function getCandidateApplications(userId: string) {
  return db.application.findMany({
    where: { candidateId: userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      resumeUrl: true,
      job: {
        select: {
          id: true,
          title: true,
          status: true,
          location: true,
          company: { select: { name: true, slug: true, logoUrl: true, brandColor: true } },
        },
      },
    },
  });
}

export function getApplicationForJob(jobId: string, userId: string) {
  return db.application.findUnique({
    where: { jobId_candidateId: { jobId, candidateId: userId } },
    select: { id: true, status: true, createdAt: true },
  });
}

export async function isJobSaved(jobId: string, userId: string): Promise<boolean> {
  const saved = await db.savedJob.findUnique({
    where: { userId_jobId: { userId, jobId } },
    select: { jobId: true },
  });
  return Boolean(saved);
}

export function getSavedJobs(userId: string) {
  return db.savedJob.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      createdAt: true,
      job: { select: { ...jobCardSelect, status: true } },
    },
  });
}

export async function getCandidateStats(userId: string) {
  const [byStatus, saved] = await Promise.all([
    db.application.groupBy({
      by: ["status"],
      where: { candidateId: userId },
      _count: { _all: true },
    }),
    db.savedJob.count({ where: { userId } }),
  ]);

  const count = (statuses: string[]) =>
    byStatus.filter((row) => statuses.includes(row.status)).reduce((sum, row) => sum + row._count._all, 0);

  return {
    total: count(["APPLIED", "REVIEWING", "INTERVIEW", "OFFERED", "HIRED", "REJECTED"]),
    inProgress: count(["APPLIED", "REVIEWING"]),
    interview: count(["INTERVIEW", "OFFERED"]),
    saved,
  };
}
