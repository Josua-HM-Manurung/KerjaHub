import type { ReactNode } from "react";
import { getLatestJobs, getPlatformStats } from "@/server/queries/jobs";
import { Container } from "@/components/ui/card";
import { CheckIcon } from "@/components/icons";
import { PinnedNote } from "@/components/job-card";

const points = [
  "Lamar langsung ke perusahaan, tanpa perantara",
  "Pantau setiap lamaran dari ditinjau sampai diterima",
  "Gratis untuk pencari kerja maupun perusahaan",
];

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const [jobs, stats] = await Promise.all([getLatestJobs(2), getPlatformStats()]);

  return (
    <Container className="grid grid-cols-1 gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-14">
      <div className="mx-auto w-full max-w-md lg:py-6">{children}</div>

      <aside
        aria-label="Tentang KerjaHub"
        className="relative hidden overflow-hidden rounded-[28px] bg-ink p-10 text-white lg:flex lg:flex-col"
      >
        <h2 className="max-w-sm text-[28px] leading-tight font-extrabold tracking-tight">
          {stats.jobs} lowongan sedang menunggu pelamar.
        </h2>
        <ul className="mt-6 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-[15px] text-ink-muted">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-signal-400 text-ink">
                <CheckIcon size={12} strokeWidth={3} />
              </span>
              {point}
            </li>
          ))}
        </ul>

        <div className="relative mt-10 min-h-[260px] flex-1 rounded-2xl bg-board">
          {jobs[0] && <PinnedNote job={jobs[0]} tilt={-4} delay={100} className="top-8 left-[8%]" />}
          {jobs[1] && <PinnedNote job={jobs[1]} tilt={3} delay={260} className="right-[8%] bottom-8" />}
        </div>
      </aside>
    </Container>
  );
}
