/**
 * Seeds the database with demo data (see prisma/seed-data.ts).
 * Run: npm run db:seed   — all demo accounts use the password "password123".
 * Warning: this deletes all existing users, companies, jobs and applications.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { APPLICATIONS, CANDIDATES, COMPANIES, SAVED_JOBS, describeJob } from "./seed-data";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** n days ago, nudged by a few hours so items don't share identical timestamps. */
const daysAgo = (n: number, offsetHours = 0) => new Date(Date.now() - n * DAY - offsetHours * HOUR);

async function main() {
  console.log("🌱 Seeding KerjaHub…");

  // Clean slate (children first because of foreign keys).
  await prisma.savedJob.deleteMany();
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await hash("password123", 10);

  const candidates = await Promise.all(
    CANDIDATES.map((candidate) => prisma.user.create({ data: { ...candidate, role: "CANDIDATE", passwordHash } })),
  );
  const candidateByEmail = new Map(candidates.map((candidate) => [candidate.email, candidate]));

  const jobIdByTitle = new Map<string, string>();
  let jobCount = 0;

  for (const seed of COMPANIES) {
    const owner = await prisma.user.create({ data: { ...seed.owner, role: "EMPLOYER", passwordHash } });
    const company = await prisma.company.create({
      data: { ...seed.company, logoUrl: `/logos/${seed.company.slug}.svg`, ownerId: owner.id },
    });

    for (const [index, job] of seed.jobs.entries()) {
      const status = job.status ?? "PUBLISHED";
      const created = await prisma.job.create({
        data: {
          companyId: company.id,
          title: job.title,
          category: job.category,
          location: job.location ?? seed.company.location,
          workMode: job.workMode,
          employmentType: job.employmentType,
          experienceLevel: job.experienceLevel,
          salaryMin: job.salaryMin ?? null,
          salaryMax: job.salaryMax ?? null,
          showSalary: job.showSalary ?? true,
          skills: job.skills,
          status,
          publishedAt: status === "DRAFT" ? null : daysAgo(job.postedDaysAgo, index * 3),
          createdAt: daysAgo(job.postedDaysAgo + 1, index * 3),
          ...describeJob(job, seed.company.name, seed.company.perks),
        },
      });
      if (jobIdByTitle.has(job.title)) throw new Error(`Duplicate seed job title: ${job.title}`);
      jobIdByTitle.set(job.title, created.id);
      jobCount++;
    }
  }

  const jobId = (title: string) => {
    const id = jobIdByTitle.get(title);
    if (!id) throw new Error(`Unknown seed job: ${title}`);
    return id;
  };
  const candidate = (email: string) => {
    const user = candidateByEmail.get(email);
    if (!user) throw new Error(`Unknown seed candidate: ${email}`);
    return user;
  };

  for (const [index, application] of APPLICATIONS.entries()) {
    const user = candidate(application.candidateEmail);
    await prisma.application.create({
      data: {
        jobId: jobId(application.job),
        candidateId: user.id,
        status: application.status,
        resumeUrl: user.resumeUrl ?? "https://example.com/cv.pdf",
        employerNote: application.note ?? null,
        coverLetter:
          "Halo tim rekrutmen, saya tertarik dengan posisi ini karena sesuai dengan pengalaman dan minat saya. Terlampir CV saya untuk pertimbangan lebih lanjut. Terima kasih!",
        createdAt: daysAgo(application.daysAgo, index % 7),
      },
    });
  }

  await prisma.savedJob.createMany({
    data: SAVED_JOBS.map((saved) => ({ userId: candidate(saved.candidateEmail).id, jobId: jobId(saved.job) })),
  });

  console.log(
    `✅ Selesai: ${COMPANIES.length} perusahaan, ${jobCount} lowongan, ${CANDIDATES.length} kandidat, ${APPLICATIONS.length} lamaran.`,
  );
  console.log("   Login demo → kandidat@demo.id / hr@nusantarapay.id (password: password123)");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
