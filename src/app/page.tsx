import Link from "next/link";
import { getCategoryCounts, getLatestJobs, getPlatformStats } from "@/server/queries/jobs";
import { getFeaturedCompanies, getHiringLogos } from "@/server/queries/companies";
import { JOB_CATEGORY_DESCRIPTIONS, JOB_CATEGORY_LABELS } from "@/lib/constants";
import { buttonClasses } from "@/components/ui/button";
import { Container, EmptyState } from "@/components/ui/card";
import { CategoryIcon } from "@/components/category";
import { CompanyAvatar } from "@/components/company-avatar";
import { CompanyCard } from "@/components/company-card";
import { ArrowRightIcon, MapPinIcon, SearchIcon } from "@/components/icons";
import { JobCard } from "@/components/job-card";
import { Noticeboard } from "@/components/noticeboard";

const numberFormat = new Intl.NumberFormat("id-ID");

const quickSearches = [
  { href: "/jobs?mode=REMOTE", label: "Remote" },
  { href: "/jobs?level=ENTRY", label: "Fresh graduate" },
  { href: "/jobs?type=INTERNSHIP", label: "Magang" },
  { href: "/jobs?minSalary=15000000", label: "Gaji 15 jt ke atas" },
];

const candidateSteps = [
  { title: "Buat profil", text: "Isi headline, skill, dan link CV sekali saja. Dipakai otomatis setiap kali melamar." },
  { title: "Cari dan simpan", text: "Saring lowongan berdasarkan kota, sistem kerja, level, dan gaji." },
  { title: "Lamar", text: "Kirim lamaran langsung ke perusahaan, lengkap dengan surat lamaran singkat." },
  { title: "Pantau status", text: "Lihat lamaranmu bergerak dari ditinjau, interview, sampai penawaran." },
];

const employerSteps = [
  { title: "Buat profil perusahaan", text: "Logo, cerita perusahaan, dan benefit tampil di halaman publik." },
  { title: "Pasang lowongan", text: "Simpan sebagai draf atau langsung tayangkan. Gaji bisa disembunyikan." },
  { title: "Tinjau pelamar", text: "Semua lamaran masuk ke satu daftar, lengkap dengan CV dan skill kandidat." },
  { title: "Rekrut", text: "Pindahkan kandidat antar tahap dan simpan catatan internal tim." },
];

const faqs = [
  {
    q: "Apakah KerjaHub gratis untuk pencari kerja?",
    a: "Ya. Membuat akun, menyimpan lowongan, dan melamar tidak dipungut biaya apa pun.",
  },
  {
    q: "Bagaimana cara mengetahui status lamaran saya?",
    a: "Buka Dashboard lalu Lamaran saya. Setiap lamaran menampilkan tahapannya: terkirim, ditinjau, interview, penawaran, sampai diterima.",
  },
  {
    q: "Apakah saya bisa menarik lamaran?",
    a: "Bisa, selama lamaran masih di tahap terkirim atau ditinjau. Setelah itu, hubungi perusahaan secara langsung.",
  },
  {
    q: "Saya perekrut. Berapa lowongan yang bisa saya pasang?",
    a: "Tidak ada batas. Kamu bisa menyimpan lowongan sebagai draf, menayangkannya, lalu menutupnya kapan saja.",
  },
];

