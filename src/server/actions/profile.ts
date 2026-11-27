"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { profileSchema } from "@/lib/validations/profile";
import { fieldErrorsOf } from "@/lib/validations/shared";
import { formString, formValues } from "@/lib/utils";
import type { ActionState } from "@/types/action-state";

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/dashboard/profile");
  const values = formValues(formData);

  const parsed = profileSchema.safeParse({
    name: formString(formData, "name"),
    headline: formString(formData, "headline"),
    bio: formString(formData, "bio"),
    location: formString(formData, "location"),
    phone: formString(formData, "phone"),
    skills: formString(formData, "skills"),
    resumeUrl: formString(formData, "resumeUrl"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const data = parsed.data;
  await db.user.update({
    where: { id: user.id },
    data:
      user.role === "CANDIDATE"
        ? {
            name: data.name,
            headline: data.headline ?? null,
            bio: data.bio ?? null,
            location: data.location ?? null,
            phone: data.phone ?? null,
            skills: data.skills,
            resumeUrl: data.resumeUrl ?? null,
          }
        : { name: data.name, phone: data.phone ?? null },
  });

  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Profil berhasil disimpan.", values };
}
