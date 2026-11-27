import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { listCompanies, listIndustries } from "@/server/queries/companies";
import { Container, EmptyState } from "@/components/ui/card";
import { CompanyCard } from "@/components/company-card";

export const metadata: Metadata = {
  title: "Perusahaan",
  description: "Kenali perusahaan yang sedang merekrut di KerjaHub: budaya kerja, benefit, dan lowongan yang dibuka.",
};

type Props = { searchParams: Promise<{ industry?: string | string[] }> };

export default async function CompaniesPage({ searchParams }: Props) {
  const { industry: rawIndustry } = await searchParams;
  const industries = await listIndustries();
  const requested = Array.isArray(rawIndustry) ? rawIndustry[0] : rawIndustry;
  const industry = requested && industries.includes(requested) ? requested : undefined;
  const companies = await listCompanies(industry);
  const openJobs = companies.reduce((sum, company) => sum + company._count.jobs, 0);

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <Container className="py-10">
          <h1 className="text-[32px] font-extrabold tracking-tight text-ink">Perusahaan</h1>
          <p className="mt-1 text-[15px] text-slate-500">
            {companies.length} perusahaan{industry ? ` di bidang ${industry}` : ""} dengan {openJobs} lowongan dibuka.
          </p>
          <nav aria-label="Industri" className="scrollbar-none -mx-4 mt-6 overflow-x-auto px-4">
            <ul className="flex gap-2">
              <li>
                <IndustryChip href="/companies" active={!industry}>
                  Semua industri
                </IndustryChip>
              </li>
              {industries.map((item) => (
                <li key={item}>
                  <IndustryChip href={`/companies?industry=${encodeURIComponent(item)}`} active={industry === item}>
                    {item}
                  </IndustryChip>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </section>

      <Container className="py-10">
        {companies.length === 0 ? (
          <EmptyState illustration="board" title="Belum ada perusahaan di sini" description="Coba pilih industri lain." />
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {companies.map((company) => (
              <li key={company.id}>
                <CompanyCard company={company} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}

function IndustryChip({ href, active, children }: { href: string; active: boolean; children: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-block rounded-full border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors",
        active ? "border-ink bg-ink text-white" : "border-slate-300 bg-white text-ink hover:border-ink",
      )}
    >
      {children}
    </Link>
  );
}
