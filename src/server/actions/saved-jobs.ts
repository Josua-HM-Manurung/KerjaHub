"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/dal";
import { formString } from "@/lib/utils";

/** Saves or un-saves a job for the signed-in candidate. */
export async function toggleSavedJob(formData: FormData): Promise<void> {
  const jobId = formString(formData, "jobId");
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/jobs/${jobId}`)}`);
  if (user.role !== "CANDIDATE" || !jobId) return;

  const { count } = await db.savedJob.deleteMany({ where: { userId: user.id, jobId } });
  if (count === 0) {
    const job = await db.job.findFirst({ where: { id: jobId, status: "PUBLISHED" }, select: { id: true } });
    if (job) {
      await db.savedJob.upsert({
        where: { userId_jobId: { userId: user.id, jobId } },
        create: { userId: user.id, jobId },
        update: {},
      });
    }
  }

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/dashboard/saved");
}
