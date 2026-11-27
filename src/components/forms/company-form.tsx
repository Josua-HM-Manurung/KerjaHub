"use client";

import { useActionState } from "react";
import { saveCompany } from "@/server/actions/company";
import { initialActionState } from "@/types/action-state";
import { COMPANY_SIZES } from "@/lib/constants";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

type Company = {
  name: string;
  tagline: string | null;
  description: string;
  website: string | null;
  location: string;
  industry: string;
  size: string | null;
  logoUrl: string | null;
  brandColor: string | null;
  founded: number | null;
  perks: string[];
};

export function CompanyForm({ company }: { company?: Company | null }) {
  const [state, formAction] = useActionState(saveCompany, initialActionState);
  const errors = state.fieldErrors ?? {};
  const value = (key: Exclude<keyof Company, "perks" | "founded">) => state.values?.[key] ?? company?.[key] ?? "";
  const founded = state.values?.founded ?? (company?.founded ? String(company.founded) : "");
  const perks = state.values?.perks ?? company?.perks.join("\n") ?? "";

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <FormMessage ok={state.ok} message={state.message} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Nama perusahaan" htmlFor="name" error={errors.name} required>
          <Input id="name" name="name" placeholder="PT Contoh Teknologi" defaultValue={value("name")} invalid={!!errors.name} />
        </Field>
        <Field label="Industri" htmlFor="industry" error={errors.industry} required>
          <Input
            id="industry"
            name="industry"
            placeholder="Fintech, Logistik, SaaS…"
            defaultValue={value("industry")}
            invalid={!!errors.industry}
          />
        </Field>
      </div>

      <Field label="Tagline" htmlFor="tagline" error={errors.tagline} hint="Satu kalimat tentang apa yang perusahaanmu kerjakan.">
        <Input id="tagline" name="tagline" defaultValue={value("tagline")} invalid={!!errors.tagline} />
      </Field>

      <Field label="Tentang perusahaan" htmlFor="description" error={errors.description} required>
        <Textarea
          id="description"
          name="description"
          rows={6}
          placeholder="Misi, produk, dan cara timmu bekerja…"
          defaultValue={value("description")}
          invalid={!!errors.description}
        />
      </Field>

      <Field
        label="Benefit dan budaya"
        htmlFor="perks"
        error={errors.perks}
        hint="Satu benefit per baris, maksimal 12. Tampil di halaman perusahaan dan setiap lowongan."
      >
        <Textarea
          id="perks"
          name="perks"
          rows={5}
          placeholder={"Hybrid: 2 hari di kantor\nAsuransi kesehatan keluarga\nBudget belajar tahunan"}
          defaultValue={perks}
          invalid={!!errors.perks}
        />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Field label="Kantor pusat" htmlFor="location" error={errors.location} required>
          <Input id="location" name="location" placeholder="Jakarta" defaultValue={value("location")} invalid={!!errors.location} />
        </Field>
        <Field label="Jumlah karyawan" htmlFor="size" error={errors.size}>
          <Select id="size" name="size" defaultValue={value("size")} invalid={!!errors.size}>
            <option value="">Pilih…</option>
            {COMPANY_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} orang
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tahun berdiri" htmlFor="founded" error={errors.founded}>
          <Input id="founded" name="founded" type="number" inputMode="numeric" placeholder="2019" defaultValue={founded} invalid={!!errors.founded} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Website" htmlFor="website" error={errors.website}>
          <Input id="website" name="website" type="url" placeholder="https://contoh.co.id" defaultValue={value("website")} invalid={!!errors.website} />
        </Field>
        <Field label="URL logo" htmlFor="logoUrl" error={errors.logoUrl} hint="Gambar persegi, URL http(s) atau path seperti /logos/nama.svg.">
          <Input id="logoUrl" name="logoUrl" placeholder="https://…/logo.png" defaultValue={value("logoUrl")} invalid={!!errors.logoUrl} />
        </Field>
      </div>

      <Field label="Warna brand" htmlFor="brandColor" error={errors.brandColor} hint="Dipakai untuk banner di halaman perusahaan. Format hex, mis. #2D4FD7.">
        <Input
          id="brandColor"
          name="brandColor"
          placeholder="#2D4FD7"
          maxLength={7}
          defaultValue={value("brandColor")}
          invalid={!!errors.brandColor}
          className="max-w-40 uppercase"
        />
      </Field>

      <div className="flex justify-end border-t border-slate-100 pt-6">
        <SubmitButton pendingText="Menyimpan…">{company ? "Simpan perubahan" : "Buat profil perusahaan"}</SubmitButton>
      </div>
    </form>
  );
}
