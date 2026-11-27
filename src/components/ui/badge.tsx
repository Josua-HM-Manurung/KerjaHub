import type { ReactNode } from "react";
import type { BadgeTone } from "@/lib/constants";
import { cn } from "@/lib/utils";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700",
  brand: "bg-brand-50 text-brand-700",
  blue: "bg-sky-50 text-sky-800",
  amber: "bg-signal-100 text-amber-900",
  violet: "bg-violet-50 text-violet-800",
  green: "bg-moss-50 text-moss-700",
  red: "bg-red-50 text-red-700",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
