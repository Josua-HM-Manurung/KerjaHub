"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/server/actions/auth";
import { initialActionState } from "@/types/action-state";
import { ROLE_LABELS, type RoleValue } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Field, FieldError, FormMessage, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { BuildingIcon, UserIcon } from "@/components/icons";

const roleIcons = { CANDIDATE: UserIcon, EMPLOYER: BuildingIcon } as const;

const roleDescriptions: Record<RoleValue, string> = {
  CANDIDATE: "Cari lowongan, simpan, dan lamar pekerjaan.",
  EMPLOYER: "Pasang lowongan dan kelola pelamar.",
};

export function RegisterForm({ defaultRole = "CANDIDATE" }: { defaultRole?: RoleValue }) {
  const [state, formAction] = useActionState(register, initialActionState);
  const errors = state.fieldErrors ?? {};
  const selectedRole = (state.values?.role as RoleValue | undefined) ?? defaultRole;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage ok={state.ok} message={state.message} />

      <fieldset>
        <legend className="mb-2 block text-sm font-semibold text-ink">Saya mendaftar sebagai</legend>
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(ROLE_LABELS) as RoleValue[]).map((role) => {
            const Icon = roleIcons[role];
            return (
              <label
                key={role}
                className={cn(
                  "group relative cursor-pointer rounded-2xl border-2 border-slate-200 p-4 transition-colors hover:border-slate-400",
                  "has-[:checked]:border-ink has-[:checked]:bg-mist",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600",
                )}
              >
                <input
                  type="radio"
                  name="role"
                  value={role}
                  defaultChecked={selectedRole === role}
                  className="sr-only"
                />
                <span className="flex size-9 items-center justify-center rounded-xl bg-mist text-ink group-has-[:checked]:bg-signal-400">
                  <Icon size={18} />
                </span>
                <span className="mt-3 block text-[15px] font-bold text-ink">{ROLE_LABELS[role]}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-slate-500">{roleDescriptions[role]}</span>
              </label>
            );
          })}
        </div>
        <FieldError messages={errors.role} />
      </fieldset>

      <Field label="Nama lengkap" htmlFor="name" error={errors.name} required>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          placeholder="Budi Santoso"
          defaultValue={state.values?.name}
          invalid={!!errors.name}
          required
        />
      </Field>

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

      <Field
        label="Password"
        htmlFor="password"
        error={errors.password}
        hint="Minimal 8 karakter, kombinasi huruf dan angka."
        required
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          invalid={!!errors.password}
          required
        />
      </Field>

      <SubmitButton className="w-full" size="lg" pendingText="Membuat akun…">
        Buat akun
      </SubmitButton>

      <p className="text-center text-sm text-slate-500">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-bold text-brand-700 hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
