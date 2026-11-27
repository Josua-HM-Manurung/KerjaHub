import { MAX_SKILLS } from "@/lib/constants";

type ClassValue = string | false | null | undefined;

/** Joins truthy class names. Tiny replacement for `clsx`. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Converts text into a URL-friendly slug, e.g. "PT Kopi Digital!" -> "pt-kopi-digital". */
export function slugify(input: string, maxLength = 60): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

/**
 * Parses a comma-separated skills string into a clean, de-duplicated list.
 * "React, node.js, react , ,TypeScript" -> ["React", "node.js", "TypeScript"]
 */
export function parseSkills(input: string, max = MAX_SKILLS): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of input.split(",")) {
    const skill = raw.trim().replace(/\s+/g, " ").slice(0, 40);
    const key = skill.toLowerCase();
    if (!skill || seen.has(key)) continue;
    seen.add(key);
    result.push(skill);
    if (result.length >= max) break;
  }
  return result;
}

/**
 * Only allows same-origin relative paths to prevent open redirects.
 * Returns null for anything suspicious.
 */
export function safeRedirectPath(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 512) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  return value;
}

/** Initials for avatar placeholders: "Nusantara Pay" -> "NP". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const letters = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[1][0];
  return letters.toUpperCase();
}

/** Reads a string field from FormData ("" when missing or a File). */
export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** Returns the string fields of a form, minus any keys listed in `omit` (e.g. passwords). */
export function formValues(formData: FormData, omit: string[] = []): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string" || key.startsWith("$ACTION") || omit.includes(key)) continue;
    values[key] = value;
  }
  return values;
}

/** True when an error is a Prisma unique-constraint violation (P2002). */
export function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}
