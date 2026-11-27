import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/dal";
import { logout } from "@/server/actions/auth";
import { buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/card";
import { PersonAvatar } from "@/components/company-avatar";
import { DashboardIcon, LogOutIcon, MenuIcon, PlusIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { NavLinks, type NavItem } from "@/components/nav-links";

const PUBLIC_NAV: NavItem[] = [
  { href: "/jobs", label: "Cari lowongan" },
  { href: "/companies", label: "Perusahaan" },
];

export async function Navbar() {
  const user = await getCurrentUser();
  const isEmployer = user?.role === "EMPLOYER";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <Container className="flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="Navigasi utama" className="hidden md:block">
            <NavLinks items={PUBLIC_NAV} />
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              {isEmployer && (
                <Link href="/dashboard/jobs/new" className={buttonClasses({ size: "sm" })}>
                  <PlusIcon size={16} />
                  Pasang lowongan
                </Link>
              )}
              <Link href="/dashboard" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                <DashboardIcon size={16} />
                Dashboard
              </Link>
              <div className="ml-1 flex items-center gap-2 border-l border-slate-200 pl-3">
                <PersonAvatar name={user.name} size="xs" />
                <span className="max-w-32 truncate text-sm font-semibold text-ink">{user.name.split(" ")[0]}</span>
                <form action={logout}>
                  <button
                    type="submit"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-ink"
                    aria-label="Keluar"
                    title="Keluar"
                  >
                    <LogOutIcon size={18} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <>
              <Link href="/register?role=employer" className="px-3 text-sm font-semibold text-slate-500 hover:text-ink">
                Untuk perusahaan
              </Link>
              <Link href="/login" className={buttonClasses({ variant: "outline", size: "sm" })}>
                Masuk
              </Link>
              <Link href="/register" className={buttonClasses({ size: "sm" })}>
                Daftar gratis
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu: a native disclosure, works without JavaScript. */}
        <details className="group relative md:hidden">
          <summary
            className="flex cursor-pointer list-none items-center rounded-lg p-2 text-ink hover:bg-slate-100 [&::-webkit-details-marker]:hidden"
            aria-label="Buka menu"
          >
            <MenuIcon size={22} />
          </summary>
          <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
            {PUBLIC_NAV.map((item) => (
              <Link key={item.href} href={item.href} className="block rounded-lg px-3 py-2.5 font-semibold text-ink hover:bg-mist">
                {item.label}
              </Link>
            ))}
            <div className="my-2 border-t border-slate-100" />
            {user ? (
              <>
                {isEmployer && (
                  <Link href="/dashboard/jobs/new" className="block rounded-lg px-3 py-2.5 font-semibold text-ink hover:bg-mist">
                    Pasang lowongan
                  </Link>
                )}
                <Link href="/dashboard" className="block rounded-lg px-3 py-2.5 font-semibold text-ink hover:bg-mist">
                  Dashboard
                </Link>
                <form action={logout}>
                  <button type="submit" className="w-full rounded-lg px-3 py-2.5 text-left font-semibold text-slate-500 hover:bg-mist">
                    Keluar
                  </button>
                </form>
              </>
            ) : (
              <div className="grid gap-2 p-1">
                <Link href="/login" className={buttonClasses({ variant: "outline" })}>
                  Masuk
                </Link>
                <Link href="/register" className={buttonClasses()}>
                  Daftar gratis
                </Link>
              </div>
            )}
          </div>
        </details>
      </Container>
    </header>
  );
}
