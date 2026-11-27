"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser, requireRole } from "@/lib/auth/dal";
import { WITHDRAWABLE_STATUSES } from "@/lib/constants";
import { applicationStatusSchema, applySchema } from "@/lib/validations/application";
import { fieldErrorsOf } from "@/lib/validations/shared";
import { formString, formValues, isUniqueConstraintError } from "@/lib/utils";
import type { ActionState } from "@/types/action-state";

/** Candidate applies to a published job. */
export async function applyToJob(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const jobId = formString(formData, "jobId");
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/jobs/${jobId}`)}`);
  if (user.role !== "CANDIDATE") {
    return { message: "Hanya akun pencari kerja yang dapat melamar." };
  }

  const values = formValues(formData);
  const parsed = applySchema.safeParse({
    jobId,
    resumeUrl: formString(formData, "resumeUrl"),
    coverLetter: formString(formData, "coverLetter"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const job = await db.job.findUnique({ where: { id: parsed.data.jobId }, select: { status: true } });
  if (!job || job.status !== "PUBLISHED") {
    return { message: "Lowongan ini sudah tidak menerima lamaran." };
  }

  try {
    await db.application.create({
      data: {
        jobId: parsed.data.jobId,
        candidateId: user.id,
        resumeUrl: parsed.data.resumeUrl,
        coverLetter: parsed.data.coverLetter,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { message: "Kamu sudah melamar lowongan ini." };
    }
    throw error;
  }

  // Remember the CV link on the profile for next time, if none is saved yet.
  await db.user.updateMany({
    where: { id: user.id, resumeUrl: null },
    data: { resumeUrl: parsed.data.resumeUrl },
  });

  revalidatePath(`/jobs/${parsed.data.jobId}`);
  revalidatePath("/dashboard/applications");
  return { ok: true, message: "Lamaran berhasil dikirim! Pantau statusnya di dashboard." };
}

/** Candidate withdraws an application that has not progressed yet. */
export async function withdrawApplication(formData: FormData): Promise<void> {
  const user = await requireRole("CANDIDATE");
  const applicationId = formString(formData, "applicationId");

  await db.application.deleteMany({
    where: {
      id: applicationId,
      candidateId: user.id,
      status: { in: [...WITHDRAWABLE_STATUSES] },
    },
  });

  revalidatePath("/dashboard/applications");
  revalidatePath("/dashboard");
}

/** Employer moves an applicant through the hiring pipeline. */
export async function updateApplicationStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("EMPLOYER");
  if (!user.company) return { message: "Lengkapi profil perusahaan terlebih dahulu." };

  const parsed = applicationStatusSchema.safeParse({
    applicationId: formString(formData, "applicationId"),
    status: formString(formData, "status"),
    employerNote: formString(formData, "employerNote"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error) };
  }

  // updateMany with a relation filter = update only if the job belongs to this employer.
  const { count } = await db.application.updateMany({
    where: { id: parsed.data.applicationId, job: { companyId: user.company.id } },
    data: { status: parsed.data.status, employerNote: parsed.data.employerNote ?? null },
  });
  if (count === 0) return { message: "Lamaran tidak ditemukan." };

  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Tersimpan" };
}
