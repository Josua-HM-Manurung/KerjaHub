import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, type ComponentType } from "react";
import { getCompanyBySlug } from "@/server/queries/companies";
import { formatDate } from "@/lib/format";
import { buttonClasses } from "@/components/ui/button";
import { Card, Container, EmptyState } from "@/components/ui/card";
import { CompanyAvatar } from "@/components/company-avatar";
import { CompanyCover } from "@/components/company-card";
import {
  BriefcaseIcon,
  CalendarIcon,
  CheckIcon,
  ExternalLinkIcon,
  MapPinIcon,
  UsersIcon,
  type IconProps,
} from "@/components/icons";
import { JobCard } from "@/components/job-card";
import { RichText } from "@/components/rich-text";

type Props = { params: Promise<{ slug: string }> };

const loadCompany = cache(getCompanyBySlug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const company = await loadCompany((await params).slug);
  if (!company) return { title: "Perusahaan tidak ditemukan" };
  return { title: company.name, description: company.tagline ?? company.description.slice(0, 160) };
}

export default async function CompanyPage({ params }: Props) {
  const company = await loadCompany((await params).slug);
  if (!company) notFound();

  return (
    <>
      <CompanyCover name={company.name} brandColor={company.brandColor} className="h-40 sm:h-52" />

      <Container>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <CompanyAvatar
              name={company.name}
              logoUrl={company.logoUrl}
              brandColor={company.brandColor}
              size="2xl"
              className="relative -mt-12 ring-4 ring-slate-50"
            />
            <div className="sm:pb-1">
              <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{company.name}</h1>
              {company.tagline && <p className="mt-1 max-w-2xl text-[15px] text-slate-600">{company.tagline}</p>}
            </div>
          </div>
          <div className="flex shrink-0 gap-2 sm:pb-1">
            <a href="#lowongan" className={buttonClasses()}>
              Lihat {company.jobs.length} lowongan
            </a>
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={buttonClasses({ variant: "outline" })}
              >
                Website
                <ExternalLinkIcon size={15} />
              </a>
            )}
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 md:grid-cols-4">
          <Stat icon={BriefcaseIcon} label="Lowongan dibuka" value={String(company.jobs.length)} />
          <Stat icon={UsersIcon} label="Ukuran tim" value={company.size ? `${company.size} orang` : "—"} />
          <Stat icon={CalendarIcon} label="Berdiri" value={company.founded ? String(company.founded) : "—"} />
          <Stat icon={MapPinIcon} label="Kantor pusat" value={company.location} />
        </dl>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
          <Card className="p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight text-ink">Tentang {company.name}</h2>
            <RichText text={company.description} className="mt-4" />
            <p className="mt-6 text-[13px] text-slate-500">
              {company.industry}. Bergabung di KerjaHub sejak {formatDate(company.createdAt)}.
            </p>
          </Card>

          <Card className="p-6 sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight text-ink">Benefit dan budaya</h2>
            {company.perks.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {company.perks.map((perk) => (
                  <li key={perk} className="flex gap-3 text-[15px] text-slate-700">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-moss-50 text-moss-700">
                      <CheckIcon size={14} strokeWidth={2.5} />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Perusahaan belum menambahkan benefit.</p>
            )}
          </Card>
        </div>

        <section id="lowongan" className="mt-12 scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">Lowongan dibuka</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {company.jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
          {company.jobs.length === 0 && (
            <EmptyState
              illustration="board"
              title="Belum ada lowongan dibuka"
              description="Simpan halaman ini dan kunjungi lagi nanti."
            />
          )}
        </section>
      </Container>
    </>
  );
}

function Stat({ icon: Icon, label, value }: { icon: ComponentType<IconProps>; label: string; value: string }) {
  return (
    <div className="bg-white p-4 sm:p-5">
      <dt className="flex items-center gap-1.5 text-[13px] text-slate-500">
        <Icon size={15} className="text-slate-400" />
        {label}
      </dt>
      <dd className="mt-1 font-bold text-ink">{value}</dd>
    </div>
  );
}
