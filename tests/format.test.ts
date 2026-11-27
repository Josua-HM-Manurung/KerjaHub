import { describe, expect, it } from "vitest";
import { formatCompactIDR, formatIDR, formatRelativeTime, formatSalaryRange } from "@/lib/format";

describe("formatIDR", () => {
  it("formats rupiah without decimals", () => {
    expect(formatIDR(8_500_000)).toMatch(/^Rp\s?8\.500\.000$/);
  });
});

describe("formatCompactIDR", () => {
  it.each([
    [750_000, "750 rb"],
    [8_000_000, "8 jt"],
    [8_500_000, "8,5 jt"],
    [12_250_000, "12,3 jt"],
    [1_200_000_000, "1,2 M"],
    [500, "500"],
  ])("%d -> %s", (input, expected) => {
    expect(formatCompactIDR(input)).toBe(expected);
  });
});

describe("formatSalaryRange", () => {
  it("formats a full range", () => {
    expect(formatSalaryRange(8_000_000, 12_000_000)).toBe("Rp 8 jt – 12 jt");
  });

  it("collapses identical min and max", () => {
    expect(formatSalaryRange(10_000_000, 10_000_000)).toBe("Rp 10 jt");
  });

  it("handles open-ended ranges", () => {
    expect(formatSalaryRange(5_000_000, null)).toBe("Mulai Rp 5 jt");
    expect(formatSalaryRange(null, 4_000_000)).toBe("Hingga Rp 4 jt");
  });

  it("returns null when nothing is set", () => {
    expect(formatSalaryRange(null, null)).toBeNull();
    expect(formatSalaryRange(0, undefined)).toBeNull();
  });
});

describe("formatRelativeTime", () => {
  const now = new Date("2026-11-26T10:00:00Z");

  it("says 'baru saja' for under a minute", () => {
    expect(formatRelativeTime(new Date("2026-11-26T09:59:30Z"), now)).toBe("baru saja");
  });

  it("uses Indonesian relative units", () => {
    expect(formatRelativeTime(new Date("2026-11-26T07:00:00Z"), now)).toBe("3 jam yang lalu");
    expect(formatRelativeTime(new Date("2026-11-23T10:00:00Z"), now)).toBe("3 hari yang lalu");
  });
});
