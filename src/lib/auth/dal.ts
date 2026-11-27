import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { readSession } from "@/lib/auth/session";
import type { RoleValue } from "@/lib/constants";

// Data Access Layer for auth: the single place that turns a session cookie
// into a verified user. proxy.ts only does an optimistic cookie check; every
// page and Server Action that touches private data goes through here.

/** Verified session payload for this request (memoised per request). */
export const getSession = cache(readSession);

/** The signed-in user loaded from the database, or null (memoised per request). */
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session) return null;

  return db.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      company: { select: { id: true, name: true, slug: true } },
    },
  });
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Returns the signed-in user or redirects to the login page. */
export async function requireUser(returnTo?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(returnTo ? `/login?next=${encodeURIComponent(returnTo)}` : "/login");
  }
  return user;
}

/** Returns the signed-in user if they have `role`, otherwise redirects. */
export async function requireRole(role: RoleValue, returnTo?: string): Promise<CurrentUser> {
  const user = await requireUser(returnTo);
  if (user.role !== role) redirect("/dashboard");
  return user;
}

/** Employer with an existing company profile; otherwise sends them to create one. */
export async function requireEmployerWithCompany() {
  const user = await requireRole("EMPLOYER");
  if (!user.company) redirect("/dashboard/company?setup=1");
  return { ...user, company: user.company };
}
