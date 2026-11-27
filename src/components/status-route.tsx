import {
  APPLICATION_ROUTE,
  APPLICATION_STATUS_LABELS,
  type ApplicationStatusValue,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CheckIcon, XIcon } from "@/components/icons";

/**
 * An application's progress drawn like a commuter line: each status is a station.
 * Rejected applications stop at the station where they were declined.
 */
export function StatusRoute({
  status,
  compact = false,
  stoppedAt,
}: {
  status: ApplicationStatusValue;
  compact?: boolean;
  /** For rejected applications: the last station reached before the rejection. */
  stoppedAt?: ApplicationStatusValue;
}) {
  const rejected = status === "REJECTED";
  const currentIndex = rejected
    ? Math.max(0, APPLICATION_ROUTE.indexOf(stoppedAt ?? "REVIEWING"))
    : APPLICATION_ROUTE.indexOf(status);

  return (
    <ol className="flex w-full items-start" aria-label={`Status lamaran: ${APPLICATION_STATUS_LABELS[status]}`}>
      {APPLICATION_ROUTE.map((station, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        const isLast = index === APPLICATION_ROUTE.length - 1;
        const stopHere = rejected && current;

        return (
          <li
            key={station}
            className="relative flex flex-1 flex-col items-center"
            aria-current={current ? "step" : undefined}
          >
            {!isLast && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-[9px] left-1/2 h-[3px] w-full",
                  done ? "bg-ink" : "bg-slate-200",
                  compact && "top-[7px]",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex items-center justify-center rounded-full border-[3px]",
                compact ? "size-[17px]" : "size-[21px]",
                done && "border-ink bg-ink text-white",
                current && !stopHere && "border-ink bg-signal-400 text-ink",
                stopHere && "border-red-500 bg-red-500 text-white",
                !done && !current && "border-slate-200 bg-white",
              )}
            >
              {done && <CheckIcon size={compact ? 9 : 11} strokeWidth={3.5} />}
              {stopHere && <XIcon size={compact ? 9 : 11} strokeWidth={3.5} />}
            </span>
            {!compact && (
              <span
                className={cn(
                  "mt-2 text-center text-[11px] leading-tight sm:text-xs",
                  current ? "font-bold text-ink" : done ? "font-medium text-slate-600" : "text-slate-400",
                  stopHere && "text-red-600",
                )}
              >
                {stopHere ? "Tidak lolos" : APPLICATION_STATUS_LABELS[station]}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