function RouteSteps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="mt-8 space-y-0">
      {steps.map((step, index) => (
        <li key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
          {index < steps.length - 1 && (
            <span aria-hidden className="absolute top-6 bottom-0 left-[11px] w-[3px] bg-slate-200" />
          )}
          <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-signal-400 text-[11px] font-extrabold text-ink">
            {index + 1}
          </span>
          <div className="-mt-0.5">
            <h3 className="font-bold text-ink">{step.title}</h3>
            <p className="mt-1 text-[15px] text-slate-600">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default async function HomePage() {
  const [jobs, stats, categories, companies, logos] = await Promise.all([
    getLatestJobs(8),
    getPlatformStats(),
    getCategoryCounts(),
    getFeaturedCompanies(6),
    getHiringLogos(12),
  ]);
  const visibleCategories = categories.filter((item) => item.category !== "OTHER" || item.count > 0);

  return (
    <>
      {/* Hero */}
      <section className="bg-ink text-white">
        <Container className="grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          <div>
            <p className="text-[15px] font-semibold text-signal-300">
              {numberFormat.format(stats.jobs)} lowongan aktif dari {numberFormat.format(stats.companies)} perusahaan
            </p>
            <h1 className="mt-4 text-[40px] leading-[1.05] font-extrabold tracking-[-0.03em] sm:text-6xl">
              Satu papan untuk semua lowongan kerjamu.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
              Cari berdasarkan posisi, kota, atau gaji. Lamar langsung ke perusahaannya, lalu pantau statusnya sampai
              kamu diterima.
            </p>

            <form
              action="/jobs"
              method="get"
              role="search"
              className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row"
            >
              <label className="flex flex-1 items-center gap-2 rounded-xl px-3 text-ink focus-within:bg-mist">
                <SearchIcon size={20} className="shrink-0 text-slate-400" />
                <span className="sr-only">Kata kunci</span>
                <input
                  name="q"
                  placeholder="Posisi atau skill"
                  className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-slate-400"
                />
              </label>
              <label className="flex items-center gap-2 rounded-xl px-3 text-ink focus-within:bg-mist sm:w-48 sm:border-l sm:border-slate-200">
                <MapPinIcon size={20} className="shrink-0 text-slate-400" />
                <span className="sr-only">Lokasi</span>
                <input
                  name="location"
                  placeholder="Kota"
                  className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-slate-400"
                />
              </label>
              <button type="submit" className={buttonClasses({ size: "lg", className: "sm:px-7" })}>
                Cari lowongan
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-ink-muted">Cepat:</span>
              {quickSearches.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full border border-white/20 px-3 py-1 font-medium text-white/90 hover:border-white/50 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden lg:block">
            <Noticeboard jobs={jobs.slice(0, 4)} newThisWeek={stats.newThisWeek} />
          </div>
        </Container>
      </section>

      {/* Hiring now */}
      {logos.length > 0 && (
        <section className="border-b border-slate-200 bg-white">
          <Container className="flex flex-col gap-5 py-8 lg:flex-row lg:items-center lg:gap-10">
            <p className="shrink-0 text-sm font-semibold text-slate-500">Sedang merekrut di KerjaHub</p>
            <ul className="flex flex-wrap items-center gap-3">
              {logos.map((company) => (
                <li key={company.slug}>
                  <Link
                    href={`/companies/${company.slug}`}
                    title={company.name}
                    className="block rounded-xl transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                  >
                    <CompanyAvatar name={company.name} logoUrl={company.logoUrl} size="sm" />
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Categories */}
      <Container className="py-16">
        <h2 className="text-[28px] font-extrabold tracking-tight text-ink">Jelajahi berdasarkan bidang</h2>
        <p className="mt-1 text-[15px] text-slate-500">Mulai dari bidang yang paling dekat dengan keahlianmu.</p>
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map(({ category, count }) => (
            <li key={category}>
              <Link
                href={`/jobs?category=${category}`}
                className="group flex h-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-mist text-ink transition-colors group-hover:bg-signal-400">
                  <CategoryIcon category={category} size={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">{JOB_CATEGORY_LABELS[category]}</span>
                  <span className="block truncate text-[13px] text-slate-500">
                    {JOB_CATEGORY_DESCRIPTIONS[category]}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-mist px-2.5 py-1 text-[13px] font-bold text-ink">
                  {count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {/* Latest jobs */}
      <section className="bg-mist">
        <Container className="py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[28px] font-extrabold tracking-tight text-ink">Lowongan terbaru</h2>
              <p className="mt-1 text-[15px] text-slate-500">Baru ditayangkan oleh perusahaan dalam beberapa hari terakhir.</p>
            </div>
            <Link href="/jobs" className={buttonClasses({ variant: "outline" })}>
              Lihat semua lowongan
              <ArrowRightIcon size={16} />
            </Link>
          </div>

          {jobs.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {jobs.slice(0, 6).map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                illustration="board"
                title="Papan lowongan masih kosong"
                description="Jalankan npm run db:seed untuk mengisi data contoh, atau daftar sebagai perusahaan untuk memasang lowongan pertama."
              />
            </div>
          )}
        </Container>
      </section>

      {/* For both sides */}
      <Container className="grid grid-cols-1 gap-12 py-20 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-[28px] font-extrabold tracking-tight text-ink">Untuk pencari kerja</h2>
          <p className="mt-2 text-[15px] text-slate-600">Dari cari lowongan sampai tanda tangan kontrak.</p>
          <RouteSteps steps={candidateSteps} />
          <Link href="/register" className={buttonClasses({ className: "mt-8" })}>
            Buat akun pencari kerja
          </Link>
        </div>
        <div className="lg:border-l lg:border-slate-200 lg:pl-20">
          <h2 className="text-[28px] font-extrabold tracking-tight text-ink">Untuk perusahaan</h2>
          <p className="mt-2 text-[15px] text-slate-600">Rekrut tanpa spreadsheet dan email yang tercecer.</p>
          <RouteSteps steps={employerSteps} />
          <Link href="/register?role=employer" className={buttonClasses({ variant: "secondary", className: "mt-8" })}>
            Daftar sebagai perusahaan
          </Link>
        </div>
      </Container>

      {/* Featured companies */}
      {companies.length > 0 && (
        <section className="border-y border-slate-200 bg-white">
          <Container className="py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[28px] font-extrabold tracking-tight text-ink">Perusahaan yang aktif merekrut</h2>
                <p className="mt-1 text-[15px] text-slate-500">Kenali budaya kerjanya sebelum melamar.</p>
              </div>
              <Link href="/companies" className="text-sm font-bold text-brand-700 hover:underline">
                Semua perusahaan
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {companies.map((company) => (
                <CompanyCard key={company.slug} company={company} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* FAQ */}
      <Container className="grid grid-cols-1 gap-10 py-20 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="text-[28px] font-extrabold tracking-tight text-ink">Pertanyaan yang sering muncul</h2>
          <p className="mt-2 text-[15px] text-slate-600">
            Belum terjawab? Coba langsung dengan akun demo di halaman masuk.
          </p>
        </div>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((faq) => (
            <details key={faq.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-ink [&::-webkit-details-marker]:hidden">
                {faq.q}
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mist text-lg leading-none transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </Container>

      {/* Employer CTA */}
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-signal-400 px-8 py-10 text-ink sm:px-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-[28px] font-extrabold tracking-tight">Punya posisi yang perlu segera diisi?</h2>
            <p className="mt-2 max-w-xl text-[15px] text-ink/80">
              Pasang lowongan gratis dan terima lamaran pertama hari ini.{" "}
              {numberFormat.format(stats.candidates)} pencari kerja sudah terdaftar.
            </p>
          </div>
          <Link href="/register?role=employer" className={buttonClasses({ variant: "secondary", size: "lg" })}>
            Pasang lowongan gratis
          </Link>
        </div>
      </Container>
    </>
  );
}
