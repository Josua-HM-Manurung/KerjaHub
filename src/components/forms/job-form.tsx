"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";
import { saveJob } from "@/server/actions/jobs";
import { initialActionState } from "@/types/action-state";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  JOB_CATEGORY_LABELS,
  WORK_MODE_LABELS,
  type JobStatusValue,
} from "@/lib/constants";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { buttonClasses } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";

export type JobFormValues = {
  id: string;
  title: string;
  category: string;
  description: string;
  requirements: string;
  benefits: string | null;
  location: string;
  workMode: string;
  employmentType: string;
  experienceLevel: string;
  salaryMin: number | null;
  salaryMax: number | null;
  showSalary: boolean;
  skills: string[];
  status: JobStatusValue;
};

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-6 border-b border-slate-100 pb-8 last:border-0 last:pb-0 xl:grid-cols-[200px_1fr]">
      <div>
        <h2 className="font-bold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function JobForm({ job }: { job?: JobFormValues }) {
  const [state, formAction] = useActionState(saveJob, initialActionState);
  const errors = state.fieldErrors ?? {};
  const v = state.values;

  const text = (key: keyof JobFormValues, fallback?: string | null) => v?.[key] ?? fallback ?? "";
  const showSalaryDefault = v ? v.showSalary === "on" : (job?.showSalary ?? true);
  const isDraft = !job || job.status === "DRAFT";

  return (
    <form action={formAction} className="space-y-8" noValidate>
      {job && <input type="hidden" name="jobId" value={job.id} />}
      <FormMessage ok={state.ok} message={state.message} />

      <Section title="Info dasar" description="Judul dan detail utama yang tampil di daftar lowongan.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_220px]">
          <Field label="Judul posisi" htmlFor="title" error={errors.title} required>
            <Input
              id="title"
              name="title"
              placeholder="Senior Frontend Engineer"
              defaultValue={text("title", job?.title)}
              invalid={!!errors.title}
            />
          </Field>
          <Field label="Kategori" htmlFor="category" error={errors.category} required>
            <Select id="category" name="category" defaultValue={text("category", job?.category)} invalid={!!errors.category}>
              <option value="">Pilih…</option>
              {Object.entries(JOB_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Field label="Sistem kerja" htmlFor="workMode" error={errors.workMode} required>
            <Select id="workMode" name="workMode" defaultValue={text("workMode", job?.workMode)} invalid={!!errors.workMode}>
              <option value="">Pilih…</option>
              {Object.entries(WORK_MODE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Tipe" htmlFor="employmentType" error={errors.employmentType} required>
            <Select
              id="employmentType"
              name="employmentType"
              defaultValue={text("employmentType", job?.employmentType)}
              invalid={!!errors.employmentType}
            >
              <option value="">Pilih…</option>
              {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Level" htmlFor="experienceLevel" error={errors.experienceLevel} required>
            <Select
              id="experienceLevel"
              name="experienceLevel"
              defaultValue={text("experienceLevel", job?.experienceLevel)}
              invalid={!!errors.experienceLevel}
            >
              <option value="">Pilih…</option>
              {Object.entries(EXPERIENCE_LEVEL_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Lokasi" htmlFor="location" error={errors.location} hint="Kota penempatan, atau “Indonesia” untuk full remote." required>
          <Input
            id="location"
            name="location"
            placeholder="Jakarta Selatan"
            defaultValue={text("location", job?.location)}
            invalid={!!errors.location}
          />
        </Field>
      </Section>

      <Section title="Kompensasi" description="Lowongan dengan rentang gaji jelas mendapat lebih banyak pelamar.">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Gaji minimum (Rp / bulan)" htmlFor="salaryMin" error={errors.salaryMin}>
            <Input
              id="salaryMin"
              name="salaryMin"
              type="number"
              inputMode="numeric"
              min={0}
              step={500000}
              placeholder="8000000"
              defaultValue={text("salaryMin", job?.salaryMin?.toString())}
              invalid={!!errors.salaryMin}
            />
          </Field>
          <Field label="Gaji maksimum (Rp / bulan)" htmlFor="salaryMax" error={errors.salaryMax}>
            <Input
              id="salaryMax"
              name="salaryMax"
              type="number"
              inputMode="numeric"
              min={0}
              step={500000}
              placeholder="12000000"
              defaultValue={text("salaryMax", job?.salaryMax?.toString())}
              invalid={!!errors.salaryMax}
            />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            name="showSalary"
            defaultChecked={showSalaryDefault}
            className="size-4 rounded border-slate-300 accent-ink"
          />
          Tampilkan gaji ke kandidat
        </label>
      </Section>

      <Section title="Detail pekerjaan" description="Gunakan baris baru atau tanda “-” untuk membuat poin.">
        <Field label="Deskripsi pekerjaan" htmlFor="description" error={errors.description} required>
          <Textarea
            id="description"
            name="description"
            rows={8}
            placeholder="Tentang peran ini, tanggung jawab sehari-hari, tim yang akan diikuti…"
            defaultValue={text("description", job?.description)}
            invalid={!!errors.description}
          />
        </Field>
        <Field label="Kualifikasi" htmlFor="requirements" error={errors.requirements} required>
          <Textarea
            id="requirements"
            name="requirements"
            rows={6}
            placeholder={"- Minimal 2 tahun pengalaman…\n- Menguasai…"}
            defaultValue={text("requirements", job?.requirements)}
            invalid={!!errors.requirements}
          />
        </Field>
        <Field label="Benefit" htmlFor="benefits" error={errors.benefits}>
          <Textarea
            id="benefits"
            name="benefits"
            rows={4}
            placeholder={"- BPJS Kesehatan & Ketenagakerjaan\n- Asuransi swasta…"}
            defaultValue={text("benefits", job?.benefits)}
            invalid={!!errors.benefits}
          />
        </Field>
        <Field label="Skill" htmlFor="skills" error={errors.skills} hint="Pisahkan dengan koma. Dipakai untuk pencarian & rekomendasi.">
          <Input
            id="skills"
            name="skills"
            placeholder="React, TypeScript, Next.js"
            defaultValue={text("skills", job?.skills.join(", "))}
            invalid={!!errors.skills}
          />
        </Field>
      </Section>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
        <Link href="/dashboard/jobs" className={buttonClasses({ variant: "ghost" })}>
          Batal
        </Link>
        {isDraft ? (
          <>
            <SubmitButton variant="outline" name="intent" value="DRAFT" pendingText="Menyimpan…">
              Simpan sebagai draf
            </SubmitButton>
            <SubmitButton name="intent" value="PUBLISHED" pendingText="Menyimpan…">
              Tayangkan lowongan
            </SubmitButton>
          </>
        ) : (
          <SubmitButton pendingText="Menyimpan…">Simpan perubahan</SubmitButton>
        )}
      </div>
    </form>
  );
}
