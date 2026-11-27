import Link from "next/link";
import { Container } from "@/components/ui/card";
import { Logo } from "@/components/logo";

const YEAR = new Date().getFullYear();

const columns = [
  {
    title: "Pencari kerja",
    links: [
      { href: "/jobs", label: "Cari lowongan" },
      { href: "/jobs?mode=REMOTE", label: "Lowongan remote" },
      { href: "/jobs?level=ENTRY", label: "Untuk fresh graduate" },
      { href: "/register", label: "Buat akun" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { href: "/register?role=employer", label: "Pasang lowongan" },
      { href: "/companies", label: "Daftar perusahaan" },
      { href: "/login", label: "Masuk ke dashboard" },
    ],
  },
  {
    title: "Developer",
    links: [
      { href: "/api/jobs", label: "API lowongan (JSON)", external: true },
      { href: "/api/health", label: "Status layanan", external: true },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-slate-300">
      <Container className="grid grid-cols-1 gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo inverse />
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            Papan lowongan kerja untuk talenta Indonesia. Cari, simpan, dan lamar pekerjaan di satu tempat.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-bold text-white">{column.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  {"external" in link ? (
                    <a href={link.href} className="text-ink-muted hover:text-white">
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="text-ink-muted hover:text-white">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <div className="border-t border-ink-line">
        <Container className="flex flex-col gap-2 py-6 text-[13px] text-ink-muted sm:flex-row sm:justify-between">
          <p>© {YEAR} KerjaHub. Proyek portofolio; semua perusahaan dan lowongan adalah data contoh fiktif.</p>
          <p>Dibuat dengan Next.js, TypeScript, dan PostgreSQL.</p>
        </Container>
      </div>
    </footer>
  );
}
