import { z } from "zod";
import { parseSkills } from "@/lib/utils";

/** Treats "" / whitespace / null as "not provided". */
export const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value ?? undefined;

/** Optional free text with a max length; "" becomes undefined. */
export const optionalText = (max: number, message?: string) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max, message ?? `Maksimal ${max} karakter`).optional());

/** A required http(s) URL (blocks javascript:, data:, etc.). */
export const httpUrl = (message = "URL tidak valid (harus diawali http:// atau https://)") =>
  z
    .string()
    .trim()
    .max(500, "URL terlalu panjang")
    .pipe(z.url(message))
    .refine((value) => /^https?:\/\//i.test(value), message);

/** Optional http(s) URL; "" becomes undefined. */
export const optionalHttpUrl = (message?: string) => z.preprocess(emptyToUndefined, httpUrl(message).optional());

/** Optional image: an http(s) URL or a path inside /public such as "/logos/acme.svg". */
export const optionalImageUrl = (message = "Gunakan URL http(s) atau path seperti /logos/nama.svg") =>
  z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .max(500, "URL terlalu panjang")
      .refine((value) => /^https?:\/\/\S+$/i.test(value) || /^\/[\w\-./]+$/.test(value), message)
      .optional(),
  );

/** Optional hex color such as #2D4FD7; "" becomes undefined. */
export const optionalHexColor = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Gunakan format warna hex, mis. #2D4FD7")
    .optional(),
);

/** Comma- or newline-separated list -> trimmed string[] (max `max` items, each max `itemMax` chars). */
export const listField = (max: number, itemMax = 80) =>
  z
    .string()
    .max(2_000, "Daftar terlalu panjang")
    .transform((value) =>
      value
        .split(/[\n,]/)
        .map((item) => item.trim().slice(0, itemMax))
        .filter(Boolean)
        .slice(0, max),
    );

/** Optional non-negative integer coming from a text/number input. */
export const optionalAmount = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: "Harus berupa angka" })
    .int("Harus bilangan bulat")
    .min(0, "Tidak boleh negatif")
    .max(1_000_000_000, "Nilai terlalu besar")
    .optional(),
);

/** Comma-separated skills -> string[] */
export const skillsField = z
  .string()
  .max(800, "Daftar skill terlalu panjang")
  .transform((value) => parseSkills(value));

/** HTML checkbox -> boolean ("on" when checked, missing when unchecked). */
export const checkboxField = z.preprocess(
  (value) => value === "on" || value === "true" || value === true,
  z.boolean(),
);

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email terlalu panjang")
  .pipe(z.email("Format email tidak valid"));

export const idField = z.string().trim().min(1, "ID tidak valid").max(64, "ID tidak valid");

/** Flattens a ZodError into { field: string[] } for form display. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string[] | undefined> {
  return z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
}
