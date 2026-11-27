import { describe, expect, it } from "vitest";
import { parseRichText } from "@/lib/rich-text";
import { companyColor, isDarkColor } from "@/lib/brand";

describe("parseRichText", () => {
  it("groups bullets, headings and paragraphs", () => {
    const blocks = parseRichText("Ringkasan peran.\n\nTanggung jawab:\n- Satu\n- Dua\n\nPenutup");
    expect(blocks).toEqual([
      { type: "p", text: "Ringkasan peran." },
      { type: "h", text: "Tanggung jawab" },
      { type: "ul", items: ["Satu", "Dua"] },
      { type: "p", text: "Penutup" },
    ]);
  });

  it("keeps consecutive lines in one paragraph and accepts • bullets", () => {
    expect(parseRichText("Baris satu\nBaris dua\n• Poin")).toEqual([
      { type: "p", text: "Baris satu\nBaris dua" },
      { type: "ul", items: ["Poin"] },
    ]);
  });

  it("never interprets HTML", () => {
    expect(parseRichText("<script>alert(1)</script>")).toEqual([{ type: "p", text: "<script>alert(1)</script>" }]);
  });
});

describe("brand colors", () => {
  it("uses a valid brand color and falls back deterministically", () => {
    expect(companyColor("Kopi Digital", "#7A4A2E")).toBe("#7A4A2E");
    expect(companyColor("Kopi Digital", "not-a-color")).toBe(companyColor("Kopi Digital"));
    expect(companyColor("Kopi Digital")).toMatch(/^#[0-9A-F]{6}$/i);
  });

  it("detects dark and light backgrounds", () => {
    expect(isDarkColor("#13213C")).toBe(true);
    expect(isDarkColor("#FFC23D")).toBe(false);
  });
});
