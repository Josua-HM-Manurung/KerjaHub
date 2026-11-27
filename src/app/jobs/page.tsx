import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { JOB_CATEGORY_LABELS } from "@/lib/constants";
import { buildJobsQuery, hasActiveFilters, parseJobFilters, type RawSearchParams } from "@/lib/search-params";
import { cn } from "@/lib/utils";
import { getCategoryCounts, searchJobs } from "@/server/queries/jobs";
import { buttonClasses } from "@/components/ui/button";
import { Container, EmptyState } from "@/components/ui/card";
import { Select } from "@/components/ui/form";
import { CategoryIcon } from "@/components/category";
import { MapPinIcon, SearchIcon, SlidersIcon } from "@/components/icons";
import { JobCard } from "@/components/job-card";
import { ActiveFilters, JobFilterFields } from "@/components/job-filters";
import { Pagination } from "@/components/pagination";

export const metadata: Metadata = {
  title: "Cari lowongan",
  description: "Cari lowongan kerja berdasarkan posisi, skill, kota, gaji, dan sistem kerja.",
};

type Props = { searchParams: Promise<RawSearchParams> };

export default async function JobsPage({ searchParams }: Props) {
  const filters = parseJobFilters(await searchParams);
  const [{ jobs, total, totalPages, page, pageSize }, categories] = await Promise.all([
    searchJobs(filters),
    getCategoryCounts(),
  ]);
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const allCount = categories.reduce((sum, item) => sum + item.count, 0);

  return (
    <form action="/jobs" method="get" role="search" aria-label="Cari lowongan">
      {/* Search header */}
      <section className="border-b border-slate-200 bg-white">
        <Container className="pt-10 pb-6">
          <h1 className="text-[32px] font-extrabold tracking-tight text-ink">Cari lowongan</h1>
          <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-slate-300 bg-white p-1.5 focus-within:border-ink sm:flex-row">
            <label className="flex flex-1 items-center gap-2 rounded-xl px-3">
              <SearchIcon size={20} className="shrink-0 text-slate-400" />
              <span className="sr-only">Kata kunci</span>
              <input
                name="q"
                defaultValue={filters.q}
                placeholder="Posisi, skill, atau perusahaan"
                className="h-11 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-slate-400"
              />
            </label>
            <label className="flex items-center gap-2 rounded-xl px-3 sm:w-56 sm:border-l sm:border-slate-200">
              <MapPinIcon size={20} className="shrink-0 text-slate-400" />
              <span className="sr-only">Lokasi</span>
              <input
                name="location"
                defaultValue={filters.location}
                placeholder="Kota"
                className="h-11 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-slate-400"
              />
            </label>
            <button type="submit" className={buttonClasses({ size: "lg", className: "sm:px-8" })}>
              Cari
            </button>
          </div>

          {/* Category chips keep the other filters */}
          <nav aria-label="Kategori" className="scrollbar-none -mx-4 mt-5 overflow-x-auto px-4">
            <ul className="flex gap-2">
              <li>
                <CategoryChip href={`/jobs${buildJobsQuery({ ...filters, category: undefined, page: 1 })}`} active={!filters.category}>
                  Semua <span className="text-slate-400">{allCount}</span>
                </CategoryChip>
              </li>
              {categories
                .filter((item) => item.count > 0)
                .map(({ category, count }) => (
                  <li key={category}>
                    <CategoryChip
                      href={`/jobs${buildJobsQuery({ ...filters, category, page: 1 })}`}
                      active={filters.category === category}
                    >
                      <CategoryIcon category={category} size={16} />
                      {JOB_CATEGORY_LABELS[category]} <span className="opacity-60">{count}</span>
                    </CategoryChip>
                  </li>
                ))}
            </ul>
          </nav>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <details className="group rounded-2xl border border-slate-200 bg-white" open>
            <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-bold text-ink lg:pointer-events-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2">
                <SlidersIcon size={18} />
                Filter
              </span>
            </summary>
            <div className="border-t border-slate-100 p-5">
              <JobFilterFields filters={filters} />
            </div>
          </details>
        </aside>

        <section aria-label="Hasil pencarian" className="min-w-0 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] text-slate-600" aria-live="polite">
              {total > 0 ? (
                <>
                  Menampilkan{" "}
                  <strong className="text-ink">
                    {from}–{to}
                  </strong>{" "}
                  dari <strong className="text-ink">{total}</strong> lowongan
                </>
              ) : (
                "Tidak ada lowongan yang cocok"
              )}
            </p>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Urutkan
              <Select name="sort" defaultValue={filters.sort} className="h-9 w-auto text-sm">
                <option value="newest">Terbaru</option>
                <option value="salary">Gaji tertinggi</option>
              </Select>
              <button type="submit" className={buttonClasses({ variant: "outline", size: "sm" })}>
                Terapkan
              </button>
            </label>
          </div>

          <ActiveFilters filters={filters} />

          <div className="space-y-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {jobs.length === 0 && (
            <EmptyState
              title="Belum ada lowongan yang cocok"
              description={
                hasActiveFilters(filters)
                  ? "Coba kata kunci lain, perluas lokasi, atau hapus beberapa filter."
                  : "Belum ada lowongan yang tayang saat ini."
              }
              action={
                hasActiveFilters(filters) ? (
                  <Link href="/jobs" className={buttonClasses({ variant: "outline" })}>
                    Hapus semua filter
                  </Link>
                ) : undefined
              }
            />
          )}

          <div className="pt-4">
            <Pagination filters={filters} totalPages={totalPages} />
          </div>
        </section>
      </Container>
    </form>
  );
}

function CategoryChip({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors",
        active ? "border-ink bg-ink text-white" : "border-slate-300 bg-white text-ink hover:border-ink",
      )}
    >
      {children}
    </Link>
  );
}
