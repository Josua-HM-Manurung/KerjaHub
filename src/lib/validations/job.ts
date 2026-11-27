import { z } from "zod";
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_CATEGORIES, WORK_MODES } from "@/lib/constants";
import { checkboxField, optionalAmount, optionalText, skillsField } from "@/lib/validations/shared";

export const jobSchema = z
  .object({
    title: z.string().trim().min(5, "Judul minimal 5 karakter").max(120, "Judul maksimal 120 karakter"),
    category: z.enum(JOB_CATEGORIES, { error: "Pilih kategori pekerjaan" }),
    description: z
      .string()
      .trim()
      .min(50, "Deskripsi minimal 50 karakter")
      .max(10_000, "Deskripsi maksimal 10.000 karakter"),
    requirements: z
      .string()
      .trim()
      .min(20, "Kualifikasi minimal 20 karakter")
      .max(5_000, "Kualifikasi maksimal 5.000 karakter"),
    benefits: optionalText(3_000),
    location: z.string().trim().min(2, "Lokasi wajib diisi").max(100, "Lokasi terlalu panjang"),
    workMode: z.enum(WORK_MODES, { error: "Pilih sistem kerja" }),
    employmentType: z.enum(EMPLOYMENT_TYPES, { error: "Pilih tipe pekerjaan" }),
    experienceLevel: z.enum(EXPERIENCE_LEVELS, { error: "Pilih level pengalaman" }),
    salaryMin: optionalAmount,
    salaryMax: optionalAmount,
    showSalary: checkboxField,
    skills: skillsField,
    intent: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  })
  .refine((data) => data.salaryMin == null || data.salaryMax == null || data.salaryMin <= data.salaryMax, {
    error: "Gaji maksimum harus lebih besar atau sama dengan gaji minimum",
    path: ["salaryMax"],
  });

export type JobInput = z.infer<typeof jobSchema>;
