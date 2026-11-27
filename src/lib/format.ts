const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const relativeFormatter = new Intl.RelativeTimeFormat("id", { numeric: "auto" });

/** 8500000 -> "Rp 8.500.000" */
export function formatIDR(amount: number): string {
  return idrFormatter.format(amount);
}

function compactNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded).replace(".", ",");
}

/** 8500000 -> "8,5 jt", 750000 -> "750 rb" */
export function formatCompactIDR(amount: number): string {
  if (amount >= 1_000_000_000) return `${compactNumber(amount / 1_000_000_000)} M`;
  if (amount >= 1_000_000) return `${compactNumber(amount / 1_000_000)} jt`;
  if (amount >= 1_000) return `${compactNumber(amount / 1_000)} rb`;
  return String(amount);
}

/**
 * Human readable monthly salary range.
 * Returns null when there is nothing to show.
 */
export function formatSalaryRange(
  min: number | null | undefined,
  max: number | null | undefined,
): string | null {
  const lo = typeof min === "number" && min > 0 ? min : null;
  const hi = typeof max === "number" && max > 0 ? max : null;
  if (lo !== null && hi !== null) {
    if (lo === hi) return `Rp ${formatCompactIDR(lo)}`;
    return `Rp ${formatCompactIDR(lo)} – ${formatCompactIDR(hi)}`;
  }
  if (lo !== null) return `Mulai Rp ${formatCompactIDR(lo)}`;
  if (hi !== null) return `Hingga Rp ${formatCompactIDR(hi)}`;
  return null;
}

/** Date -> "26 November 2026" */
export function formatDate(date: Date | string): string {
  return dateFormatter.format(new Date(date));
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 60 * 60 * 24 * 365],
  ["month", 60 * 60 * 24 * 30],
  ["week", 60 * 60 * 24 * 7],
  ["day", 60 * 60 * 24],
  ["hour", 60 * 60],
  ["minute", 60],
];

/** Date -> "3 hari yang lalu" / "kemarin" / "baru saja" */
export function formatRelativeTime(date: Date | string, now: Date = new Date()): string {
  const diffSeconds = Math.round((new Date(date).getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return "baru saja";
  for (const [unit, seconds] of UNITS) {
    if (abs >= seconds) {
      return relativeFormatter.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return "baru saja";
}
