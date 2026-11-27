"use client";

import { useActionState } from "react";
import { updateProfile } from "@/server/actions/profile";
import { initialActionState } from "@/types/action-state";
import { Field, FormMessage, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

type Profile = {
  name: string;
  email: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  phone: string | null;
  skills: string[];
  resumeUrl: string | null;
};

export function ProfileForm({ profile, isCandidate }: { profile: Profile; isCandidate: boolean }) {
  const [state, formAction] = useActionState(updateProfile, initialActionState);
  const errors = state.fieldErrors ?? {};
  const value = (key: keyof Profile, fallback: string | null | undefined) => state.values?.[key] ?? fallback ?? "";

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage ok={state.ok} message={state.message} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Nama lengkap" htmlFor="name" error={errors.name} required>
          <Input id="name" name="name" defaultValue={value("name", profile.name)} invalid={!!errors.name} />
        </Field>
        <Field label="Email" htmlFor="email" hint="Email tidak dapat diubah.">
          <Input id="email" defaultValue={profile.email} disabled />
        </Field>
      </div>

      {isCandidate && (
        <>
          <Field
            label="Headline"
            htmlFor="headline"
            error={errors.headline}
            hint="Contoh: Frontend Developer · React & TypeScript"
          >
            <Input
              id="headline"
              name="headline"
              defaultValue={value("headline", profile.headline)}
              invalid={!!errors.headline}
            />
          </Field>

          <Field label="Tentang saya" htmlFor="bio" error={errors.bio}>
            <Textarea id="bio" name="bio" rows={5} defaultValue={value("bio", profile.bio)} invalid={!!errors.bio} />
          </Field>
        </>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {isCandidate && (
          <Field label="Lokasi" htmlFor="location" error={errors.location}>
            <Input
              id="location"
              name="location"
              placeholder="Jakarta Selatan"
              defaultValue={value("location", profile.location)}
              invalid={!!errors.location}
            />
          </Field>
        )}
        <Field label="No. telepon / WhatsApp" htmlFor="phone" error={errors.phone}>
          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+62 812 3456 7890"
            defaultValue={value("phone", profile.phone)}
            invalid={!!errors.phone}
          />
        </Field>
      </div>

      {isCandidate && (
        <>
          <Field label="Skill" htmlFor="skills" error={errors.skills} hint="Pisahkan dengan koma. Maksimal 15 skill.">
            <Input
              id="skills"
              name="skills"
              placeholder="React, TypeScript, PostgreSQL"
              defaultValue={value("skills", profile.skills.join(", "))}
              invalid={!!errors.skills}
            />
          </Field>

          <Field
            label="Link CV / Resume"
            htmlFor="resumeUrl"
            error={errors.resumeUrl}
            hint="Dipakai otomatis saat kamu melamar."
          >
            <Input
              id="resumeUrl"
              name="resumeUrl"
              type="url"
              placeholder="https://drive.google.com/…"
              defaultValue={value("resumeUrl", profile.resumeUrl)}
              invalid={!!errors.resumeUrl}
            />
          </Field>
        </>
      )}

      <div className="flex justify-end">
        <SubmitButton pendingText="Menyimpan…">Simpan profil</SubmitButton>
      </div>
    </form>
  );
}
