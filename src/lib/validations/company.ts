import { z } from "zod";
import { COMPANY_SIZES } from "@/lib/constants";
import {
  emptyToUndefined,
  listField,
  optionalHexColor,
  optionalHttpUrl,
  optionalImageUrl,
  optionalText,
} from "@/lib/validations/shared";

const currentYear = new Date().getFullYear();

export const companySchema = z.object({
  name: z.string().trim().min(2, "Nama perusahaan minimal 2 karakter").max(100, "Nama terlalu panjang"),
  tagline: optionalText(140),
  description: z
    .string()
    .trim()
    .min(30, "Deskripsi minimal 30 karakter")
    .max(5_000, "Deskripsi maksimal 5.000 karakter"),
  website: optionalHttpUrl(),
  location: z.string().trim().min(2, "Lokasi wajib diisi").max(100, "Lokasi terlalu panjang"),
  industry: z.string().trim().min(2, "Industri wajib diisi").max(60, "Industri terlalu panjang"),
  size: z.preprocess(emptyToUndefined, z.enum(COMPANY_SIZES).optional()),
  logoUrl: optionalImageUrl(),
  brandColor: optionalHexColor,
  founded: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: "Tahun tidak valid" })
      .int("Tahun tidak valid")
      .min(1900, "Tahun tidak valid")
      .max(currentYear, "Tahun tidak boleh di masa depan")
      .optional(),
  ),
  perks: listField(12),
});

export type CompanyInput = z.infer<typeof companySchema>;
