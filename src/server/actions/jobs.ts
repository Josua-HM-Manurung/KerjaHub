"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireEmployerWithCompany } from "@/lib/auth/dal";
import { JOB_STATUSES, type JobStatusValue } from "@/lib/constants";
import { jobSchema } from "@/lib/validations/job";
import { fieldErrorsOf } from "@/lib/validations/shared";
import { formString, formValues } from "@/lib/utils";
import type { ActionState } from "@/types/action-state";

function revalidateJobPages(jobId?: string, companySlug?: string) {
  revalidatePath("/");
  revalidatePath("/jobs");
  revalidatePath("/dashboard", "layout");
  if (jobId) revalidatePath(`/jobs/${jobId}`);
  if (companySlug) revalidatePath(`/companies/${companySlug}`);
}

/** Creates a new job, or updates one owned by the employer's company when `jobId` is present. */
export async function saveJob(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireEmployerWithCompany();
  const jobId = formString(formData, "jobId") || undefined;
  const values = formValues(formData);

  const parsed = jobSchema.safeParse({
    title: formString(formData, "title"),
    category: formString(formData, "category"),
    description: formString(formData, "description"),
    requirements: formString(formData, "requirements"),
    benefits: formString(formData, "benefits"),
    location: formString(formData, "location"),
    workMode: formString(formData, "workMode"),
    employmentType: formString(formData, "employmentType"),
    experienceLevel: formString(formData, "experienceLevel"),
    salaryMin: formString(formData, "salaryMin"),
    salaryMax: formString(formData, "salaryMax"),
    showSalary: formData.get("showSalary"),
    skills: formString(formData, "skills"),
    intent: formString(formData, "intent") || undefined,
  });
  if (!parsed.success) {
    return {
      message: "Periksa kembali isian yang ditandai.",
      fieldErrors: fieldErrorsOf(parsed.error),
      values,
    };
  }

  const { intent, ...input } = parsed.data;
  const data = {
    ...input,
    benefits: input.benefits ?? null,
    salaryMin: input.salaryMin ?? null,
    salaryMax: input.salaryMax ?? null,
  };

  let savedId: string;
  if (jobId) {
    const existing = await db.job.findFirst({
      where: { id: jobId, companyId: user.company.id },
      select: { id: true, status: true, publishedAt: true },
    });
    if (!existing) return { message: "Lowongan tidak ditemukan.", values };

    // "Save" keeps a published/closed job in its current status; only drafts can be published from here.
    const status: JobStatusValue = intent === "PUBLISHED" ? "PUBLISHED" : existing.status;
    await db.job.update({
      where: { id: existing.id },
      data: {
        ...data,
        status,
        publishedAt: status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
      },
    });
    savedId = existing.id;
  } else {
    const job = await db.job.create({
      data: {
        ...data,
        companyId: user.company.id,
        status: intent,
        publishedAt: intent === "PUBLISHED" ? new Date() : null,
      },
      select: { id: true },
    });
    savedId = job.id;
  }

  revalidateJobPages(savedId, user.company.slug);
  redirect(`/dashboard/jobs?saved=${savedId}`);
}

/** Publish / close / move back to draft. */
export async function setJobStatus(formData: FormData): Promise<void> {
  const user = await requireEmployerWithCompany();
  const jobId = formString(formData, "jobId");
  const status = formString(formData, "status");
  if (!(JOB_STATUSES as readonly string[]).includes(status)) return;
  const nextStatus = status as JobStatusValue;

  const job = await db.job.findFirst({
    where: { id: jobId, companyId: user.company.id },
    select: { id: true, publishedAt: true },
  });
  if (!job) return;

  await db.job.update({
    where: { id: job.id },
    data: {
      status: nextStatus,
      publishedAt: nextStatus === "PUBLISHED" ? (job.publishedAt ?? new Date()) : job.publishedAt,
    },
  });

  revalidateJobPages(job.id, user.company.slug);
}

export async function deleteJob(formData: FormData): Promise<void> {
  const user = await requireEmployerWithCompany();
  const jobId = formString(formData, "jobId");

  await db.job.deleteMany({ where: { id: jobId, companyId: user.company.id } });

  revalidateJobPages(undefined, user.company.slug);
  redirect("/dashboard/jobs");
}
