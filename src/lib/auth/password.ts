import "server-only";
import { compare, hash } from "bcryptjs";

const BCRYPT_COST = 12;

export function hashPassword(password: string): Promise<string> {
  return hash(password, BCRYPT_COST);
}

// Hash of a throwaway value, computed once. Comparing against it when a user
// does not exist keeps login timing similar and avoids leaking which emails exist.
let dummyHashPromise: Promise<string> | null = null;
function getDummyHash(): Promise<string> {
  dummyHashPromise ??= hash("kerjahub-timing-safe-dummy", BCRYPT_COST);
  return dummyHashPromise;
}

export async function verifyPassword(password: string, passwordHash: string | null | undefined): Promise<boolean> {
  if (!passwordHash) {
    await compare(password, await getDummyHash());
    return false;
  }
  return compare(password, passwordHash);
}
