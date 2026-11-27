import Link from "next/link";
import { cn } from "@/lib/utils";

/** KerjaHub mark: a note pinned to a board. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8", className)} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="#13213C" />
      <g transform="rotate(-6 32 36)">
        <rect x="15" y="17" width="34" height="34" rx="4" fill="#fff" />
        <rect x="21" y="29" width="18" height="3.5" rx="1.75" fill="#13213C" />
        <rect x="21" y="36" width="22" height="3.5" rx="1.75" fill="#C9D1E3" />
        <rect x="21" y="43" width="13" height="3.5" rx="1.75" fill="#C9D1E3" />
      </g>
      <circle cx="31" cy="17" r="6" fill="#FFC23D" />
    </svg>
  );
}

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2.5 rounded-lg text-[19px] font-extrabold tracking-tight",
        inverse ? "text-white" : "text-ink",
      )}
      aria-label="KerjaHub, ke beranda"
    >
      <LogoMark />
      <span>KerjaHub</span>
    </Link>
  );
}
