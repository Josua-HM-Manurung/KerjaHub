import { describe, expect, it } from "vitest";
import { pageWindow } from "@/lib/pagination";
import {
  formValues,
  initials,
  isUniqueConstraintError,
  parseSkills,
  safeRedirectPath,
  slugify,
} from "@/lib/utils";

describe("slugify", () => {
  it("creates URL-safe slugs", () => {
    expect(slugify("PT Kopi Digital!")).toBe("pt-kopi-digital");
    expect(slugify("  Café   Nusantara  ")).toBe("cafe-nusantara");
    expect(slugify("---")).toBe("");
  });
});

describe("parseSkills", () => {
  it("trims, de-duplicates case-insensitively and drops empties", () => {
    expect(parseSkills("React, node.js, react , ,TypeScript")).toEqual(["React", "node.js", "TypeScript"]);
  });

  it("limits the number of skills", () => {
    expect(parseSkills("a,b,c,d", 2)).toEqual(["a", "b"]);
  });
});

describe("safeRedirectPath", () => {
  it("allows same-origin relative paths", () => {
    expect(safeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(safeRedirectPath("/jobs/abc?x=1")).toBe("/jobs/abc?x=1");
  });

  it("blocks open redirects", () => {
    expect(safeRedirectPath("https://evil.com")).toBeNull();
    expect(safeRedirectPath("//evil.com")).toBeNull();
    expect(safeRedirectPath("/\\evil.com")).toBeNull();
    expect(safeRedirectPath(null)).toBeNull();
  });
});

describe("initials", () => {
  it("builds two-letter initials", () => {
    expect(initials("Nusantara Pay")).toBe("NP");
    expect(initials("kopi")).toBe("KO");
    expect(initials("")).toBe("?");
  });
});

describe("formValues", () => {
  it("collects string fields and omits secrets", () => {
    const form = new FormData();
    form.set("email", "a@b.co");
    form.set("password", "secret");
    form.set("$ACTION_ID_123", "");
    expect(formValues(form, ["password"])).toEqual({ email: "a@b.co" });
  });
});

describe("isUniqueConstraintError", () => {
  it("detects Prisma P2002", () => {
    expect(isUniqueConstraintError({ code: "P2002" })).toBe(true);
    expect(isUniqueConstraintError(new Error("nope"))).toBe(false);
  });
});

describe("pageWindow", () => {
  it("shows neighbours and gaps", () => {
    expect(pageWindow(5, 12)).toEqual([1, null, 4, 5, 6, null, 12]);
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(1, 1)).toEqual([1]);
  });
});
