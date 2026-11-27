import { SignJWT, jwtVerify } from "jose";
import { ROLES, type RoleValue } from "@/lib/constants";

// This module has no Next.js-specific imports so it can be used from proxy.ts,
// Server Components, Server Actions and unit tests alike.

export const SESSION_COOKIE = "kh_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type SessionPayload = {
  userId: string;
  role: RoleValue;
};

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET belum di-set atau kurang dari 32 karakter. Lihat .env.example.");
  }
  return new TextEncoder().encode(secret);
}

/** Signs a session payload into a compact HS256 JWT. */
export async function encodeSessionToken(
  payload: SessionPayload,
  ttlSeconds: number = SESSION_TTL_SECONDS,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt(now)
    .setExpirationTime(now + ttlSeconds)
    .sign(getSecretKey());
}

/** Verifies a session JWT. Returns null for missing, expired or tampered tokens. */
export async function decodeSessionToken(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  const key = getSecretKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const role = payload.role;
    if (typeof payload.sub !== "string" || typeof role !== "string") return null;
    if (!(ROLES as readonly string[]).includes(role)) return null;
    return { userId: payload.sub, role: role as RoleValue };
  } catch {
    return null;
  }
}
