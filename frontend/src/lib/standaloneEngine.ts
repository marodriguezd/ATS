/**
 * Standalone (browser) ATS engine for GitHub Pages.
 * Canonical behaviour mirrors backend/app/core/* via ./domain.
 * Scores are heuristic audit signals, not predictions about proprietary ATS products.
 */
import {
  auditResume,
  extractContact,
  extractSections,
  type AuditResult,
  type ParsedResume,
} from "./domain";
import { demoContent, type DemoProfile } from "./i18n/demo";
import { engineMessages, render } from "./i18n/engineMessages";
import type { Locale } from "./i18n/dictionaries";

export interface StandaloneResume {
  id: number;
  title: string;
  file_type: string;
  created_at: string;
  raw_text: string;
  parsed: ParsedResume & { full_name?: string; summary?: string; [k: string]: unknown };
  /** Origin marker: never confuse demo data with user data. */
  origin?: "demo" | "user" | "generated";
  engine?: "standalone";
}

/**
 * Synthetic DEMO fixtures only. Clearly fake names/addresses reserved for
 * examples; the app must label these as samples in the UI.
 */
function buildProfile(p: DemoProfile, id: number): StandaloneResume {
  const raw_text = [
    p.name,
    p.contactLine,
    "",
    "PROFESSIONAL SUMMARY",
    p.summary,
    "",
    "WORK EXPERIENCE",
    p.experience,
    "",
    "EDUCATION",
    p.education,
    "",
    "TECHNICAL SKILLS",
    p.skills,
  ].join("\n");
  const email = p.contactLine.split("|")[0].trim();
  const phone = p.contactLine.split("|")[1]?.trim() ?? null;
  return {
    id,
    title: p.title,
    file_type: "txt",
    created_at: "2026-01-01T00:00:00.000Z",
    origin: "demo",
    raw_text,
    parsed: {
      raw_text: "",
      raw_ats_view: "",
      total_pages: 1,
      is_multi_column: false,
      has_tables: false,
      contact_info: { email, phone, linkedin: null, github: null },
      sections: {
        summary: p.summary,
        experience: p.experience,
        education: p.education,
        skills: p.skills,
      },
      formatting_issues: [],
      full_name: p.name,
      summary: p.summaryLine,
    },
  };
}

export function getStandaloneProfiles(locale: Locale): StandaloneResume[] {
  return demoContent[locale].profiles.map((p, i) => buildProfile(p, 11 + i));
}

/** Legacy default export (English), kept for existing imports. */
export const STANDALONE_PROFILES: StandaloneResume[] = getStandaloneProfiles("en");

export function toParsedResume(rawText: string): ParsedResume {
  const sections = extractSections(rawText);
  return {
    raw_text: rawText,
    raw_ats_view: rawText.trim(),
    total_pages: 1,
    is_multi_column: false,
    has_tables: false,
    contact_info: extractContact(rawText),
    sections,
    formatting_issues: [],
  };
}

export function standaloneAudit(resume: StandaloneResume, jobText: string, locale: Locale = "es"): {
  result: AuditResult;
  raw_ats_view: string;
  untangled_view: string;
  engine: "standalone";
} {
  let parsed = resume.parsed as ParsedResume;
  if (!parsed || !parsed.raw_text) {
    parsed = toParsedResume(resume.raw_text);
  }
  const result = auditResume(parsed, jobText ?? "", locale);
  return { result, raw_ats_view: parsed.raw_ats_view, untangled_view: parsed.raw_text, engine: "standalone" };
}

export function standaloneAutoFix(
  resume: StandaloneResume,
  jobText: string,
  locale: Locale = "en"
): {
  new_resume_id: number;
  perfected_score: AuditResult;
  raw_ats_view: string;
  untangled_view: string;
  warnings: string[];
  perfectedResume: StandaloneResume;
} {
  const msgs = engineMessages(locale).autofix;
  const warnings: string[] = [];
  let parsed = resume.parsed as ParsedResume;
  if (!parsed || !parsed.raw_text) parsed = toParsedResume(resume.raw_text);

  const contact = parsed.contact_info ?? { email: null, phone: null, linkedin: null, github: null };
  if (!contact.email) warnings.push(render(msgs.missing_data, { label: msgs.label_email }));
  if (!contact.phone) warnings.push(render(msgs.missing_data, { label: msgs.label_phone }));

  const sections = parsed.sections ?? {};
  const lines = parsed.raw_text.split("\n").map((l) => l.trim()).filter(Boolean);
  let fullName = msgs.name_not_found;
  for (const line of lines.slice(0, 4)) {
    if (/(@|http|\+?\d{6,})/i.test(line)) continue;
    if (line.split(/\s+/).length >= 2 && line.length < 45) { fullName = line; break; }
  }
  const clean = [
    fullName.toUpperCase(),
    [contact.email, contact.phone, contact.linkedin, contact.github].filter(Boolean).join(" | "),
    "--------------------------------------------------",
    "",
    "PROFESSIONAL SUMMARY",
    (sections.summary ?? "").trim() || "",
    "",
    "WORK EXPERIENCE",
    (sections.experience ?? "").trim(),
    "",
    "TECHNICAL SKILLS",
    (sections.skills ?? "").trim(),
    "",
    "EDUCATION",
    (sections.education ?? "").trim(),
  ].filter((l) => l !== "").join("\n");

  const fixedParsed = toParsedResume(clean);
  // Preserve source contact (never invent new values)
  fixedParsed.contact_info = contact;
  const audit = auditResume(
    { ...fixedParsed, raw_text: clean, raw_ats_view: clean },
    jobText ?? "",
    locale
  );
  const perfectedResume: StandaloneResume = {
    id: Date.now() % 1000000,
    title: `${fullName} (ATS-friendly format)`,
    file_type: "txt",
    created_at: new Date().toISOString(),
    raw_text: clean,
    parsed: { ...fixedParsed, full_name: fullName, summary: sections.summary as string | undefined },
    origin: "generated",
    engine: "standalone",
  };
  return {
    new_resume_id: perfectedResume.id,
    perfected_score: audit,
    raw_ats_view: clean,
    untangled_view: clean,
    warnings,
    perfectedResume,
  };
}
