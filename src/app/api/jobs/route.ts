import { NextResponse, type NextRequest } from "next/server";
import { parseJobFilters, searchParamsToObject } from "@/lib/search-params";
import { searchJobs } from "@/server/queries/jobs";

/**
 * Public read-only REST endpoint.
 * GET /api/jobs?q=react&location=jakarta&mode=REMOTE&type=FULL_TIME&level=MID&minSalary=10000000&sort=salary&page=2
 */
export async function GET(request: NextRequest) {
  const filters = parseJobFilters(searchParamsToObject(request.nextUrl.searchParams));
  const { jobs, total, page, pageSize, totalPages } = await searchJobs(filters);

  const data = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    url: new URL(`/jobs/${job.id}`, request.nextUrl.origin).toString(),
    company: { name: job.company.name, slug: job.company.slug },
    location: job.location,
    workMode: job.workMode,
    employmentType: job.employmentType,
    experienceLevel: job.experienceLevel,
    salary: job.showSalary ? { min: job.salaryMin, max: job.salaryMax, currency: "IDR", period: "month" } : null,
    skills: job.skills,
    publishedAt: job.publishedAt,
  }));

  return NextResponse.json(
    { data, meta: { total, page, pageSize, totalPages, filters } },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
