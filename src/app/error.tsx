"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/card";
import { EmptyIllustration } from "@/components/illustrations";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Hook up an error tracker (Sentry, etc.) here.
    console.error(error);
  }, [error]);

  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <EmptyIllustration variant="board" className="h-32 w-auto" />
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-ink">Halaman gagal dimuat</h1>
      <p className="mt-2 max-w-md text-[15px] text-slate-500">
        Coba muat ulang. Jika terus terjadi, pastikan database berjalan dan variabel di file .env sudah benar.
      </p>
      {error.digest && <p className="mt-2 text-xs text-slate-400">Kode error: {error.digest}</p>}
      <Button className="mt-8" onClick={reset}>
        Muat ulang
      </Button>
    </Container>
  );
}
