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
import { toast } from "sonner";
import { api, AnalysisSummary, AuditResult } from "@/lib/api";
import { downloadClientPdf, downloadClientDocx, downloadClientTxt } from "@/lib/clientExporter";
import { ScoreGauge } from "./ScoreGauge";
import { RawAtsView } from "./RawAtsView";
import { StarOptimizer } from "./StarOptimizer";
import { AssistantView } from "./AssistantView";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { demoContent } from "@/lib/i18n/demo";
import { engineMessages } from "@/lib/i18n/engineMessages";
import { Alert } from "@/components/ui/alert";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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
      toast.error(t.audit.autoFixError);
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
      toast.error(t.audit.exportError);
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
    try {
      await api.deleteResume(resumeId);
      setResumeId(null);
      setAuditResult(null);
      await fetchSavedResumes();
      await fetchAnalyses();
    } catch (e) {
      console.error(e);
      toast.error(t.audit.deleteError);
    }
  };

  const handleDeleteAnalysis = async (id: number) => {
    try {
      await api.deleteAnalysis(id);
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
    } catch (e) {
      console.error(e);
      toast.error(t.audit.deleteError);
    }
  };

  const handleWipeAll = async () => {
    try {
      await api.wipeAllData();
      setResumeId(null);
      setAuditResult(null);
      await fetchSavedResumes();
      await fetchAnalyses();
    } catch (e) {
      console.error(e);
      toast.error(t.audit.deleteError);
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
      toast.error(t.audit.auditSelectedError);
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
      toast.error(t.audit.sampleError);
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
        toast.error(t.audit.savedNotFound(searchPattern));
      }
    } catch (e) {
      console.error(e);
      toast.error(t.audit.specificSampleError);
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
        toast.error(t.audit.uploadError);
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
      toast.error(t.audit.recalcError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-6 shadow-sm border-outline/25 flex-col xl:flex-row items-start xl:items-center justify-between gap-5">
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
            <Button
              variant="ghost"
              onClick={() => handleLoadSpecificSample("Alejandro", 0)}
              disabled={isLoading}
              className="h-auto has-[>svg]:px-3 bg-primary-container/90 hover:bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1.5 rounded-lg border border-primary/40 shadow-xs gap-1.5"
              title="Alejandro Navarro - Backend Java & Spring Boot Junior"
            >
              <Code2 className="size-3.5 text-secondary" />
              <span>DAM: Java / Spring</span>
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleLoadSpecificSample("Laura", 1)}
              disabled={isLoading}
              className="h-auto has-[>svg]:px-3 bg-primary-container/90 hover:bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1.5 rounded-lg border border-primary/40 shadow-xs gap-1.5"
              title="Laura Gómez - Desarrolladora Mobile & Android Junior"
            >
              <Smartphone className="size-3.5 text-secondary" />
              <span>DAM: Android / Kotlin</span>
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleLoadSpecificSample("David", 2)}
              disabled={isLoading}
              className="h-auto has-[>svg]:px-3 bg-primary-container/90 hover:bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1.5 rounded-lg border border-primary/40 shadow-xs gap-1.5"
              title="David Morales - Fullstack Junior Python & React"
            >
              <Layers className="size-3.5 text-secondary" />
              <span>DAM/DAW: Fullstack</span>
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleLoadSpecificSample("Miguel", 3)}
              disabled={isLoading}
              className="h-auto has-[>svg]:px-3 bg-primary-container/90 hover:bg-primary-container text-on-primary-container text-xs font-semibold px-3 py-1.5 rounded-lg border border-primary/40 shadow-xs gap-1.5"
              title="CV Real de Miguel Ángel Rodríguez"
            >
              <CheckCircle2 className="size-3.5 text-secondary" />
              <span>CV Miguel Ángel</span>
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleLoadSpecificSample("Carlos", 4)}
              disabled={isLoading}
              className="h-auto has-[>svg]:px-3 bg-surface hover:bg-muted text-on-primary-container text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs gap-1.5"
              title="Carlos Mendoza - Senior Backend"
            >
              <Sparkles className="size-3.5 text-primary" />
              <span>Senior Backend</span>
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Card className="p-4 gap-0">
            <Label className="text-xs font-bold text-foreground uppercase tracking-wide gap-x-2 mb-2">
              <UploadCloud className="w-4 h-4 text-primary" />
              <span>{t.audit.uploadTitle}</span>
            </Label>

            {savedResumes.length > 0 && (
              <Field className="mb-3 gap-1">
                <FieldLabel htmlFor="audit-saved-resume" className="text-[11px] font-semibold text-muted-foreground">
                  {t.audit.savedLabel}
                </FieldLabel>
                <Select
                  value={resumeId ? String(resumeId) : ""}
                  onValueChange={(v) => {
                    const id = Number(v);
                    if (id) handleSelectSaved(id);
                  }}
                >
                  <SelectTrigger
                    id="audit-saved-resume"
                    className="w-full h-auto text-xs px-2 py-2 bg-muted rounded-lg text-foreground font-medium cursor-pointer"
                  >
                    <SelectValue placeholder={t.audit.selectPlaceholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {savedResumes.map((r) => (
                      <SelectItem key={r.id} value={String(r.id)} className="text-xs">
                        {r.title} ({r.file_type.toUpperCase()})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {resumeId !== null && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        type="button"
                        variant="link"
                        className="h-auto p-0 mt-2 gap-x-1 text-[11px] font-semibold text-error hover:text-on-error-container hover:no-underline has-[>svg]:p-0"
                      >
                        <Trash2 className="size-3.5" />
                        <span>{t.audit.deleteResume}</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t.audit.deleteResume}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {t.audit.deleteResumeConfirm}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t.page.cancel}</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteResume}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/85"
                        >
                          {t.audit.deleteResume}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </Field>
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
          </Card>

          <Card className="p-4 gap-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-foreground uppercase tracking-wide">
                {t.audit.historyTitle}
              </span>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    className="h-auto p-0 has-[>svg]:p-0 bg-transparent hover:bg-transparent shadow-none rounded-none text-[11px] font-semibold text-error hover:text-on-error-container"
                  >
                    {t.audit.wipeAll}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t.audit.wipeAll}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t.audit.wipeConfirm}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t.page.cancel}</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleWipeAll}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/85"
                    >
                      {t.audit.wipeAll}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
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
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title={t.audit.deleteAnalysis}
                      aria-label={t.audit.deleteAnalysis}
                      onClick={() => handleDeleteAnalysis(a.id)}
                      className="size-auto h-auto p-0 rounded-none shadow-none text-muted-foreground/70 hover:text-error hover:bg-transparent shrink-0"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-4 gap-2">
            <Field className="gap-0">
              <div className="flex items-center justify-between mb-1.5">
                <FieldLabel htmlFor="audit-job-text" className="text-xs font-bold text-foreground uppercase tracking-wide gap-x-2">
                  <Briefcase className="w-4 h-4 text-primary" />
                  <span>{t.audit.jobTitle}</span>
                </FieldLabel>
              </div>

              <ToggleGroup
                type="single"
                value={String(demo.jobTemplates.findIndex((tpl) => tpl.text === jobText))}
                onValueChange={(v) => {
                  if (!v) return;
                  const tpl = demo.jobTemplates[Number(v)];
                  if (tpl) setJobText(tpl.text);
                }}
                className="flex-wrap justify-start gap-1 mb-2 w-full"
              >
                {demo.jobTemplates.map((tpl, i) => (
                  <ToggleGroupItem
                    key={i}
                    value={String(i)}
                    className="h-auto min-w-0 flex-none shrink-0 rounded-md px-2 py-1 text-[10px] font-medium border border-outline/40 bg-muted text-foreground/85 shadow-none first:rounded-l-md last:rounded-r-md data-[state=on]:bg-primary data-[state=on]:text-on-primary data-[state=on]:border-primary data-[state=on]:font-bold data-[state=on]:shadow-xs data-[state=on]:hover:bg-primary data-[state=on]:hover:text-on-primary"
                  >
                    {tpl.name}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>

            <Textarea
              id="audit-job-text"
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              placeholder={t.audit.jobPlaceholder}
              rows={8}
              className="field-sizing-fixed w-full text-xs p-3 shadow-none leading-relaxed"
            />

            <Button
              onClick={handleRunAuditAgain}
              disabled={isLoading || !resumeId}
              className="w-full h-auto py-2.5 px-4 has-[>svg]:px-4 text-xs font-bold gap-x-2"
            >
              {isLoading ? (
                <span>{t.audit.auditing}</span>
              ) : (
                <>
                  <Target className="w-4 h-4" />
                  <span>{t.audit.auditButton}</span>
                </>
              )}
            </Button>
          </Card>

          {resumeId && (
            <Card className="p-4 gap-2">
              <Label className="text-xs font-bold text-foreground uppercase tracking-wide gap-x-2">
                <Download className="w-4 h-4 text-primary" />
                <span>{t.audit.exportTitle}</span>
              </Label>
              <p className="text-[11px] text-muted-foreground leading-snug">
                {t.audit.exportDesc}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <Button
                  variant="ghost"
                  onClick={() => handleExport("pdf")}
                  className="h-auto w-full bg-surface-high hover:bg-surface-highest text-white text-[11px] font-bold py-2 px-2 has-[>svg]:px-2 rounded-lg shadow-2xs"
                >
                  PDF 1-Col
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => handleExport("docx")}
                  className="h-auto w-full hover:bg-secondary/85 text-[11px] font-bold py-2 px-2 has-[>svg]:px-2 rounded-lg shadow-2xs"
                >
                  Word DOCX
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => handleExport("txt")}
                  className="h-auto w-full bg-muted hover:bg-surface-highest text-foreground text-[11px] font-bold py-2 px-2 has-[>svg]:px-2 rounded-lg shadow-2xs border border-outline/60"
                >
                  {t.audit.plainText}
                </Button>
              </div>
            </Card>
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

                <Button
                  variant="ghost"
                  onClick={handleAutoFix}
                  disabled={isAutoFixing}
                  className="shrink-0 h-auto has-[>svg]:px-4 bg-surface hover:bg-primary-container/45 text-on-primary-container font-extrabold text-xs py-2.5 px-4 rounded-xl shadow-xs gap-x-2"
                >
                  <Wand2 className="w-4 h-4 text-primary" />
                  <span>{isAutoFixing ? t.audit.fixing : t.audit.convert}</span>
                </Button>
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
                  <Button
                    variant="ghost"
                    onClick={() => handleExport("pdf")}
                    className="flex-1 sm:flex-none h-auto has-[>svg]:px-3.5 bg-surface hover:bg-muted text-on-primary-container text-xs font-bold py-2 px-3.5 rounded-xl shadow-xs gap-x-1.5"
                  >
                    <Download className="size-3.5 text-primary" />
                    <span>{t.audit.downloadPdf}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleExport("docx")}
                    className="flex-1 sm:flex-none h-auto has-[>svg]:px-3 bg-primary-container hover:bg-primary-container/80 text-on-primary-container text-xs font-semibold py-2 px-3 rounded-xl border border-primary/40 gap-x-1.5"
                  >
                    <span>Word (.docx)</span>
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleExport("txt")}
                    className="flex-1 sm:flex-none h-auto has-[>svg]:px-3 bg-primary-container hover:bg-primary-container/80 text-on-primary-container text-xs font-semibold py-2 px-3 rounded-xl border border-primary/40 gap-x-1.5"
                  >
                    <span>{t.audit.plainText}</span>
                  </Button>
                </div>
              </div>

              <Tabs
                value={activeTab}
                onValueChange={(v) => setActiveTab(v as typeof activeTab)}
                className="gap-4"
              >
                <TabsList className="flex w-full h-auto justify-start gap-x-2 p-1">
                  <TabsTrigger
                    value="overview"
                    className="flex-none h-auto px-3 py-1.5 text-xs font-bold hover:text-foreground data-[state=active]:shadow-xs"
                  >
                    <AlertCircle className="size-3.5" />
                    <span>{t.audit.tabOverview}</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="keywords"
                    className="flex-none h-auto px-3 py-1.5 text-xs font-bold hover:text-foreground data-[state=active]:shadow-xs"
                  >
                    <Target className="size-3.5" />
                    <span>{t.audit.tabKeywords(auditResult.keyword_details.coverage_pct)}</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="raw"
                    className="flex-none h-auto px-3 py-1.5 text-xs font-bold hover:text-foreground data-[state=active]:shadow-xs"
                  >
                    <FileText className="size-3.5" />
                    <span>{t.audit.tabRaw}</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="star"
                    className="flex-none h-auto px-3 py-1.5 text-xs font-bold hover:text-foreground data-[state=active]:shadow-xs"
                  >
                    <Sparkles className="size-3.5 text-tertiary" />
                    <span>{t.audit.tabStar}</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="assistant"
                    className="flex-none h-auto px-3 py-1.5 text-xs font-bold hover:text-foreground data-[state=active]:shadow-xs"
                  >
                    <Briefcase className="size-3.5 text-primary" />
                    <span>{t.audit.tabAssistant}</span>
                  </TabsTrigger>
                </TabsList>

              <TabsContent value="overview">
                <div className="flex flex-col gap-4">
                  <Card className="p-5 gap-0">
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
                  </Card>

                  <Card className="p-5 gap-0">
                    <h3 className="text-xs font-bold text-foreground uppercase tracking-wide mb-3 flex items-center gap-x-2">
                      <Layers className="w-4 h-4 text-primary" />
                      <span>{t.audit.structureTitle}</span>
                    </h3>
                    {auditResult.formatting_issues.length === 0 ? (
                      <Alert className="flex items-center gap-x-2 p-3 text-xs font-medium [&>svg]:size-4 [&>svg]:translate-y-0">
                        <CheckCircle className="w-4 h-4 text-primary" />
                        <span>{t.audit.noIssues}</span>
                      </Alert>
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
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="keywords">
                <Card className="p-5 gap-6">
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
                </Card>
              </TabsContent>

              <TabsContent value="raw">
                <RawAtsView
                  rawText={rawAtsView}
                  untangledText={untangledView || rawAtsView}
                  isMultiColumn={auditResult.formatting_issues.some((i) => i.type === "multi_column_detected")}
                  hasTables={auditResult.formatting_issues.some((i) => i.type === "table_detected")}
                />
              </TabsContent>

              <TabsContent value="star">
                <StarOptimizer
                  weakBullets={auditResult.impact_details.weak_bullets_examples}
                  missingKeywords={auditResult.keyword_details.missing_keywords}
                  jobDescription={jobText}
                />
              </TabsContent>

              <TabsContent value="assistant">
                <AssistantView
                  resumeText={rawAtsView || untangledView}
                  jobText={jobText}
                  auditResult={auditResult}
                />
              </TabsContent>
              </Tabs>
            </>
          ) : (
            /* Empty State */
            <Card className="min-h-[420px] justify-center p-12">
              <Empty className="p-0">
                <EmptyHeader>
                  <EmptyMedia
                    variant="icon"
                    className="size-16 bg-primary-container/45 text-primary [&_svg]:size-8"
                  >
                    <Target />
                  </EmptyMedia>
                  <EmptyTitle className="text-base font-bold">
                    {t.audit.emptyTitle}
                  </EmptyTitle>
                  <EmptyDescription className="text-xs">
                    {t.audit.emptyDesc1}{t.audit.emptyDescButton}{t.audit.emptyDesc2}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    onClick={handleLoadSample}
                    className="h-auto has-[>svg]:px-4 text-xs font-bold px-4 py-2"
                  >
                    {t.audit.loadSample}
                  </Button>
                </EmptyContent>
              </Empty>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
