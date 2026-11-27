import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/card";
import { EmptyIllustration } from "@/components/illustrations";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <EmptyIllustration variant="search" className="h-32 w-auto" />
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-ink">Halaman ini tidak ada di papan</h1>
      <p className="mt-2 max-w-md text-[15px] text-slate-500">
        Mungkin lowongannya sudah dihapus, atau link yang kamu buka salah ketik.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className={buttonClasses({ variant: "outline" })}>
          Ke beranda
        </Link>
        <Link href="/jobs" className={buttonClasses()}>
          Cari lowongan
        </Link>
      </div>
    </Container>
  );
}
