// Deterministic fallback colors for companies that have not set a brand color.
const FALLBACK_COLORS = ["#2D4FD7", "#0E8C7F", "#7A4A2E", "#6D3FD1", "#E8641B", "#C2257A", "#2F7D32", "#1E88C8"];

function hashString(value: string): number {
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

/** The company's brand color, or a stable color derived from its name. */
export function companyColor(name: string, brandColor?: string | null): string {
  if (brandColor && /^#[0-9a-fA-F]{6}$/.test(brandColor)) return brandColor;
  return FALLBACK_COLORS[hashString(name) % FALLBACK_COLORS.length];
}

/** True when white text is readable on top of `hex` (simple relative luminance check). */
export function isDarkColor(hex: string): boolean {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.4;
}
