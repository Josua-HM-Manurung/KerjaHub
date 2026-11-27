import "server-only";
import { cookies } from "next/headers";
import type { RoleValue } from "@/lib/constants";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  decodeSessionToken,
  encodeSessionToken,
  type SessionPayload,
} from "@/lib/auth/jwt";

/** Creates the session cookie. Call only from Server Actions or Route Handlers. */
export async function createSession(userId: string, role: RoleValue): Promise<void> {
  const token = await encodeSessionToken({ userId, role });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

/** Removes the session cookie. Call only from Server Actions or Route Handlers. */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** Reads and verifies the session cookie of the current request. */
export async function readSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return decodeSessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}
