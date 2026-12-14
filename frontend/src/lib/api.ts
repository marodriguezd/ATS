import {
  getStandaloneProfiles,
  STANDALONE_PROFILES,
  standaloneAudit,
  standaloneAutoFix,
  StandaloneResume
} from "./standaloneEngine";
import { LOCALES, type Locale } from "./i18n/dictionaries";

const getApiBase = () => {
  if (typeof window !== "undefined") {
    const custom = localStorage.getItem("ats_api_url");
    if (custom) return custom;
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
};

export interface ContactInfo {
  email: string | null;
  phone: string | null;
  location?: string | null;
  linkedin: string | null;
  github: string | null;
}

export interface FormattingIssue {
  type: string;
  severity: "high" | "medium" | "low";
  message: string;
  page?: number;
}

export interface ScoreBreakdown {
  parseability: number;
  keyword_match: number;
  impact: number;
  format: number;
}

export interface AuditResult {
  overall_score: number;
  breakdown: ScoreBreakdown;
  parse_details: {
    detected_sections: string[];
    missing_sections: string[];
    penalties: string[];
  };
  keyword_details: {
    total_extracted_keywords: number;
    matched_keywords: string[];
    missing_keywords: string[];
    in_experience: string[];
    in_skills_only: string[];
    coverage_pct: number;
  };
  impact_details: {
    total_metrics_found: number;
    action_verbs_count: number;
    star_bullets_count: number;
    weak_bullets_examples: string[];
    action_verb_coverage: string;
    metrics_coverage: string;
  };
  format_details: {
    word_count: number;
    pages: number;
    ideal_word_count_range: string;
  };
  formatting_issues: FormattingIssue[];
  priority_recommendations: {
    category: string;
    priority: string;
    action: string;
  }[];
}

// In-memory / local storage cache for standalone operation.
// Storage is versioned and bounded; resume content is user data, API keys
// must avoid unnecessary persistence (see SettingsView security notice).
const STORAGE_KEY = "ats_local_resumes_v1";
const LOCAL_ENABLED_KEY = "ats_local_enabled";
const LOCAL_MODEL_KEY = "ats_local_model_id";
export const DEFAULT_LOCAL_MODEL_ID = "qwen3-1.7b";

export function isLocalLlmEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(LOCAL_ENABLED_KEY) === "1";
}

export function getLocalModelId(): string {
  if (typeof window === "undefined") return DEFAULT_LOCAL_MODEL_ID;
  return localStorage.getItem(LOCAL_MODEL_KEY) || DEFAULT_LOCAL_MODEL_ID;
}

export function setLocalLlmConfig(enabled: boolean, modelId: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOCAL_ENABLED_KEY, enabled ? "1" : "0");
  localStorage.setItem(LOCAL_MODEL_KEY, modelId);
}
export function currentLocale(): Locale {
  if (typeof window === "undefined") return "es";
  const saved = window.localStorage.getItem("ats_locale");
  return saved && (LOCALES as readonly string[]).includes(saved) ? (saved as Locale) : "es";
}

function getLocalResumes(): StandaloneResume[] {
  if (typeof window === "undefined") return STANDALONE_PROFILES;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: StandaloneResume[] = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed.slice(0, 50);
    }
  } catch {
    // corrupt storage -> fall back to demo fixtures, do not throw
  }
  return getStandaloneProfiles(currentLocale());
}

export interface AnalysisSummary {
  id: number;
  resume_id: number;
  resume_title: string;
  job_id: number | null;
  overall_score: number;
  created_at: string | null;
}

const LOCAL_ANALYSES_KEY = "ats_analyses_v1";

export function getLocalAnalyses(): AnalysisSummary[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_ANALYSES_KEY) || "[]");
    return Array.isArray(parsed) ? (parsed as AnalysisSummary[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalAnalyses(list: AnalysisSummary[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_ANALYSES_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // quota/corruption: keep in-memory only, do not crash the app
  }
}

function recordLocalAnalysis(entry: AnalysisSummary): void {
  saveLocalAnalyses([entry, ...getLocalAnalyses()]);
}

function saveLocalResumes(resumes: StandaloneResume[]) {
  if (typeof window === "undefined") return;
  try {
    const bounded = resumes.slice(0, 50);
    const approx = JSON.stringify(bounded).length;
    if (approx > 4_000_000) throw new Error("local resume storage quota risk");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bounded));
  } catch {
    // quota/corruption: keep in-memory only, do not crash the app
  }
}

