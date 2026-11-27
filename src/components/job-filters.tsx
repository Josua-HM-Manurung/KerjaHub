import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  JOB_CATEGORY_LABELS,
  SALARY_FILTER_OPTIONS,
  WORK_MODE_LABELS,
} from "@/lib/constants";
import { formatCompactIDR } from "@/lib/format";
import { buildJobsQuery, hasActiveFilters, type JobFilters as Filters } from "@/lib/search-params";
import { Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  BriefcaseIcon,
  GraduationIcon,
  LaptopIcon,
  MoneyIcon,
  XIcon,
  type IconProps,
} from "@/components/icons";

function FilterGroup({
  id,
  label,
  icon: Icon,
  children,
}: {
  id: string;
  label: string;
  icon: ComponentType<IconProps>;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold text-ink">
        <Icon size={16} className="text-slate-400" />
        {label}
      </label>
      {children}
    </div>
  );
}

function OptionSelect({ id, value, options }: { id: string; value?: string; options: Record<string, string> }) {
  return (
    <Select id={id} name={id} defaultValue={value ?? ""}>
      <option value="">Semua</option>
      {Object.entries(options).map(([optionValue, optionLabel]) => (
        <option key={optionValue} value={optionValue}>
          {optionLabel}
        </option>
      ))}
    </Select>
  );
}

/**
 * Sidebar fields. Rendered inside the page's GET form, so filters live in the URL:
 * results are shareable, bookmarkable and work without JavaScript.
 */
export function JobFilterFields({ filters }: { filters: Filters }) {
  return (
    <div className="space-y-5">
      {filters.category && <input type="hidden" name="category" value={filters.category} />}
      <FilterGroup id="mode" label="Sistem kerja" icon={LaptopIcon}>
        <OptionSelect id="mode" value={filters.mode} options={WORK_MODE_LABELS} />
      </FilterGroup>
      <FilterGroup id="type" label="Tipe pekerjaan" icon={BriefcaseIcon}>
        <OptionSelect id="type" value={filters.type} options={EMPLOYMENT_TYPE_LABELS} />
      </FilterGroup>
      <FilterGroup id="level" label="Level pengalaman" icon={GraduationIcon}>
        <OptionSelect id="level" value={filters.level} options={EXPERIENCE_LEVEL_LABELS} />
      </FilterGroup>
      <FilterGroup id="minSalary" label="Gaji minimal per bulan" icon={MoneyIcon}>
        <Select id="minSalary" name="minSalary" defaultValue={filters.minSalary ? String(filters.minSalary) : ""}>
          <option value="">Semua</option>
          {SALARY_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </FilterGroup>
      <Button type="submit" variant="secondary" className="w-full">
        Terapkan filter
      </Button>
    </div>
  );
}

type ChipKey = "q" | "location" | "category" | "mode" | "type" | "level" | "minSalary";

function withoutFilter(filters: Filters, key: ChipKey): Filters {
  const next: Filters = { ...filters, page: 1 };
  delete next[key];
  return next;
}

/** Removable chips for every active filter. */
export function ActiveFilters({ filters }: { filters: Filters }) {
  if (!hasActiveFilters(filters)) return null;

  const chips: { key: ChipKey; label: string }[] = [];
  if (filters.q) chips.push({ key: "q", label: `“${filters.q}”` });
  if (filters.location) chips.push({ key: "location", label: filters.location });
  if (filters.category) chips.push({ key: "category", label: JOB_CATEGORY_LABELS[filters.category] });
  if (filters.mode) chips.push({ key: "mode", label: WORK_MODE_LABELS[filters.mode] });
  if (filters.type) chips.push({ key: "type", label: EMPLOYMENT_TYPE_LABELS[filters.type] });
  if (filters.level) chips.push({ key: "level", label: EXPERIENCE_LEVEL_LABELS[filters.level].split(" (")[0] });
  if (filters.minSalary) chips.push({ key: "minSalary", label: `Gaji ≥ Rp ${formatCompactIDR(filters.minSalary)}` });

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={`/jobs${buildJobsQuery(withoutFilter(filters, chip.key))}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white py-1 pr-2 pl-3 text-[13px] font-semibold text-ink hover:border-ink"
          aria-label={`Hapus filter ${chip.label}`}
        >
          {chip.label}
          <XIcon size={14} className="text-slate-400" />
        </Link>
      ))}
      <Link href="/jobs" className="px-2 text-[13px] font-semibold text-brand-700 hover:underline">
        Hapus semua
      </Link>
    </div>
  );
}
