"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth/dal";
import { companySchema } from "@/lib/validations/company";
import { fieldErrorsOf } from "@/lib/validations/shared";
import { formString, formValues, isUniqueConstraintError, slugify } from "@/lib/utils";
import type { ActionState } from "@/types/action-state";

/** Finds a free slug: "kopi-digital", then "kopi-digital-2", "kopi-digital-3"… */
async function uniqueCompanySlug(name: string): Promise<string> {
  const base = slugify(name) || "perusahaan";
  const taken = await db.company.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true },
  });
  const takenSet = new Set(taken.map((company) => company.slug));
  if (!takenSet.has(base)) return base;
  let suffix = 2;
  while (takenSet.has(`${base}-${suffix}`)) suffix++;
  return `${base}-${suffix}`;
}

export async function saveCompany(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireRole("EMPLOYER", "/dashboard/company");
  const values = formValues(formData);

  const parsed = companySchema.safeParse({
    name: formString(formData, "name"),
    tagline: formString(formData, "tagline"),
    description: formString(formData, "description"),
    website: formString(formData, "website"),
    location: formString(formData, "location"),
    industry: formString(formData, "industry"),
    size: formString(formData, "size"),
    logoUrl: formString(formData, "logoUrl"),
    brandColor: formString(formData, "brandColor"),
    founded: formString(formData, "founded"),
    perks: formString(formData, "perks"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const data = {
    name: parsed.data.name,
    tagline: parsed.data.tagline ?? null,
    description: parsed.data.description,
    website: parsed.data.website ?? null,
    location: parsed.data.location,
    industry: parsed.data.industry,
    size: parsed.data.size ?? null,
    logoUrl: parsed.data.logoUrl ?? null,
    brandColor: parsed.data.brandColor?.toUpperCase() ?? null,
    founded: parsed.data.founded ?? null,
    perks: parsed.data.perks,
  };

  if (user.company) {
    // Slug stays stable on update so public links keep working.
    await db.company.update({ where: { id: user.company.id }, data });
    revalidatePath("/dashboard", "layout");
    revalidatePath(`/companies/${user.company.slug}`);
    return { ok: true, message: "Profil perusahaan berhasil disimpan.", values };
  }

  try {
    await db.company.create({
      data: { ...data, ownerId: user.id, slug: await uniqueCompanySlug(data.name) },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { message: "Gagal membuat profil karena konflik data. Silakan coba lagi.", values };
    }
    throw error;
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath("/companies");
  redirect("/dashboard/jobs/new?welcome=1");
}
