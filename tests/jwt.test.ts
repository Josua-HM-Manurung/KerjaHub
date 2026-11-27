import { describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { decodeSessionToken, encodeSessionToken } from "@/lib/auth/jwt";

describe("session JWT", () => {
  it("round-trips a session payload", async () => {
    const token = await encodeSessionToken({ userId: "user_123", role: "EMPLOYER" });
    await expect(decodeSessionToken(token)).resolves.toEqual({ userId: "user_123", role: "EMPLOYER" });
  });

  it("returns null for missing or tampered tokens", async () => {
    const token = await encodeSessionToken({ userId: "user_123", role: "CANDIDATE" });
    const [header, , signature] = token.split(".");
    const forgedPayload = Buffer.from(JSON.stringify({ sub: "admin", role: "EMPLOYER" })).toString("base64url");

    await expect(decodeSessionToken(undefined)).resolves.toBeNull();
    await expect(decodeSessionToken("not-a-jwt")).resolves.toBeNull();
    await expect(decodeSessionToken(`${header}.${forgedPayload}.${signature}`)).resolves.toBeNull();
  });

  it("returns null for expired tokens", async () => {
    const token = await encodeSessionToken({ userId: "user_123", role: "CANDIDATE" }, -10);
    await expect(decodeSessionToken(token)).resolves.toBeNull();
  });

  it("rejects tokens signed with another secret", async () => {
    const foreign = await new SignJWT({ role: "EMPLOYER" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user_123")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("another-secret-that-is-also-32-characters-long"));
    await expect(decodeSessionToken(foreign)).resolves.toBeNull();
  });
});
