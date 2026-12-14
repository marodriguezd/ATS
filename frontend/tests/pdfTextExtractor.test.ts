import { describe, expect, it } from "vitest";
import { parseRawResumeText } from "../src/lib/pdfTextExtractor";

const NO_SUMMARY_CV = [
  "Alex Example",
  "alex@example.com | +34 600 111 222",
  "",
  "WORK EXPERIENCE",
  "Built REST endpoints with Python.",
  "",
  "EDUCATION",
  "Higher Technician in DAM",
  "",
  "TECHNICAL SKILLS",
  "Python, SQL",
].join("\n");

describe("no invented summary (audit FE-04)", () => {
  it("a CV without a summary parses with an EMPTY summary", () => {
    const parsed = parseRawResumeText(NO_SUMMARY_CV);
    expect(parsed.summary).toBe("");
    expect(JSON.stringify(parsed)).not.toMatch(/Profesional dinámico|proactivo/);
  });

  it("a CV with a real summary keeps it verbatim", () => {
    const withSummary = NO_SUMMARY_CV.replace(
      "WORK EXPERIENCE",
      "PERFIL\nSoy desarrollador Python con experiencia en APIs.\n\nWORK EXPERIENCE"
    );
    const parsed = parseRawResumeText(withSummary);
    expect(parsed.summary).toContain("Soy desarrollador Python");
  });
});
