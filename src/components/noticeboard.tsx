import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { PinnedNote, type JobCardData } from "@/components/job-card";

// Fixed layout for up to four notes; tilt in degrees, delay in ms for the "pinned" entrance.
const SLOTS = [
  { className: "top-9 left-[6%]", tilt: -4, delay: 80 },
  { className: "top-16 right-[6%]", tilt: 3, delay: 220 },
  { className: "bottom-12 left-[12%]", tilt: 2.5, delay: 360 },
  { className: "bottom-16 right-[9%]", tilt: -3, delay: 500 },
];

/** The home page hero: real, latest jobs pinned to a board. */
export function Noticeboard({ jobs, newThisWeek }: { jobs: JobCardData[]; newThisWeek: number }) {
  const stickyStyle = { "--tilt": "7deg", animationDelay: "650ms" } as CSSProperties;

  return (
    <div className="relative h-[500px] overflow-hidden rounded-[28px] bg-board ring-1 ring-white/10">
      {/* Board frame shading */}
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[28px] shadow-[inset_0_2px_24px_rgb(0_0_0/0.35)]" />

      {jobs.slice(0, SLOTS.length).map((job, index) => (
        <PinnedNote
          key={job.id}
          job={job}
          tilt={SLOTS[index].tilt}
          delay={SLOTS[index].delay}
          className={SLOTS[index].className}
        />
      ))}

      {newThisWeek > 0 && (
        <div
          style={stickyStyle}
          className={cn(
            "absolute top-1/2 left-1/2 -mt-16 -ml-24 w-32 animate-pin-drop rounded-sm bg-signal-400 p-3 text-ink",
            "shadow-[0_14px_22px_-10px_rgb(0_0_0/0.6)] [transform:rotate(var(--tilt))]",
          )}
        >
          <p className="text-3xl leading-none font-extrabold">+{newThisWeek}</p>
          <p className="mt-1 text-xs leading-snug font-bold">lowongan baru minggu ini</p>
        </div>
      )}
    </div>
  );
}
