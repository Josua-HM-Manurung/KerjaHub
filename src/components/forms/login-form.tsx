"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/server/actions/auth";
import { initialActionState } from "@/types/action-state";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(login, initialActionState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <FormMessage ok={state.ok} message={state.message} />

      <Field label="Email" htmlFor="email" error={errors.email} required>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          defaultValue={state.values?.email}
          invalid={!!errors.email}
          required
        />
      </Field>

      <Field label="Password" htmlFor="password" error={errors.password} required>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          invalid={!!errors.password}
          required
        />
      </Field>

      <SubmitButton className="w-full" size="lg" pendingText="Memproses…">
        Masuk
      </SubmitButton>

      <p className="text-center text-sm text-slate-500">
        Belum punya akun?{" "}
        <Link href="/register" className="font-bold text-brand-700 hover:underline">
          Daftar gratis
        </Link>
      </p>
    </form>
  );
}
