import Link from "next/link";
import { buildJobsQuery, type JobFilters } from "@/lib/search-params";
import { pageWindow } from "@/lib/pagination";
import { cn } from "@/lib/utils";

const itemBase = "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium";

export function Pagination({ filters, totalPages }: { filters: JobFilters; totalPages: number }) {
  if (totalPages <= 1) return null;
  const current = Math.min(filters.page, totalPages);
  const href = (page: number) => `/jobs${buildJobsQuery({ ...filters, page })}`;

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Halaman">
      {current > 1 ? (
        <Link href={href(current - 1)} className={cn(itemBase, "text-slate-600 hover:bg-slate-100")} rel="prev">
          ← Sebelumnya
        </Link>
      ) : (
        <span className={cn(itemBase, "text-slate-300")}>← Sebelumnya</span>
      )}

      <div className="hidden items-center gap-1 sm:flex">
        {pageWindow(current, totalPages).map((page, index) =>
          page === null ? (
            <span key={`gap-${index}`} className="px-1 text-slate-400">
              …
            </span>
          ) : (
            <Link
              key={page}
              href={href(page)}
              aria-current={page === current ? "page" : undefined}
              className={cn(
                itemBase,
                page === current ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              {page}
            </Link>
          ),
        )}
      </div>

      {current < totalPages ? (
        <Link href={href(current + 1)} className={cn(itemBase, "text-slate-600 hover:bg-slate-100")} rel="next">
          Berikutnya →
        </Link>
      ) : (
        <span className={cn(itemBase, "text-slate-300")}>Berikutnya →</span>
      )}
    </nav>
  );
}
