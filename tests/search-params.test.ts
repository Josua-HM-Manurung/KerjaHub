import { describe, expect, it } from "vitest";
import {
  buildJobsQuery,
  hasActiveFilters,
  parseJobFilters,
  searchParamsToObject,
} from "@/lib/search-params";

describe("parseJobFilters", () => {
  it("returns safe defaults for empty input", () => {
    expect(parseJobFilters({})).toEqual({
      q: undefined,
      location: undefined,
      category: undefined,
      type: undefined,
      mode: undefined,
      level: undefined,
      minSalary: undefined,
      sort: "newest",
      page: 1,
    });
  });

  it("accepts valid values and trims text", () => {
    const filters = parseJobFilters({
      q: "  react  ",
      location: "Jakarta",
      type: "FULL_TIME",
      mode: "REMOTE",
      level: "MID",
      minSalary: "10000000",
      sort: "salary",
      page: "3",
    });
    expect(filters).toMatchObject({
      q: "react",
      location: "Jakarta",
      type: "FULL_TIME",
      mode: "REMOTE",
      level: "MID",
      minSalary: 10_000_000,
      sort: "salary",
      page: 3,
    });
  });

  it("drops invalid enum values and numbers", () => {
    const filters = parseJobFilters({
      type: "PERMANENT",
      mode: "remote",
      minSalary: "-5",
      page: "abc",
      sort: "random",
    });
    expect(filters.type).toBeUndefined();
    expect(filters.mode).toBeUndefined();
    expect(filters.minSalary).toBeUndefined();
    expect(filters.page).toBe(1);
    expect(filters.sort).toBe("newest");
  });

  it("uses the first value of repeated params and caps page", () => {
    expect(parseJobFilters({ q: ["go", "rust"], page: "99999" })).toMatchObject({ q: "go", page: 1000 });
  });
});

describe("buildJobsQuery", () => {
  it("omits defaults", () => {
    expect(buildJobsQuery({ sort: "newest", page: 1 })).toBe("");
  });

  it("round-trips through parseJobFilters", () => {
    const original = parseJobFilters({
      q: "data analyst",
      category: "DATA",
      mode: "HYBRID",
      page: "2",
      sort: "salary",
    });
    const query = buildJobsQuery(original);
    const reparsed = parseJobFilters(searchParamsToObject(new URLSearchParams(query)));
    expect(reparsed).toEqual(original);
  });
});

describe("hasActiveFilters", () => {
  it("ignores sort and page", () => {
    expect(hasActiveFilters(parseJobFilters({ sort: "salary", page: "2" }))).toBe(false);
    expect(hasActiveFilters(parseJobFilters({ location: "Bandung" }))).toBe(true);
  });
});
