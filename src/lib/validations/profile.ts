import { z } from "zod";
import { emptyToUndefined, optionalHttpUrl, optionalText, skillsField } from "@/lib/validations/shared";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80, "Nama maksimal 80 karakter"),
  headline: optionalText(120),
  bio: optionalText(2_000),
  location: optionalText(100),
  phone: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^\+?[0-9\s-]{8,20}$/, "Nomor telepon tidak valid")
      .optional(),
  ),
  skills: skillsField,
  resumeUrl: optionalHttpUrl("Link CV harus berupa URL http(s) yang valid"),
});

export type ProfileInput = z.infer<typeof profileSchema>;
