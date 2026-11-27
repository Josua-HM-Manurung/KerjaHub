"use client";

import { useActionState } from "react";
import { updateApplicationStatus } from "@/server/actions/applications";
import { initialActionState } from "@/types/action-state";
import { APPLICATION_STATUS_LABELS, type ApplicationStatusValue } from "@/lib/constants";
import { Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function ApplicationStatusForm({
  applicationId,
  status,
  employerNote,
}: {
  applicationId: string;
  status: ApplicationStatusValue;
  employerNote: string | null;
}) {
  const [state, formAction] = useActionState(updateApplicationStatus, initialActionState);

  return (
    <form action={formAction} className="space-y-2.5">
      <input type="hidden" name="applicationId" value={applicationId} />
      <label htmlFor={`status-${applicationId}`} className="sr-only">
        Tahap lamaran
      </label>
      <Select id={`status-${applicationId}`} name="status" defaultValue={status}>
        {Object.entries(APPLICATION_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <label htmlFor={`note-${applicationId}`} className="sr-only">
        Catatan internal
      </label>
      <Textarea
        id={`note-${applicationId}`}
        name="employerNote"
        rows={3}
        placeholder="Catatan internal, tidak terlihat kandidat"
        defaultValue={employerNote ?? ""}
      />
      <div className="flex items-center justify-between gap-2">
        <p
          className={state.ok ? "text-[13px] font-semibold text-moss-700" : "text-[13px] font-semibold text-red-600"}
          role={state.ok ? "status" : state.message ? "alert" : undefined}
        >
          {state.message}
        </p>
        <SubmitButton size="sm" variant="secondary" pendingText="Menyimpan…">
          Simpan
        </SubmitButton>
      </div>
    </form>
  );
}
