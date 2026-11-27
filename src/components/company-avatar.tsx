import { companyColor, isDarkColor } from "@/lib/brand";
import { cn, initials } from "@/lib/utils";

const sizes = {
  xs: "size-8 text-xs rounded-lg",
  sm: "size-10 text-sm rounded-xl",
  md: "size-12 text-base rounded-xl",
  lg: "size-16 text-xl rounded-2xl",
  xl: "size-20 text-2xl rounded-[20px]",
  "2xl": "size-24 text-3xl rounded-3xl",
};

export function CompanyAvatar({
  name,
  logoUrl,
  brandColor,
  size = "md",
  className,
}: {
  name: string;
  logoUrl?: string | null;
  brandColor?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}) {
  if (logoUrl) {
    return (
      // Logos can be arbitrary external URLs, so next/image (which needs an allow-list) is not used.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt={`Logo ${name}`}
        loading="lazy"
        className={cn("shrink-0 bg-white object-cover", sizes[size], className)}
      />
    );
  }
  const color = companyColor(name, brandColor);
  return (
    <div
      aria-hidden
      style={{ backgroundColor: color }}
      className={cn(
        "flex shrink-0 items-center justify-center font-extrabold",
        isDarkColor(color) ? "text-white" : "text-ink",
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </div>
  );
}

/** Person avatar with initials (no photos are stored). */
export function PersonAvatar({ name, size = "sm" }: { name: string; size?: "xs" | "sm" | "md" }) {
  const s = { xs: "size-7 text-[11px]", sm: "size-9 text-xs", md: "size-12 text-base" }[size];
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-ink font-bold text-white", s)}
    >
      {initials(name)}
    </span>
  );
}