export const api = {
  async uploadResume(file: File, title?: string): Promise<{ id: number; title: string; file_type: string; parsed?: StandaloneResume["parsed"] }> {
    const apiBase = getApiBase();
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (title) formData.append("title", title);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(`${apiBase}/resumes/upload`, {
        method: "POST",
        body: formData,
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (res.ok) return res.json();
    } catch {
      console.warn("Backend no disponible, procesando en modo cliente standalone.");
    }

    const resumeTitle = title || file.name;
    let text = "";
    const isPdf = file.name.endsWith(".pdf") || file.type === "application/pdf";
    const isDocx =
      file.name.endsWith(".docx") ||
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    // Real client-side extraction per format, with layout signals so the
    // standalone engine can fire the same penalties as the backend.
    const { extractPdfDocument, extractTextFromDocx, parseRawResumeText, SINGLE_PAGE_LAYOUT } =
      await import("./pdfTextExtractor");
    let layout = SINGLE_PAGE_LAYOUT;
    let layoutIssues: { type: string; severity: "high" | "medium" | "low"; message: string; page?: number }[] = [];
    if (isPdf) {
      try {
        const extracted = await extractPdfDocument(file);
        text = extracted.text;
        layout = extracted.layout;
        layoutIssues = extracted.issues;
      } catch (err) {
        console.error("Error al extraer texto del PDF en cliente:", err);
      }
    } else if (isDocx) {
      try {
        const extracted = await extractTextFromDocx(file);
        text = extracted.text;
        layout = extracted.layout;
        layoutIssues = extracted.issues;
      } catch (err) {
        console.error("Error al extraer texto del DOCX en cliente:", err);
      }
    } else {
      text = await file.text().catch(() => "");
    }

    const parsedData = parseRawResumeText(text, resumeTitle, layout);

    const localList = getLocalResumes();
    const newId = localList.reduce((m, r) => Math.max(m, r.id), 20) + 1;

    // Bridge legacy extractor (UPPERCASE array sections) to canonical domain shape
    const bridge = (rec: Record<string, string[]>): Record<string, string> => {
      const map: Record<string, string> = {
        EXPERIENCIA: "experience", "EXPERIENCIA LABORAL": "experience", "HISTORIAL LABORAL": "experience",
        PROYECTOS: "projects", "PROYECTOS TÉCNICOS": "projects", "PROYECTOS TECNICOS": "projects",
        EDUCACIÓN: "education", EDUCACION: "education", FORMACIÓN: "education",
        HABILIDADES: "skills", "HABILIDADES TÉCNICAS": "skills", COMPETENCIAS: "skills",
        RESUMEN: "summary", "RESUMEN PROFESIONAL": "summary",
        CERTIFICACIONES: "certifications", IDIOMAS: "languages",
      };
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(rec ?? {})) {
        const canon = map[k.toUpperCase()] ?? k.toLowerCase();
        const joined = Array.isArray(v) ? v.join("\n") : String(v ?? "");
        out[canon] = ((out[canon] ? out[canon] + "\n" : "") + joined).trim();
      }
      return out;
    };
    const canonicalSections = bridge(parsedData.sections as Record<string, string[]>);

    const newResume: StandaloneResume = {
      id: newId,
      title: resumeTitle,
      file_type: isPdf ? "pdf" : isDocx ? "docx" : "txt",
      created_at: new Date().toISOString(),
      origin: "user",
      engine: "standalone",
      raw_text: text || `${parsedData.full_name}\n${parsedData.email || ""} | ${parsedData.phone || ""}\n\n${parsedData.summary}`,
      parsed: {
        raw_text: text || parsedData.raw_text || "",
        raw_ats_view: (text || "").trim(),
        total_pages: parsedData.total_pages,
        is_multi_column: parsedData.is_multi_column,
        has_tables: parsedData.has_tables,
        contact_info: { email: parsedData.email, phone: parsedData.phone, linkedin: parsedData.linkedin, github: parsedData.github },
        sections: canonicalSections as StandaloneResume["parsed"]["sections"],
        formatting_issues: layoutIssues,
        full_name: parsedData.full_name,
        summary: parsedData.summary,
      },
    };

    localList.unshift(newResume);
    saveLocalResumes(localList);

    return {
      id: newResume.id,
      title: newResume.title,
      file_type: newResume.file_type,
      parsed: newResume.parsed
    };
  },

  async createResume(data: {
    title?: string; full_name?: string; email?: string | null; phone?: string | null;
    summary?: string; skills?: string[]; experience?: unknown[]; education?: unknown[];
    [k: string]: unknown;
  }) {
    const apiBase = getApiBase();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(`${apiBase}/resumes/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) return res.json();
    } catch {
      console.warn("Modo cliente: creando currículum localmente");
    }

    const localList = getLocalResumes();
    const newId = localList.reduce((m, r) => Math.max(m, r.id), 20) + 1;
    const newResume: StandaloneResume = {
      id: newId,
      title: String(data.title || `${data.full_name || "Currículum"} (ATS)`),
      file_type: "json",
      created_at: new Date().toISOString(),
      origin: "user",
      engine: "standalone",
      raw_text: `${data.full_name || "Nombre"}\n${data.email || ""} | ${data.phone || ""}\n\n${data.summary || ""}`,
      parsed: data as unknown as StandaloneResume["parsed"],
    };
    localList.unshift(newResume);
    saveLocalResumes(localList);
    return { id: newResume.id, title: newResume.title };
  },

  async listResumes(): Promise<{ id: number; title: string; file_type: string; created_at: string }[]> {
    const apiBase = getApiBase();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${apiBase}/resumes/`, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch {
    }
    return getLocalResumes().map((r) => ({
      id: r.id,
      title: r.title,
      file_type: r.file_type,
      created_at: r.created_at
    }));
  },

  async getResume(id: number) {
    const apiBase = getApiBase();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${apiBase}/resumes/${id}`, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) return res.json();
    } catch {
    }

    const found = getLocalResumes().find((r) => r.id === id);
    if (found) return { ...found, engine: "standalone" as const };
    throw new Error(`Resume ${id} not found locally and backend is unavailable. No substitute data returned.`);
  },

  getExportUrl(id: number, format: "pdf" | "docx" | "txt") {
    const apiBase = getApiBase();
    return `${apiBase}/resumes/${id}/export/${format}`;
  },

  async createJob(data: { title: string; company?: string; raw_text: string }) {
    const apiBase = getApiBase();
    try {
      const res = await fetch(`${apiBase}/jobs/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) return res.json();
    } catch {}
    return { id: 1, ...data };
  },

  async listJobs() {
    const apiBase = getApiBase();
    try {
      const res = await fetch(`${apiBase}/jobs/`);
      if (res.ok) return res.json();
    } catch {}
    return [];
  },

  async runAudit(payload: { resume_id: number; job_id?: number; job_text?: string; locale?: Locale }): Promise<{ result: AuditResult; raw_ats_view: string; untangled_view?: string; engine?: string }> {
    const apiBase = getApiBase();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(`${apiBase}/audit/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (res.ok) return res.json();
    } catch {
      console.warn("Calculando auditoría en motor cliente local.");
    }

    const found = getLocalResumes().find((r) => r.id === payload.resume_id);
    if (!found) {
      throw new Error(`Resume ${payload.resume_id} not found locally and backend is unavailable.`);
    }
    const outcome = standaloneAudit(found, payload.job_text || "", payload.locale ?? currentLocale());
    recordLocalAnalysis({
      id: Date.now(),
      resume_id: found.id,
      resume_title: found.title,
      job_id: null,
      overall_score: outcome.result.overall_score,
      created_at: new Date().toISOString(),
    });
    return { ...outcome, engine: "standalone" as const } as unknown as { result: AuditResult; raw_ats_view: string; untangled_view?: string; engine?: string };
  },

  async autoFix(resume_id: number, job_text?: string, locale?: Locale): Promise<{ new_resume_id: number; perfected_score: AuditResult; raw_ats_view: string; untangled_view: string; warnings?: string[] }> {
    const apiBase = getApiBase();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const res = await fetch(`${apiBase}/audit/auto-fix`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume_id, job_text, locale: locale ?? currentLocale() }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (res.ok) return res.json();
    } catch {
      console.warn("Ejecutando auto-fix en motor cliente local.");
    }

    const found = getLocalResumes().find((r) => r.id === resume_id);
    if (!found) {
      throw new Error(`Resume ${resume_id} not found locally and backend is unavailable.`);
    }
    return standaloneAutoFix(found, job_text || "", locale ?? currentLocale()) as unknown as { new_resume_id: number; perfected_score: AuditResult; raw_ats_view: string; untangled_view: string; warnings?: string[] };
  },

  async rewriteBullet(bullet: string, role_context?: string, target_keywords?: string[], provider?: string, locale?: Locale) {
    if (provider === "local" || (isLocalLlmEnabled() && provider !== "gemini")) {
      try {
        const [{ buildBulletPrompt }, { localRewriteBullet }] = await Promise.all([
          import("./localLlm/prompts"),
          import("./localLlm/engine"),
        ]);
        const local = await localRewriteBullet(
          buildBulletPrompt(bullet, role_context, target_keywords, locale ?? currentLocale()),
          bullet,
          target_keywords,
          getLocalModelId()
        );
        if (!(local as { fallback?: boolean; localAttempted?: boolean }).localAttempted) return local;
        // localAttempted + fallback => model unavailable: keep trying backend below
        if (!(local as { fallback?: boolean }).fallback) return local;
      } catch {
      }
    }
    const apiBase = getApiBase();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(`${apiBase}/audit/rewrite-bullet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bullet, role_context, target_keywords, locale: locale ?? currentLocale() }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) return res.json();
    } catch {}

    // Truthful deterministic fallback: improve wording only, add NO metrics.
    const cleaned = bullet.trim().replace(/\.*$/, "");
    return {
      original: bullet,
      improved_star: cleaned,
      formula_breakdown: {
        action_verb: cleaned.split(/\s+/)[0] ?? "",
        accomplishment_x: cleaned,
        measurement_y: "[missing metric — add one only if you can verify it]",
        method_z: "as described in the original",
      },
      why_ats_loves_it: "Clearer structure; no facts or metrics added (offline fallback).",
      fallback: true,
    };
  },

  async optimizeSummary(current_summary: string, job_text: string, key_skills?: string[], provider?: string, locale?: Locale) {
    if (provider === "local" || (isLocalLlmEnabled() && provider !== "gemini")) {
      try {
        const [{ buildSummaryPrompt }, { localOptimizeSummary }] = await Promise.all([
          import("./localLlm/prompts"),
          import("./localLlm/engine"),
        ]);
        const local = await localOptimizeSummary(
          buildSummaryPrompt(current_summary, job_text, key_skills, locale ?? currentLocale()),
          current_summary,
          key_skills,
          getLocalModelId()
        );
        if (!(local as { fallback?: boolean }).fallback) return local;
      } catch {
      }
    }
    const apiBase = getApiBase();
    try {
      const res = await fetch(`${apiBase}/audit/optimize-summary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current_summary, job_text, key_skills, locale: locale ?? currentLocale() })
      });
      if (res.ok) return res.json();
    } catch {}

    return {
      tailored_summary: current_summary || "Professional summary not provided in source.",
      keywords_included: (key_skills || []).slice(0, 3),
      tips: ["Backend unavailable: connect to use LLM drafting. No content was invented."],
      fallback: true,
    };
  },

  async askAssistant(question: string, context: { resumeText?: string; jobText?: string; auditSummary?: string; provider?: string; locale?: Locale }) {
    if ((context.provider ?? (isLocalLlmEnabled() ? "local" : "heuristic")) === "local") {
      try {
        const [{ buildAssistantPrompt }, { localChat }] = await Promise.all([
          import("./localLlm/prompts"),
          import("./localLlm/engine"),
        ]);
        const prompt = buildAssistantPrompt(
          question,
          context.resumeText ?? "",
          context.jobText ?? "",
          context.auditSummary ?? "",
          context.locale ?? currentLocale()
        );
        const res = await localChat(prompt, getLocalModelId());
        return { answer: res.text, engine: res.engine, fallback: res.fallback, model: getLocalModelId() };
      } catch {
        // fall through to the grounded heuristic answer below
      }
    }
    // The backend does expose an assistant endpoint, but this client never calls it:
    // return a grounded heuristic answer instead.
    const tips: string[] = [];
    if (context.auditSummary) tips.push(context.auditSummary.slice(0, 800));
    if (context.jobText) tips.push("Compara tus viñetas con la oferta y añade solo keywords que ya puedas acreditar.");
    return {
      answer:
        "Asistente local no disponible y el backend no expone chat general. " +
        "Activa el modelo local (Qwen3-1.7B, WebGPU) en Ajustes para respuestas en el dispositivo. " +
        tips.join(" "),
      engine: "heuristic",
      fallback: true,
    };
  },

  async getSettings() {
    const apiBase = getApiBase();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const res = await fetch(`${apiBase}/settings/`, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) return res.json();
    } catch {}

    const key = typeof window !== "undefined" ? localStorage.getItem("ats_gemini_key") : null;
    // Never expose key material to callers: configured flag only.
    return {
      gemini_api_key_configured: Boolean(key),
      gemini_api_key_masked: null,
      openai_api_key_configured: false,
      openai_api_key_masked: null,
      default_provider: "gemini",
      local_enabled: isLocalLlmEnabled(),
      local_model_id: getLocalModelId(),
      security_note: "Browser-only mode: any key is stored in localStorage (XSS-readable). Prefer backend env mode.",
    };
  },

  async updateSettings(settings: { gemini_api_key?: string; default_provider?: string; api_url?: string; local_enabled?: boolean; local_model_id?: string }) {
    // Local-only preferences always persist locally: that save is real.
    if (typeof window !== "undefined") {
      if (settings.api_url) localStorage.setItem("ats_api_url", settings.api_url);
      if (typeof settings.local_enabled === "boolean")
        localStorage.setItem(LOCAL_ENABLED_KEY, settings.local_enabled ? "1" : "0");
      if (settings.local_model_id) localStorage.setItem(LOCAL_MODEL_KEY, settings.local_model_id);
    }

    const apiBase = getApiBase();
    let res: Response | null = null;
    try {
      res = await fetch(`${apiBase}/settings/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
    } catch {
      res = null; // no backend reachable: standalone/offline mode
    }
    if (res?.ok) return res.json();
    if (res) {
      // The backend answered and rejected the save: surface it, never fake success.
      let detail = `HTTP ${res.status}`;
      try {
        const body = await res.json();
        if (typeof body?.detail === "string") detail = body.detail;
      } catch {}
      throw new Error(detail);
    }
    // Standalone mode: the local save is the real save.
    if (typeof window !== "undefined" && settings.gemini_api_key) {
      localStorage.setItem("ats_gemini_key", settings.gemini_api_key);
    }
    return { status: "success", mode: "local" };
  },

  // Real deletion (audit X-17), same honesty rule as updateSettings: an
  // HTTP error from the backend surfaces; only a network failure means
  // standalone mode, where the local deletion is the real deletion.
  async deleteWithFallback(url: string, localDelete: () => void) {
    let res: Response | null = null;
    try {
      res = await fetch(url, { method: "DELETE" });
    } catch {
      res = null;
    }
    if (res?.ok) return res.json();
    if (res) {
      let detail = `HTTP ${res.status}`;
      try {
        const body = await res.json();
        if (typeof body?.detail === "string") detail = body.detail;
      } catch {}
      throw new Error(detail);
    }
    localDelete();
    return { status: "deleted", mode: "local" };
  },

  async listAnalyses(): Promise<AnalysisSummary[]> {
    const apiBase = getApiBase();
    try {
      const res = await fetch(`${apiBase}/audit/analyses`, {
        signal: AbortSignal.timeout(2000),
      });
      if (res.ok) return res.json();
    } catch {}
    return getLocalAnalyses();
  },

  async deleteAnalysis(id: number) {
    return this.deleteWithFallback(`${getApiBase()}/audit/analyses/${id}`, () => {
      saveLocalAnalyses(getLocalAnalyses().filter((a) => a.id !== id));
    });
  },

  async deleteResume(id: number) {
    return this.deleteWithFallback(`${getApiBase()}/resumes/${id}`, () => {
      saveLocalResumes(getLocalResumes().filter((r) => r.id !== id));
      saveLocalAnalyses(getLocalAnalyses().filter((a) => a.resume_id !== id));
    });
  },

  async wipeAllData() {
    return this.deleteWithFallback(`${getApiBase()}/settings/data`, () => {
      saveLocalResumes([]);
      saveLocalAnalyses([]);
    });
  }
};
