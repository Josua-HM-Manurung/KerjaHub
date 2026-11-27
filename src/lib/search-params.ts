import {
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  JOB_CATEGORIES,
  JOB_SORTS,
  WORK_MODES,
  type EmploymentTypeValue,
  type ExperienceLevelValue,
  type JobCategoryValue,
  type JobSortValue,
  type WorkModeValue,
} from "@/lib/constants";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export type JobFilters = {
  q?: string;
  location?: string;
  category?: JobCategoryValue;
  type?: EmploymentTypeValue;
  mode?: WorkModeValue;
  level?: ExperienceLevelValue;
  minSalary?: number;
  sort: JobSortValue;
  page: number;
};

function first(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  const trimmed = v?.trim();
  return trimmed ? trimmed : undefined;
}

function oneOf<T extends string>(options: readonly T[], value: string | undefined): T | undefined {
  return value && (options as readonly string[]).includes(value) ? (value as T) : undefined;
}

function positiveInt(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

/** Turns untrusted URL search params into a typed, validated filter object. */
export function parseJobFilters(params: RawSearchParams): JobFilters {
  return {
    q: first(params.q)?.slice(0, 100),
    location: first(params.location)?.slice(0, 100),
    category: oneOf(JOB_CATEGORIES, first(params.category)),
    type: oneOf(EMPLOYMENT_TYPES, first(params.type)),
    mode: oneOf(WORK_MODES, first(params.mode)),
    level: oneOf(EXPERIENCE_LEVELS, first(params.level)),
    minSalary: positiveInt(first(params.minSalary)),
    sort: oneOf(JOB_SORTS, first(params.sort)) ?? "newest",
    page: Math.min(positiveInt(first(params.page)) ?? 1, 1000),
  };
}

/** Converts URLSearchParams (e.g. from a Route Handler) into RawSearchParams. */
export function searchParamsToObject(params: URLSearchParams): RawSearchParams {
  const result: RawSearchParams = {};
  for (const key of new Set(params.keys())) {
    const values = params.getAll(key);
    result[key] = values.length > 1 ? values : values[0];
  }
  return result;
}

/** Builds a query string from filters, dropping defaults/empty values. */
export function buildJobsQuery(filters: Partial<JobFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.location) params.set("location", filters.location);
  if (filters.category) params.set("category", filters.category);
  if (filters.type) params.set("type", filters.type);
  if (filters.mode) params.set("mode", filters.mode);
  if (filters.level) params.set("level", filters.level);
  if (filters.minSalary) params.set("minSalary", String(filters.minSalary));
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** True when any filter (other than sort/page) is active. */
export function hasActiveFilters(filters: JobFilters): boolean {
  return Boolean(
    filters.q ||
      filters.location ||
      filters.category ||
      filters.type ||
      filters.mode ||
      filters.level ||
      filters.minSalary,
  );
}
