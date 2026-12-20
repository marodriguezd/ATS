import React, { useState, useEffect } from "react";
import {
  UploadCloud,
  FileCheck2,
  Briefcase,
  AlertCircle,
  Download,
  Target,
  Sparkles,
  Layers,
  FileText,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Wand2,
  CheckCircle2,
  Code2,
  Smartphone,
  Trash2,
} from "lucide-react";
import { api, AnalysisSummary, AuditResult } from "@/lib/api";
import { downloadClientPdf, downloadClientDocx, downloadClientTxt } from "@/lib/clientExporter";
import { ScoreGauge } from "./ScoreGauge";
import { RawAtsView } from "./RawAtsView";
import { StarOptimizer } from "./StarOptimizer";
import { AssistantView } from "./AssistantView";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { demoContent } from "@/lib/i18n/demo";
import { engineMessages } from "@/lib/i18n/engineMessages";

export const AuditView: React.FC = () => {
  const { t, locale } = useI18n();
  const demo = demoContent[locale];
  const [file, setFile] = useState<File | null>(null);
  const [jobText, setJobText] = useState(demoContent.es.jobTemplates[0].text);
  const [resumeId, setResumeId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [rawAtsView, setRawAtsView] = useState<string>("");
  const [untangledView, setUntangledView] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"overview" | "keywords" | "raw" | "star" | "assistant">("overview");
  const [savedResumes, setSavedResumes] = useState<{ id: number; title: string; file_type: string }[]>([]);
  const [isAutoFixing, setIsAutoFixing] = useState(false);
  const [autoFixSuccess, setAutoFixSuccess] = useState(false);

  const handleAutoFix = async () => {
    if (!resumeId) return;
    setIsAutoFixing(true);
    try {
      const fixRes = await api.autoFix(resumeId, jobText, locale);
      setResumeId(fixRes.new_resume_id);
      setAuditResult(fixRes.perfected_score);
      setRawAtsView(fixRes.raw_ats_view);
      setUntangledView(fixRes.raw_ats_view);
      setAutoFixSuccess(true);
      await fetchSavedResumes();
      setTimeout(() => setAutoFixSuccess(false), 5000);
    } catch (e) {
      console.error(e);
      alert(t.audit.autoFixError);
    } finally {
      setIsAutoFixing(false);
    }
  };

  const handleExport = async (format: "pdf" | "docx" | "txt") => {
    try {
      let currentResumeData: {
        raw_text?: string;
        parsed?: {
          full_name?: string;
          email?: string | null;
          phone?: string | null;
          location?: string | null;
          linkedin?: string | null;
          github?: string | null;
          summary?: string | null;
          sections?: Record<string, string | string[]>;
        };
      } | null = null;
      if (resumeId) {
        currentResumeData = await api.getResume(resumeId).catch(() => null);
      }

      const activeResumeTitle = savedResumes.find((r) => r.id === resumeId)?.title || "CV_ATS_Optimizado";

      const cleanRaw = (currentResumeData?.raw_text || untangledView || rawAtsView || "")
        .replace(/^===.*?===\n?/gm, "")
        .trim();

      const exportPayload = {
        title: activeResumeTitle,
        full_name: currentResumeData?.parsed?.full_name || activeResumeTitle.replace(/\.[^/.]+$/, ""),
        email: currentResumeData?.parsed?.email || null,
        phone: currentResumeData?.parsed?.phone || null,
        location: currentResumeData?.parsed?.location || null,
        linkedin: currentResumeData?.parsed?.linkedin || null,
        github: currentResumeData?.parsed?.github || null,
        summary: currentResumeData?.parsed?.summary || null,
        sections: currentResumeData?.parsed?.sections || undefined,
        raw_text: cleanRaw
      };

      if (format === "pdf") {
        downloadClientPdf(exportPayload);
      } else if (format === "docx") {
        await downloadClientDocx(exportPayload);
      } else {
        downloadClientTxt(exportPayload);
      }
    } catch (e) {
      console.error(e);
      alert(t.audit.exportError);
    }
  };

  const fetchSavedResumes = async () => {
    try {
      const list = await api.listResumes();
      setSavedResumes(list);
    } catch (e) {
      console.error(e);
    }
  };

  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);

  const fetchAnalyses = async () => {
    try {
      setAnalyses(await api.listAnalyses());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .listResumes()
      .then((list) => {
        if (!cancelled) setSavedResumes(list);
      })
      .catch((e) => console.error(e));
    api
      .listAnalyses()
      .then((rows) => {
        if (!cancelled) setAnalyses(rows);
      })
      .catch((e) => console.error(e));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!auditResult) return;
    let cancelled = false;
    api
      .listAnalyses()
      .then((rows) => {
        if (!cancelled) setAnalyses(rows);
      })
      .catch((e) => console.error(e));
    return () => {
      cancelled = true;
    };
  }, [auditResult]);

  const handleDeleteResume = async () => {
    if (!resumeId) return;
    if (!window.confirm(t.audit.deleteResumeConfirm)) return;
    try {
      await api.deleteResume(resumeId);
      setResumeId(null);
      setAuditResult(null);
      await fetchSavedResumes();
      await fetchAnalyses();
    } catch (e) {
      console.error(e);
      alert(t.audit.deleteError);
    }
  };

  const handleDeleteAnalysis = async (id: number) => {
    try {
      await api.deleteAnalysis(id);
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
    } catch (e) {
      console.error(e);
      alert(t.audit.deleteError);
    }
  };

  const handleWipeAll = async () => {
    if (!window.confirm(t.audit.wipeConfirm)) return;
    try {
      await api.wipeAllData();
      setResumeId(null);
      setAuditResult(null);
      await fetchSavedResumes();
      await fetchAnalyses();
    } catch (e) {
      console.error(e);
      alert(t.audit.deleteError);
    }
  };

  const handleSelectSaved = async (id: number) => {
    setResumeId(id);
    setIsLoading(true);
    try {
      const auditRes = await api.runAudit({
        resume_id: id,
        job_text: jobText,
        locale,
      });
      setAuditResult(auditRes.result);
      setRawAtsView(auditRes.raw_ats_view);
    } catch (err) {
      console.error(err);
      alert(t.audit.auditSelectedError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSample = async () => {
    setIsLoading(true);
    try {
      const blob = new Blob([demo.sampleCvText], { type: "text/plain" });
      const sampleFile = new File([blob], "Carlos_Mendoza_CV.txt", { type: "text/plain" });
      setFile(sampleFile);
      const uploadRes = await api.uploadResume(sampleFile, "Carlos_Mendoza_CV");
      setResumeId(uploadRes.id);

      const auditRes = await api.runAudit({
        resume_id: uploadRes.id,
        job_text: jobText,
        locale,
      });
      setAuditResult(auditRes.result);
      setRawAtsView(auditRes.raw_ats_view);
    } catch (e) {
      console.error(e);
      alert(t.audit.sampleError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSpecificSample = async (searchPattern: string, targetJobIndex: number) => {
    setIsLoading(true);
    try {
      let candidate = savedResumes.find((r) =>
        r.title.toLowerCase().includes(searchPattern.toLowerCase())
      );

      if (!candidate && searchPattern.toLowerCase() === "carlos") {
        const blob = new Blob([demo.sampleCvText], { type: "text/plain" });
        const sampleFile = new File([blob], "Carlos_Mendoza_CV.txt", { type: "text/plain" });
        setFile(sampleFile);
        const uploadRes = await api.uploadResume(sampleFile, "Carlos_Mendoza_CV");
        candidate = { id: uploadRes.id, title: uploadRes.title, file_type: uploadRes.file_type || "txt" };
        await fetchSavedResumes();
      }

      if (candidate) {
        setResumeId(candidate.id);
        const job = demo.jobTemplates[targetJobIndex]?.text || jobText;
        setJobText(job);
        const auditRes = await api.runAudit({
          resume_id: candidate.id,
          job_text: job,
          locale,
        });
        setAuditResult(auditRes.result);
        setRawAtsView(auditRes.raw_ats_view);
      } else {
        alert(t.audit.savedNotFound(searchPattern));
      }
    } catch (e) {
      console.error(e);
      alert(t.audit.specificSampleError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setIsLoading(true);
      try {
        const uploadRes = await api.uploadResume(selected);
        setResumeId(uploadRes.id);

        const auditRes = await api.runAudit({
          resume_id: uploadRes.id,
          job_text: jobText,
        locale,
        });
        setAuditResult(auditRes.result);
        setRawAtsView(auditRes.raw_ats_view);
        await fetchSavedResumes();
      } catch (err) {
        console.error(err);
        alert(t.audit.uploadError);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleRunAuditAgain = async () => {
    if (!resumeId) return;
    setIsLoading(true);
    try {
      const auditRes = await api.runAudit({
        resume_id: resumeId,
        job_text: jobText,
        locale,
      });
      setAuditResult(auditRes.result);
      setRawAtsView(auditRes.raw_ats_view);
    } catch (err) {
      console.error(err);
      alert(t.audit.recalcError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-surface text-foreground rounded-2xl p-6 shadow-sm border border-outline/25 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="bg-primary-container text-on-primary-container text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t.audit.heroBadge}
            </span>
            <span className="bg-primary-container text-on-primary-container text-[11px] px-2 py-0.5 rounded-full border border-primary/30 hidden sm:inline-block">
              {t.audit.heroBadge2}
            </span>
          </div>
          <h2 className="text-xl font-bold mt-1.5">
            {t.audit.heroTitle}
          </h2>
          <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
            {t.audit.heroSubtitle}
          </p>
        </div>

        <div className="flex flex-col gap-2 shrink-0 w-full xl:w-auto">
          <div className="text-[11px] font-semibold text-on-primary-container uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-secondary" />
            <span>{t.audit.quickLoad}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => handleLoadSpecificSample("Alejandro", 0)}
              disabled={isLoading}
              className="bg-primary-container/90 hover:bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1.5 rounded-lg border border-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="Alejandro Navarro - Backend Java & Spring Boot Junior"
            >
              <Code2 className="w-3.5 h-3.5 text-secondary" />
              <span>DAM: Java / Spring</span>
            </button>
            <button
              onClick={() => handleLoadSpecificSample("Laura", 1)}
              disabled={isLoading}
              className="bg-primary-container/90 hover:bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1.5 rounded-lg border border-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="Laura Gómez - Desarrolladora Mobile & Android Junior"
            >
              <Smartphone className="w-3.5 h-3.5 text-secondary" />
              <span>DAM: Android / Kotlin</span>
            </button>
            <button
              onClick={() => handleLoadSpecificSample("David", 2)}
              disabled={isLoading}
              className="bg-primary-container/90 hover:bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1.5 rounded-lg border border-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="David Morales - Fullstack Junior Python & React"
            >
              <Layers className="w-3.5 h-3.5 text-secondary" />
              <span>DAM/DAW: Fullstack</span>
            </button>
            <button
              onClick={() => handleLoadSpecificSample("Miguel", 3)}
              disabled={isLoading}
              className="bg-primary-container/90 hover:bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1.5 rounded-lg border border-primary/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="CV Real de Miguel Ángel Rodríguez"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-secondary" />
              <span>CV Miguel Ángel</span>
            </button>
            <button
              onClick={() => handleLoadSpecificSample("Carlos", 4)}
              disabled={isLoading}
              className="bg-surface hover:bg-muted text-on-primary-container text-xs font-bold px-3 py-1.5 rounded-lg transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              title="Carlos Mendoza - Senior Backend"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>Senior Backend</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-surface border border-outline/40 rounded-2xl p-4 shadow-xs">
            <label className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2 mb-2">
              <UploadCloud className="w-4 h-4 text-primary" />
              <span>{t.audit.uploadTitle}</span>
            </label>

            {savedResumes.length > 0 && (
              <div className="mb-3">
                <label htmlFor="audit-saved-resume" className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  {t.audit.savedLabel}
                </label>
                <select
                  id="audit-saved-resume"
                  value={resumeId || ""}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    if (id) handleSelectSaved(id);
                  }}
                  className="w-full text-xs p-2 bg-muted border border-outline/60 rounded-lg text-foreground font-medium cursor-pointer"
                >
                  <option value="">{t.audit.selectPlaceholder}</option>
                  {savedResumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.file_type.toUpperCase()})
                    </option>
                  ))}
                </select>
                {resumeId !== null && (
                  <button
                    type="button"
                    onClick={handleDeleteResume}
                    className="mt-2 inline-flex items-center gap-x-1 text-[11px] font-semibold text-error hover:text-on-error-container cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.audit.deleteResume}</span>
                  </button>
                )}
              </div>
            )}

            <div className="relative border-2 border-dashed border-outline/40 hover:border-primary rounded-xl p-5 text-center transition-colors bg-muted/50">
              <input
                aria-label={t.audit.uploadTitle}
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <FileCheck2 className="w-7 h-7 text-muted-foreground/70 mx-auto mb-1.5" />
              <div className="text-xs font-medium text-foreground/85">
                {file ? file.name : t.audit.dropText}
              </div>
              <div className="text-[10px] text-muted-foreground/70 mt-1">
                {t.audit.dropHint}
              </div>
            </div>
          </div>

          <div className="bg-surface border border-outline/40 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-foreground uppercase tracking-wide">
                {t.audit.historyTitle}
              </span>
              <button
                type="button"
                onClick={handleWipeAll}
                className="text-[11px] font-semibold text-error hover:text-on-error-container cursor-pointer"
              >
                {t.audit.wipeAll}
              </button>
            </div>
            {analyses.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">{t.audit.noHistory}</p>
            ) : (
              <ul className="divide-y divide-outline/25">
                {analyses.slice(0, 10).map((a) => (
                  <li key={a.id} className="flex items-center justify-between py-1.5">
                    <span className="text-[11px] text-foreground/85 truncate mr-2">
                      {a.resume_title || `#${a.resume_id}`}
                      <span className="text-muted-foreground/70">
                        {" "}
                        · {a.overall_score}/100
                        {a.created_at ? ` · ${a.created_at.slice(0, 10)}` : ""}
                      </span>
                    </span>
                    <button
                      type="button"
                      title={t.audit.deleteAnalysis}
                      aria-label={t.audit.deleteAnalysis}
                      onClick={() => handleDeleteAnalysis(a.id)}
                      className="text-muted-foreground/70 hover:text-error cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-surface border border-outline/40 rounded-2xl p-4 shadow-xs flex flex-col gap-2">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="audit-job-text" className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
                  <Briefcase className="w-4 h-4 text-primary" />
                  <span>{t.audit.jobTitle}</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-1 mb-2">
                {demo.jobTemplates.map((tpl, i) => {
                  const isActive = jobText === tpl.text;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setJobText(tpl.text)}
                      className={`text-[10px] px-2 py-1 rounded-md transition-all font-medium border cursor-pointer ${
                        isActive
                          ? "bg-primary text-on-primary border-primary font-bold shadow-xs"
                          : "bg-muted hover:bg-primary-container/45 text-foreground/85 hover:text-on-primary-container border-outline/40"
                      }`}
                    >
                      {tpl.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              id="audit-job-text"
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              placeholder={t.audit.jobPlaceholder}
              rows={8}
              className="w-full text-xs p-3 border border-outline/60 rounded-xl focus:ring-2 focus:ring-primary focus:outline-hidden leading-relaxed"
            />

            <button
              onClick={handleRunAuditAgain}
              disabled={isLoading || !resumeId}
              className="w-full bg-primary hover:bg-primary/85 text-on-primary font-bold py-2.5 px-4 rounded-xl text-xs transition-colors shadow-xs flex items-center justify-center gap-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <span>{t.audit.auditing}</span>
              ) : (
                <>
                  <Target className="w-4 h-4" />
                  <span>{t.audit.auditButton}</span>
                </>
              )}
            </button>
          </div>

          {resumeId && (
            <div className="bg-surface border border-outline/40 rounded-2xl p-4 shadow-xs flex flex-col gap-2">
              <label className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
                <Download className="w-4 h-4 text-primary" />
                <span>{t.audit.exportTitle}</span>
              </label>
              <p className="text-[11px] text-muted-foreground leading-snug">
                {t.audit.exportDesc}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  onClick={() => handleExport("pdf")}
                  className="text-center bg-surface-high hover:bg-surface-highest text-white text-[11px] font-bold py-2 px-2 rounded-lg transition-colors shadow-2xs cursor-pointer"
                >
                  PDF 1-Col
                </button>
                <button
                  onClick={() => handleExport("docx")}
                  className="text-center bg-secondary hover:bg-secondary/85 text-on-secondary text-[11px] font-bold py-2 px-2 rounded-lg transition-colors shadow-2xs cursor-pointer"
                >
                  Word DOCX
                </button>
                <button
                  onClick={() => handleExport("txt")}
                  className="text-center bg-muted hover:bg-surface-highest text-foreground text-[11px] font-bold py-2 px-2 rounded-lg transition-colors border border-outline/60 cursor-pointer"
                >
                  {t.audit.plainText}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4">
          {auditResult ? (
            <>
              <ScoreGauge
                score={auditResult.overall_score}
                breakdown={auditResult.breakdown}
              />

              <div className="bg-gradient-to-r from-primary-container via-primary-container to-secondary-container text-white p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 border border-primary/40">
                <div className="flex items-center gap-x-3.5">
                  <div className="bg-foreground/20 p-2.5 rounded-xl shrink-0">
                    <Sparkles className="w-6 h-6 text-tertiary" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-on-primary-container">
                      {t.audit.oneClick}
                    </div>
                    <div className="text-sm font-bold mt-0.5">
                      {auditResult.overall_score >= 80
                        ? t.audit.lowRisk
                        : t.audit.normalizeQ}
                    </div>
                    <div className="text-xs text-on-primary-container/90 mt-0.5">
                      {t.audit.autoFixDesc}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleAutoFix}
                  disabled={isAutoFixing}
                  className="shrink-0 bg-surface hover:bg-primary-container/45 text-on-primary-container font-extrabold text-xs py-2.5 px-4 rounded-xl transition-all shadow-xs flex items-center gap-x-2 disabled:opacity-50 cursor-pointer"
                >
                  <Wand2 className="w-4 h-4 text-primary" />
                  <span>{isAutoFixing ? t.audit.fixing : t.audit.convert}</span>
                </button>
              </div>

              {autoFixSuccess && (
                <div role="status" className="p-3 bg-primary-container border border-primary/30 rounded-xl text-xs text-on-primary-container font-bold flex items-center gap-x-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>{t.audit.autoFixSuccess}</span>
                </div>
              )}

              <div className="bg-surface text-foreground p-3.5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs border border-primary/40">
                <div className="flex items-center gap-x-2 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  <span>{t.audit.downloadThis}</span>
                </div>
                <div className="flex items-center gap-x-2 w-full sm:w-auto">
                  <button
                    onClick={() => handleExport("pdf")}
                    className="flex-1 sm:flex-none bg-surface hover:bg-muted text-on-primary-container text-xs font-bold py-2 px-3.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-x-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-primary" />
                    <span>{t.audit.downloadPdf}</span>
                  </button>
                  <button
                    onClick={() => handleExport("docx")}
                    className="flex-1 sm:flex-none bg-primary-container hover:bg-primary-container/80 text-on-primary-container text-xs font-semibold py-2 px-3 rounded-xl border border-primary/40 transition-all flex items-center justify-center gap-x-1.5 cursor-pointer"
                  >
                    <span>Word (.docx)</span>
                  </button>
                  <button
                    onClick={() => handleExport("txt")}
                    className="flex-1 sm:flex-none bg-primary-container hover:bg-primary-container/80 text-on-primary-container text-xs font-semibold py-2 px-3 rounded-xl border border-primary/40 transition-all flex items-center justify-center gap-x-1.5 cursor-pointer"
                  >
                    <span>{t.audit.plainText}</span>
                  </button>
                </div>
              </div>

              <div className="flex gap-x-2 bg-muted p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`flex items-center gap-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "overview"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{t.audit.tabOverview}</span>
                </button>

                <button
                  onClick={() => setActiveTab("keywords")}
                  className={`flex items-center gap-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "keywords"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>{t.audit.tabKeywords(auditResult.keyword_details.coverage_pct)}</span>
                </button>

                <button
                  onClick={() => setActiveTab("raw")}
                  className={`flex items-center gap-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "raw"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{t.audit.tabRaw}</span>
                </button>

                <button
                  onClick={() => setActiveTab("star")}
                  className={`flex items-center gap-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "star"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-tertiary" />
                  <span>{t.audit.tabStar}</span>
                </button>

                <button
                  onClick={() => setActiveTab("assistant")}
                  className={`flex items-center gap-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "assistant"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 text-primary" />
                  <span>{t.audit.tabAssistant}</span>
                </button>
              </div>

              {activeTab === "overview" && (
                <div className="flex flex-col gap-4">
                  <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs">
                    <h3 className="text-xs font-bold text-foreground uppercase tracking-wide mb-3 flex items-center gap-x-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span>{t.audit.priorityTitle}</span>
                    </h3>
                    <div className="flex flex-col gap-2.5">
                      {auditResult.priority_recommendations.map((rec, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-x-3 p-3 rounded-xl bg-muted border border-outline/40 text-xs"
                        >
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 uppercase tracking-wider ${
                              rec.priority === engineMessages(locale).recommendations.priority_high ||
                              rec.priority === engineMessages(locale).recommendations.priority_critical
                                ? "bg-error-container text-on-error-container"
                                : "bg-tertiary-container text-on-tertiary-container"
                            }`}
                          >
                            {rec.priority}
                          </span>
                          <div>
                            <span className="font-bold text-foreground">{rec.category}: </span>
                            <span className="text-muted-foreground">{rec.action}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs">
                    <h3 className="text-xs font-bold text-foreground uppercase tracking-wide mb-3 flex items-center gap-x-2">
                      <Layers className="w-4 h-4 text-primary" />
                      <span>{t.audit.structureTitle}</span>
                    </h3>
                    {auditResult.formatting_issues.length === 0 ? (
                      <div className="p-3 bg-primary-container/45 border border-primary/30 rounded-xl text-xs text-on-primary-container flex items-center gap-x-2 font-medium">
                        <CheckCircle className="w-4 h-4 text-primary" />
                        <span>{t.audit.noIssues}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {auditResult.formatting_issues.map((iss, idx) => (
                          <div
                            key={idx}
                            className={`p-3 rounded-xl border flex items-start gap-x-2.5 text-xs ${
                              iss.severity === "high"
                                ? "bg-error-container/50 border-error/30 text-on-error-container"
                                : "bg-tertiary-container/50 border-tertiary/30 text-on-tertiary-container"
                            }`}
                          >
                            {iss.severity === "high" ? (
                              <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-tertiary shrink-0 mt-0.5" />
                            )}
                            <div>{iss.message}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "keywords" && (
                <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs flex flex-col gap-6">
                  {(auditResult.keyword_details.in_experience || []).length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold text-on-primary-container uppercase tracking-wide flex items-center gap-x-1.5 mb-2">
                        <CheckCircle className="w-4 h-4 text-primary" />
                        <span>{t.audit.inExperienceTitle}</span>
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {(auditResult.keyword_details.in_experience || []).map((kw: string, i: number) => (
                          <span
                            key={i}
                            className="bg-primary-container border border-primary/30 text-on-primary-container text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-x-1"
                          >
                            <span>✓</span>
                            <span>{kw}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-1.5 mb-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      <span>{t.audit.allKeywordsTitle(auditResult.keyword_details.matched_keywords.length)}</span>
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {auditResult.keyword_details.matched_keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="bg-primary-container/45 border border-primary/30 text-on-primary-container text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-x-1"
                        >
                          <span>✓</span>
                          <span>{kw}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-outline/25 pt-4">
                    <h3 className="text-xs font-bold text-on-error-container uppercase tracking-wide flex items-center gap-x-1.5 mb-2">
                      <XCircle className="w-4 h-4 text-error" />
                      <span>{t.audit.missingTitle(auditResult.keyword_details.missing_keywords.length)}</span>
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      {t.audit.missingDesc}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {auditResult.keyword_details.missing_keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="bg-error-container/50 border border-error/30 text-on-error-container text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-x-1"
                        >
                          <span>+</span>
                          <span>{kw}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "raw" && (
                <RawAtsView
                  rawText={rawAtsView}
                  untangledText={untangledView || rawAtsView}
                  isMultiColumn={auditResult.formatting_issues.some((i) => i.type === "multi_column_detected")}
                  hasTables={auditResult.formatting_issues.some((i) => i.type === "table_detected")}
                />
              )}

              {activeTab === "star" && (
                <StarOptimizer
                  weakBullets={auditResult.impact_details.weak_bullets_examples}
                  missingKeywords={auditResult.keyword_details.missing_keywords}
                  jobDescription={jobText}
                />
              )}

              {activeTab === "assistant" && (
                <AssistantView
                  resumeText={rawAtsView || untangledView}
                  jobText={jobText}
                  auditResult={auditResult}
                />
              )}
            </>
          ) : (
            /* Empty State */
            <div className="bg-surface border border-outline/40 rounded-2xl p-12 text-center shadow-xs flex flex-col items-center justify-center min-h-[420px]">
              <div className="bg-primary-container/45 text-primary p-4 rounded-full mb-3">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                {t.audit.emptyTitle}
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-5">
                {t.audit.emptyDesc1}{t.audit.emptyDescButton}{t.audit.emptyDesc2}
              </p>
              <button
                onClick={handleLoadSample}
                className="bg-primary hover:bg-primary/85 text-on-primary text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-xs"
              >
                {t.audit.loadSample}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
