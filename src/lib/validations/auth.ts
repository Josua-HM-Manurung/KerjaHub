import { z } from "zod";
import { ROLES } from "@/lib/constants";
import { emailField } from "@/lib/validations/shared";

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password wajib diisi").max(72, "Password terlalu panjang"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80, "Nama maksimal 80 karakter"),
  email: emailField,
  // bcrypt only uses the first 72 bytes, so cap it explicitly.
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(72, "Password maksimal 72 karakter")
    .regex(/[A-Za-z]/, "Password harus mengandung huruf")
    .regex(/[0-9]/, "Password harus mengandung angka"),
  role: z.enum(ROLES, { error: "Pilih jenis akun" }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
