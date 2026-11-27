import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { jobSchema } from "@/lib/validations/job";
import { applySchema } from "@/lib/validations/application";
import { companySchema } from "@/lib/validations/company";
import { profileSchema } from "@/lib/validations/profile";

const validJob = {
  title: "Frontend Engineer",
  category: "ENGINEERING",
  description: "x".repeat(60),
  requirements: "Menguasai React dan TypeScript dengan baik.",
  benefits: "",
  location: "Jakarta",
  workMode: "REMOTE",
  employmentType: "FULL_TIME",
  experienceLevel: "MID",
  salaryMin: "10000000",
  salaryMax: "15000000",
  showSalary: "on",
  skills: "React, TypeScript, react",
};

describe("registerSchema", () => {
  it("normalises email and accepts a strong password", () => {
    const result = registerSchema.safeParse({
      name: "Budi",
      email: "  Budi@Email.COM ",
      password: "rahasia123",
      role: "CANDIDATE",
    });
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe("budi@email.com");
  });

  it("rejects weak passwords and unknown roles", () => {
    const result = registerSchema.safeParse({
      name: "Budi",
      email: "budi@email.com",
      password: "password",
      role: "ADMIN",
    });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((issue) => issue.path[0]);
    expect(paths).toContain("password");
    expect(paths).toContain("role");
  });
});

describe("loginSchema", () => {
  it("requires a valid email", () => {
    expect(loginSchema.safeParse({ email: "bukan-email", password: "x" }).success).toBe(false);
  });
});

describe("jobSchema", () => {
  it("parses form strings into typed values", () => {
    const result = jobSchema.safeParse(validJob);
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      salaryMin: 10_000_000,
      salaryMax: 15_000_000,
      showSalary: true,
      benefits: undefined,
      skills: ["React", "TypeScript"],
      intent: "DRAFT",
    });
  });

  it("treats a missing checkbox as false and blank salary as undefined", () => {
    const result = jobSchema.safeParse({ ...validJob, showSalary: null, salaryMin: "", salaryMax: "" });
    expect(result.success).toBe(true);
    expect(result.data?.showSalary).toBe(false);
    expect(result.data?.salaryMin).toBeUndefined();
  });

  it("rejects min salary greater than max salary", () => {
    const result = jobSchema.safeParse({ ...validJob, salaryMin: "20000000", salaryMax: "10000000" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["salaryMax"]);
  });

  it("rejects unknown enum values", () => {
    expect(jobSchema.safeParse({ ...validJob, workMode: "MARS" }).success).toBe(false);
  });
});

describe("applySchema", () => {
  it("only accepts http(s) resume links", () => {
    expect(applySchema.safeParse({ jobId: "abc", resumeUrl: "https://drive.google.com/x" }).success).toBe(true);
    expect(applySchema.safeParse({ jobId: "abc", resumeUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(applySchema.safeParse({ jobId: "abc", resumeUrl: "" }).success).toBe(false);
  });
});

describe("companySchema", () => {
  const base = {
    name: "Kopi Digital",
    tagline: "",
    description: "Aplikasi pemesanan dan loyalitas untuk kedai kopi lokal.",
    website: "",
    location: "Bandung",
    industry: "SaaS",
    size: "",
    logoUrl: "",
    brandColor: "",
    founded: "",
    perks: "",
  };

  it("allows optional fields to be blank", () => {
    const result = companySchema.safeParse(base);
    expect(result.success).toBe(true);
    expect(result.data?.website).toBeUndefined();
    expect(result.data?.size).toBeUndefined();
    expect(result.data?.founded).toBeUndefined();
    expect(result.data?.perks).toEqual([]);
  });

  it("parses branding fields and perk lists", () => {
    const result = companySchema.safeParse({
      ...base,
      logoUrl: "/logos/kopi-digital.svg",
      brandColor: "#8A4B2A",
      founded: "2019",
      perks: "Remote-first\nBudget belajar, Asuransi keluarga",
    });
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      logoUrl: "/logos/kopi-digital.svg",
      brandColor: "#8A4B2A",
      founded: 2019,
      perks: ["Remote-first", "Budget belajar", "Asuransi keluarga"],
    });
  });

  it("rejects unsafe logo URLs and bad colors", () => {
    expect(companySchema.safeParse({ ...base, logoUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(companySchema.safeParse({ ...base, brandColor: "red" }).success).toBe(false);
  });
});

describe("profileSchema", () => {
  it("validates phone numbers", () => {
    const base = { name: "Andi", headline: "", bio: "", location: "", skills: "", resumeUrl: "" };
    expect(profileSchema.safeParse({ ...base, phone: "+62 812 3456 7890" }).success).toBe(true);
    expect(profileSchema.safeParse({ ...base, phone: "abc" }).success).toBe(false);
  });
});
