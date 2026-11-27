"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { fieldErrorsOf } from "@/lib/validations/shared";
import { formString, formValues, isUniqueConstraintError, safeRedirectPath } from "@/lib/utils";
import type { ActionState } from "@/types/action-state";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData, ["password"]);
  const parsed = loginSchema.safeParse({
    email: formString(formData, "email"),
    password: formString(formData, "password"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const user = await db.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, role: true, passwordHash: true },
  });
  const passwordOk = await verifyPassword(parsed.data.password, user?.passwordHash);
  if (!user || !passwordOk) {
    return { message: "Email atau password salah.", values };
  }

  await createSession(user.id, user.role);
  redirect(safeRedirectPath(formData.get("next")) ?? "/dashboard");
}

export async function register(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData, ["password"]);
  const parsed = registerSchema.safeParse({
    name: formString(formData, "name"),
    email: formString(formData, "email"),
    password: formString(formData, "password"),
    role: formString(formData, "role"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const { name, email, password, role } = parsed.data;
  const emailTaken = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (emailTaken) {
    return { fieldErrors: { email: ["Email sudah terdaftar. Silakan masuk."] }, values };
  }

  let userId: string;
  try {
    const user = await db.user.create({
      data: { name, email, role, passwordHash: await hashPassword(password) },
      select: { id: true },
    });
    userId = user.id;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { fieldErrors: { email: ["Email sudah terdaftar. Silakan masuk."] }, values };
    }
    throw error;
  }

  await createSession(userId, role);
  // Employers need a company profile before they can post jobs.
  redirect(role === "EMPLOYER" ? "/dashboard/company?setup=1" : "/dashboard");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/");
}
