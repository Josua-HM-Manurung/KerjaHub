import { z } from "zod";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { httpUrl, idField, optionalText } from "@/lib/validations/shared";

export const applySchema = z.object({
  jobId: idField,
  resumeUrl: httpUrl("Link CV harus berupa URL http(s) yang valid (mis. Google Drive / Dropbox)"),
  coverLetter: optionalText(3_000),
});

export const applicationStatusSchema = z.object({
  applicationId: idField,
  status: z.enum(APPLICATION_STATUSES, { error: "Status tidak valid" }),
  employerNote: optionalText(1_000),
});

export type ApplyInput = z.infer<typeof applySchema>;
export type ApplicationStatusInput = z.infer<typeof applicationStatusSchema>;
