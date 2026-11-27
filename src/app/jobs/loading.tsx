import { Container } from "@/components/ui/card";

export default function JobsLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="border-b border-slate-200 bg-white">
        <Container className="pt-10 pb-6">
          <div className="h-9 w-56 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-5 h-14 animate-pulse rounded-2xl bg-slate-100" />
          <div className="mt-5 flex gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-9 w-28 animate-pulse rounded-full bg-slate-100" />
            ))}
          </div>
        </Container>
      </div>
      <Container className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-[260px_1fr]">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200/60" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-40 animate-pulse rounded-2xl bg-slate-200/60" />
          ))}
        </div>
      </Container>
      <span className="sr-only">Memuat lowongan…</span>
    </div>
  );
}
