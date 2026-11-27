import Link from "next/link";
import { companyColor } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { CompanyAvatar } from "@/components/company-avatar";
import { BuildingIcon, MapPinIcon } from "@/components/icons";

export type CompanyCardProps = {
  name: string;
  slug: string;
  tagline: string | null;
  logoUrl: string | null;
  brandColor: string | null;
  location: string;
  industry: string;
  _count: { jobs: number };
};

/** Decorative band in the company's brand color. */
export function CompanyCover({
  name,
  brandColor,
  className,
}: {
  name: string;
  brandColor?: string | null;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn("relative overflow-hidden", className)}
      style={{ backgroundColor: companyColor(name, brandColor) }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.22)_1.2px,transparent_1.2px)] [background-size:16px_16px]" />
      <div className="absolute inset-y-0 right-0 w-2/3 bg-gradient-to-l from-black/15 to-transparent" />
    </div>
  );
}

export function CompanyCard({ company }: { company: CompanyCardProps }) {
  const jobs = company._count.jobs;
  return (
    <Link
      href={`/companies/${company.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      <CompanyCover name={company.name} brandColor={company.brandColor} className="h-16" />
      <div className="flex flex-1 flex-col px-5 pb-5">
        <CompanyAvatar
          name={company.name}
          logoUrl={company.logoUrl}
          brandColor={company.brandColor}
          size="lg"
          className="relative -mt-8 ring-4 ring-white"
        />
        <p className="mt-3 text-[17px] font-bold text-ink group-hover:underline">{company.name}</p>
        {company.tagline && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{company.tagline}</p>}
        <ul className="mt-3 space-y-1 text-[13px] text-slate-500">
          <li className="flex items-center gap-1.5">
            <BuildingIcon size={15} className="text-slate-400" />
            {company.industry}
          </li>
          <li className="flex items-center gap-1.5">
            <MapPinIcon size={15} className="text-slate-400" />
            {company.location}
          </li>
        </ul>
        <p className={cn("mt-auto pt-4 text-sm font-bold", jobs > 0 ? "text-brand-700" : "text-slate-400")}>
          {jobs > 0 ? `${jobs} lowongan dibuka` : "Belum ada lowongan dibuka"}
        </p>
      </div>
    </Link>
  );
}
