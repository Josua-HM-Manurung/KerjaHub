import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { jobCardSelect } from "@/server/queries/jobs";

const companyCardSelect = {
  id: true,
  name: true,
  slug: true,
  tagline: true,
  logoUrl: true,
  brandColor: true,
  location: true,
  industry: true,
  size: true,
  _count: { select: { jobs: { where: { status: "PUBLISHED" } } } },
} satisfies Prisma.CompanySelect;

export type CompanyCardData = Prisma.CompanyGetPayload<{ select: typeof companyCardSelect }>;

export function listCompanies(industry?: string) {
  return db.company.findMany({
    where: industry ? { industry } : undefined,
    orderBy: { name: "asc" },
    select: companyCardSelect,
  });
}

export async function listIndustries(): Promise<string[]> {
  const rows = await db.company.findMany({ distinct: ["industry"], select: { industry: true }, orderBy: { industry: "asc" } });
  return rows.map((row) => row.industry);
}

/** Companies with the most open jobs (for the home page). */
export function getFeaturedCompanies(limit = 6) {
  return db.company.findMany({
    where: { jobs: { some: { status: "PUBLISHED" } } },
    orderBy: { jobs: { _count: "desc" } },
    select: companyCardSelect,
    take: limit,
  });
}

/** Companies that have a logo, for the "hiring now" logo strip. */
export function getHiringLogos(limit = 12) {
  return db.company.findMany({
    where: { logoUrl: { not: null }, jobs: { some: { status: "PUBLISHED" } } },
    orderBy: { name: "asc" },
    select: { name: true, slug: true, logoUrl: true },
    take: limit,
  });
}

export function getCompanyBySlug(slug: string) {
  return db.company.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      tagline: true,
      description: true,
      website: true,
      location: true,
      industry: true,
      size: true,
      logoUrl: true,
      brandColor: true,
      founded: true,
      perks: true,
      createdAt: true,
      jobs: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        select: jobCardSelect,
      },
    },
  });
}

export function getCompanyForOwner(ownerId: string) {
  return db.company.findUnique({
    where: { ownerId },
    include: { _count: { select: { jobs: { where: { status: "PUBLISHED" } } } } },
  });
}
