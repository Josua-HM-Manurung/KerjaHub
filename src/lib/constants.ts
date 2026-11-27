// Enum values mirrored from prisma/schema.prisma so they can be used in
// client components and validation without importing the Prisma runtime.

export const APP_NAME = "KerjaHub";

export const ROLES = ["CANDIDATE", "EMPLOYER"] as const;
export type RoleValue = (typeof ROLES)[number];

export const EMPLOYMENT_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
] as const;
export type EmploymentTypeValue = (typeof EMPLOYMENT_TYPES)[number];

export const WORK_MODES = ["ONSITE", "HYBRID", "REMOTE"] as const;
export type WorkModeValue = (typeof WORK_MODES)[number];

export const EXPERIENCE_LEVELS = ["ENTRY", "MID", "SENIOR", "LEAD"] as const;
export type ExperienceLevelValue = (typeof EXPERIENCE_LEVELS)[number];

export const JOB_CATEGORIES = [
  "ENGINEERING",
  "DATA",
  "DESIGN",
  "PRODUCT",
  "MARKETING",
  "SALES",
  "FINANCE",
  "OPERATIONS",
  "PEOPLE",
  "OTHER",
] as const;
export type JobCategoryValue = (typeof JOB_CATEGORIES)[number];

export const JOB_CATEGORY_LABELS: Record<JobCategoryValue, string> = {
  ENGINEERING: "Engineering",
  DATA: "Data & AI",
  DESIGN: "Desain & Kreatif",
  PRODUCT: "Produk",
  MARKETING: "Marketing",
  SALES: "Sales & Bisnis",
  FINANCE: "Keuangan",
  OPERATIONS: "Operasional",
  PEOPLE: "HR & People",
  OTHER: "Lainnya",
};

export const JOB_CATEGORY_DESCRIPTIONS: Record<JobCategoryValue, string> = {
  ENGINEERING: "Frontend, backend, mobile, DevOps, QA",
  DATA: "Analis data, data engineer, machine learning",
  DESIGN: "UI/UX, desain grafis, konten visual",
  PRODUCT: "Product manager, product owner",
  MARKETING: "Digital marketing, konten, brand",
  SALES: "Account executive, business development",
  FINANCE: "Akuntansi, finance, risk",
  OPERATIONS: "Operasional, logistik, customer support",
  PEOPLE: "Rekrutmen, people operations",
  OTHER: "Peran lain di luar kategori utama",
};

export const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;
export type JobStatusValue = (typeof JOB_STATUSES)[number];

export const APPLICATION_STATUSES = [
  "APPLIED",
  "REVIEWING",
  "INTERVIEW",
  "OFFERED",
  "HIRED",
  "REJECTED",
] as const;
export type ApplicationStatusValue = (typeof APPLICATION_STATUSES)[number];

/** Statuses a candidate can still withdraw from. */
export const WITHDRAWABLE_STATUSES: readonly ApplicationStatusValue[] = ["APPLIED", "REVIEWING"];

export const ROLE_LABELS: Record<RoleValue, string> = {
  CANDIDATE: "Pencari Kerja",
  EMPLOYER: "Perusahaan",
};

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentTypeValue, string> = {
  FULL_TIME: "Penuh Waktu",
  PART_TIME: "Paruh Waktu",
  CONTRACT: "Kontrak",
  INTERNSHIP: "Magang",
  FREELANCE: "Freelance",
};

export const WORK_MODE_LABELS: Record<WorkModeValue, string> = {
  ONSITE: "Di Kantor",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevelValue, string> = {
  ENTRY: "Entry Level / Fresh Graduate",
  MID: "Mid Level (2–5 tahun)",
  SENIOR: "Senior (5+ tahun)",
  LEAD: "Lead / Manager",
};

export const JOB_STATUS_LABELS: Record<JobStatusValue, string> = {
  DRAFT: "Draf",
  PUBLISHED: "Tayang",
  CLOSED: "Ditutup",
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatusValue, string> = {
  APPLIED: "Terkirim",
  REVIEWING: "Ditinjau",
  INTERVIEW: "Interview",
  OFFERED: "Penawaran",
  HIRED: "Diterima",
  REJECTED: "Tidak Lolos",
};

export type BadgeTone = "neutral" | "brand" | "blue" | "amber" | "violet" | "green" | "red";

export const JOB_STATUS_TONES: Record<JobStatusValue, BadgeTone> = {
  DRAFT: "neutral",
  PUBLISHED: "green",
  CLOSED: "red",
};

export const APPLICATION_STATUS_TONES: Record<ApplicationStatusValue, BadgeTone> = {
  APPLIED: "blue",
  REVIEWING: "amber",
  INTERVIEW: "violet",
  OFFERED: "brand",
  HIRED: "green",
  REJECTED: "red",
};

/** The happy path an application travels, in order (REJECTED can happen at any stop). */
export const APPLICATION_ROUTE: readonly ApplicationStatusValue[] = [
  "APPLIED",
  "REVIEWING",
  "INTERVIEW",
  "OFFERED",
  "HIRED",
];

export const APPLICATION_STATUS_HINTS: Record<ApplicationStatusValue, string> = {
  APPLIED: "Lamaran sudah diterima perusahaan.",
  REVIEWING: "Tim rekrutmen sedang meninjau profil dan CV-mu.",
  INTERVIEW: "Kamu lolos ke tahap interview. Cek email secara berkala.",
  OFFERED: "Selamat! Perusahaan mengirim penawaran kerja.",
  HIRED: "Kamu resmi diterima. Selamat bergabung!",
  REJECTED: "Belum berhasil kali ini. Masih banyak lowongan lain yang cocok.",
};

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"] as const;

export const SALARY_FILTER_OPTIONS = [
  { value: 5_000_000, label: "≥ Rp 5 jt" },
  { value: 10_000_000, label: "≥ Rp 10 jt" },
  { value: 15_000_000, label: "≥ Rp 15 jt" },
  { value: 20_000_000, label: "≥ Rp 20 jt" },
  { value: 30_000_000, label: "≥ Rp 30 jt" },
] as const;

export const JOB_SORTS = ["newest", "salary"] as const;
export type JobSortValue = (typeof JOB_SORTS)[number];

export const JOBS_PER_PAGE = 10;
export const MAX_SKILLS = 15;
