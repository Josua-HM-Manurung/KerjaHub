"use client";

import Link from "next/link";
import { useActionState } from "react";
import { applyToJob } from "@/server/actions/applications";
import { initialActionState } from "@/types/action-state";
import { Field, FormMessage, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { buttonClasses } from "@/components/ui/button";
import { CheckCircleIcon, SendIcon } from "@/components/icons";

export function ApplyForm({ jobId, defaultResumeUrl }: { jobId: string; defaultResumeUrl?: string | null }) {
  const [state, formAction] = useActionState(applyToJob, initialActionState);
  const errors = state.fieldErrors ?? {};

  if (state.ok) {
    return (
      <div className="space-y-4 text-center">
        <CheckCircleIcon size={40} className="mx-auto text-moss-600" />
        <p className="font-bold text-ink">{state.message}</p>
        <Link href="/dashboard/applications" className={buttonClasses({ variant: "outline", className: "w-full" })}>
          Lihat status lamaran
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="jobId" value={jobId} />
      <FormMessage ok={state.ok} message={state.message} />

      <Field
        label="Link CV"
        htmlFor="resumeUrl"
        error={errors.resumeUrl}
        hint="Google Drive, Dropbox, atau portofolio yang bisa dibuka publik."
        required
      >
        <Input
          id="resumeUrl"
          name="resumeUrl"
          type="url"
          placeholder="https://drive.google.com/…"
          defaultValue={state.values?.resumeUrl ?? defaultResumeUrl ?? ""}
          invalid={!!errors.resumeUrl}
          required
        />
      </Field>

      <Field label="Pesan untuk perekrut" htmlFor="coverLetter" error={errors.coverLetter} hint="Opsional, 2–4 kalimat sudah cukup.">
        <Textarea
          id="coverLetter"
          name="coverLetter"
          rows={4}
          placeholder="Kenapa kamu cocok untuk posisi ini?"
          defaultValue={state.values?.coverLetter}
          invalid={!!errors.coverLetter}
        />
      </Field>

      <SubmitButton className="w-full" size="lg" pendingText="Mengirim lamaran…">
        <SendIcon size={18} />
        Kirim lamaran
      </SubmitButton>
    </form>
  );
}
