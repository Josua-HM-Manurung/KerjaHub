import Link from "next/link";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  type ApplicationStatusValue,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CheckIcon } from "@/components/icons";

const PIPELINE_COLORS: Record<ApplicationStatusValue, string> = {
  APPLIED: "bg-sky-500",
  REVIEWING: "bg-signal-400",
  INTERVIEW: "bg-violet-500",
  OFFERED: "bg-brand-600",
  HIRED: "bg-moss-600",
  REJECTED: "bg-slate-300",
};

/** Stacked bar showing how many applicants sit in each hiring stage. */
export function PipelineBar({ byStatus }: { byStatus: Partial<Record<ApplicationStatusValue, number>> }) {
  const total = APPLICATION_STATUSES.reduce((sum, status) => sum + (byStatus[status] ?? 0), 0);

  return (
    <div>
      <div
        className="flex h-4 overflow-hidden rounded-full bg-mist"
        role="img"
        aria-label={APPLICATION_STATUSES.map((s) => `${APPLICATION_STATUS_LABELS[s]} ${byStatus[s] ?? 0}`).join(", ")}
      >
        {total > 0 &&
          APPLICATION_STATUSES.map((status) => {
            const count = byStatus[status] ?? 0;
            if (!count) return null;
            return (
              <span
                key={status}
                className={cn("h-full border-r-2 border-white last:border-r-0", PIPELINE_COLORS[status])}
                style={{ width: `${(count / total) * 100}%` }}
              />
            );
          })}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {APPLICATION_STATUSES.map((status) => (
          <li key={status} className="flex items-center gap-2 text-sm">
            <span aria-hidden className={cn("size-2.5 rounded-full", PIPELINE_COLORS[status])} />
            <span className="text-slate-600">{APPLICATION_STATUS_LABELS[status]}</span>
            <span className="ml-auto font-bold text-ink">{byStatus[status] ?? 0}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Circular progress for profile completeness. */
export function ProgressRing({ value, size = 88 }: { value: number; size?: number }) {
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(Math.max(value, 0), 100) / 100);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-mist)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-signal-400)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-ink">{value}%</span>
    </div>
  );
}

export function Checklist({ items }: { items: { done: boolean; label: string; href: string }[] }) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item.label}>
          <Link
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-mist",
              item.done ? "text-slate-400" : "font-semibold text-ink",
            )}
          >
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                item.done ? "border-moss-600 bg-moss-600 text-white" : "border-slate-300",
              )}
            >
              {item.done && <CheckIcon size={11} strokeWidth={3.5} />}
            </span>
            <span className={item.done ? "line-through" : undefined}>{item.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
