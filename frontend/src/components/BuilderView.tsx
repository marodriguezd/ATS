import React, { useState } from "react";
import { User, Plus, Trash2, Download, Sparkles, FileCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { downloadClientPdf, downloadClientDocx, downloadClientTxt } from "@/lib/clientExporter";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { demoContent } from "@/lib/i18n/demo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ExperienceItem {
  role: string;
  company: string;
  dates: string;
  location: string;
  bullets: string[];
}

interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  notes: string;
}

export const BuilderView: React.FC = () => {
  const { t, locale } = useI18n();
  const sample = demoContent[locale].builderSample;
  const [fullName, setFullName] = useState(sample.fullName);
  const [email, setEmail] = useState("carlos.mendoza@email.com");
  const [phone, setPhone] = useState("+34 612 345 678");
  const [location, setLocation] = useState(sample.location);
  const [linkedin, setLinkedin] = useState("linkedin.com/in/carlosmendoza");
  const [github, setGithub] = useState("github.com/carlosmendoza");
  const [summary, setSummary] = useState(t.builder.sampleSummary);

  const [skills, setSkills] = useState<string>(sample.skills.join(", "));

  const [experience, setExperience] = useState<ExperienceItem[]>(sample.experience);

  const [education, setEducation] = useState<EducationItem[]>(sample.education);

  const [isSaving, setIsSaving] = useState(false);
  const [createdId, setCreatedId] = useState<number | null>(null);

  const handleAddExperience = () => {
    setExperience([
      ...experience,
      {
        role: "",
        company: "",
        dates: "",
        location: "",
        bullets: [""],
      },
    ]);
  };

  const handleRemoveExperience = (idx: number) => {
    setExperience(experience.filter((_, i) => i !== idx));
  };

  const handleUpdateExperience = (idx: number, field: Exclude<keyof ExperienceItem, "bullets">, value: string) => {
    const updated = [...experience];
    updated[idx] = { ...updated[idx], [field]: value };
    setExperience(updated);
  };

  const handleAddBullet = (expIdx: number) => {
    const updated = [...experience];
    updated[expIdx].bullets.push("");
    setExperience(updated);
  };

  const handleUpdateBullet = (expIdx: number, bulletIdx: number, val: string) => {
    const updated = [...experience];
    updated[expIdx].bullets[bulletIdx] = val;
    setExperience(updated);
  };

  const handleRemoveBullet = (expIdx: number, bulletIdx: number) => {
    const updated = [...experience];
    updated[expIdx].bullets = updated[expIdx].bullets.filter((_, i) => i !== bulletIdx);
    setExperience(updated);
  };

  const handleAddEducation = () => {
    setEducation([
      ...education,
      { degree: "", institution: "", year: "", notes: "" },
    ]);
  };

  const handleRemoveEducation = (idx: number) => {
    setEducation(education.filter((_, i) => i !== idx));
  };

  const handleUpdateEducation = (idx: number, field: keyof EducationItem, val: string) => {
    const updated = [...education];
    updated[idx] = { ...updated[idx], [field]: val };
    setEducation(updated);
  };

  const handleClientExport = (format: "pdf" | "docx" | "txt") => {
    const skillsArray = skills.split(",").map((s) => s.trim()).filter(Boolean);
    const expLines: string[] = [];
    experience.forEach((exp) => {
      expLines.push(`${exp.role} | ${exp.company} | ${exp.dates} | ${exp.location}`);
      exp.bullets.forEach((b) => expLines.push(`• ${b}`));
    });

    const eduLines: string[] = [];
    education.forEach((edu) => {
      eduLines.push(`${edu.degree} - ${edu.institution} (${edu.year})`);
      if (edu.notes) eduLines.push(edu.notes);
    });

    const exportPayload = {
      title: `${fullName} - ATS CV`,
      full_name: fullName,
      email,
      phone,
      location,
      linkedin,
      github,
      summary,
      sections: {
        "WORK EXPERIENCE": expLines,
        "TECHNICAL SKILLS": skillsArray.join(", "),
        "EDUCATION": eduLines,
      },
    };

    if (format === "pdf") {
      downloadClientPdf(exportPayload);
    } else if (format === "docx") {
      downloadClientDocx(exportPayload);
    } else {
      downloadClientTxt(exportPayload);
    }
  };

  const handleSaveAndPrepareExport = async () => {
    setIsSaving(true);
    try {
      const skillsArray = skills.split(",").map((s) => s.trim()).filter(Boolean);
      const payload = {
        title: `${fullName} - ATS CV`,
        full_name: fullName,
        email,
        phone,
        location,
        linkedin,
        github,
        summary,
        skills: skillsArray,
        experience,
        education,
      };
      const res = await api.createResume(payload);
      setCreatedId(res.id);
      handleClientExport("pdf");
    } catch (e) {
      console.error(e);
      toast.error(t.builder.saveError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-x-2">
            <FileCheck className="w-5 h-5 text-primary" />
            <span>{t.builder.title}</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t.builder.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-x-2">
          <Button
            onClick={handleSaveAndPrepareExport}
            disabled={isSaving}
            className="h-auto gap-x-2 px-4 py-2.5 text-xs font-bold has-[>svg]:px-4"
          >
            <Download className="w-4 h-4" />
            <span>{isSaving ? t.builder.saving : t.builder.saveExport}</span>
          </Button>
        </div>
      </Card>

      {createdId && (
        <div className="bg-primary-container/45 border border-primary/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
          <div className="text-xs text-on-primary-container font-semibold flex items-center gap-x-2">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <span>{t.builder.savedBanner}</span>
          </div>

          <div className="flex items-center gap-x-2">
            <Button
              onClick={() => handleClientExport("pdf")}
              className="h-auto gap-x-1.5 rounded-lg bg-surface-high px-3 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-surface-highest has-[>svg]:px-3"
            >
              <Download className="size-3.5" />
              <span>{t.builder.downloadPdf}</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleClientExport("docx")}
              className="h-auto rounded-lg px-3 py-1.5 text-xs font-bold shadow-2xs hover:bg-secondary/85"
            >
              {t.builder.downloadWord}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleClientExport("txt")}
              className="h-auto rounded-lg bg-surface px-3 py-1.5 text-xs font-bold text-foreground shadow-2xs hover:bg-muted hover:text-foreground"
            >
              {t.builder.downloadTxt}
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <Card className="gap-4 p-5">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
              <User className="w-4 h-4 text-primary" />
              <span>{t.builder.contactTitle}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field className="gap-1">
                <FieldLabel htmlFor="builder-full-name" className="text-[11px] font-semibold text-muted-foreground">{t.builder.fullName}</FieldLabel>
                <Input id="builder-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-auto w-full rounded-lg border-outline/60 p-2.5 text-xs"
                />
</Field>

              <Field className="gap-1">
                <FieldLabel htmlFor="builder-email" className="text-[11px] font-semibold text-muted-foreground">Email</FieldLabel>
                <Input id="builder-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-auto w-full rounded-lg border-outline/60 p-2.5 text-xs"
                />
</Field>

              <Field className="gap-1">
                <FieldLabel htmlFor="builder-phone" className="text-[11px] font-semibold text-muted-foreground">{t.builder.phone}</FieldLabel>
                <Input id="builder-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-auto w-full rounded-lg border-outline/60 p-2.5 text-xs"
                />
</Field>

              <Field className="gap-1">
                <FieldLabel htmlFor="builder-location" className="text-[11px] font-semibold text-muted-foreground">{t.builder.location}</FieldLabel>
                <Input id="builder-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="h-auto w-full rounded-lg border-outline/60 p-2.5 text-xs"
                />
</Field>

              <Field className="gap-1">
                <FieldLabel htmlFor="builder-linkedin" className="text-[11px] font-semibold text-muted-foreground">LinkedIn</FieldLabel>
                <Input id="builder-linkedin"
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  className="h-auto w-full rounded-lg border-outline/60 p-2.5 text-xs"
                />
</Field>

              <Field className="gap-1">
                <FieldLabel htmlFor="builder-github" className="text-[11px] font-semibold text-muted-foreground">{t.builder.githubLabel}</FieldLabel>
                <Input id="builder-github"
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  className="h-auto w-full rounded-lg border-outline/60 p-2.5 text-xs"
                />
</Field>
            </div>
          </Card>

          <Card className="gap-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>{t.builder.summaryTitle}</span>
              </h3>
            </div>

            <Textarea
              aria-label={t.builder.summaryTitle}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={3}
              placeholder={t.builder.summaryPlaceholder}
              className="field-sizing-fixed min-h-0 h-auto w-full rounded-lg border-outline/60 p-3 text-xs leading-relaxed"
            />
          </Card>

          <Card className="gap-4 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
                <FileCheck className="w-4 h-4 text-primary" />
                <span>{t.builder.experienceTitle}</span>
              </h3>
              <Button
                variant="link"
                onClick={handleAddExperience}
                className="h-auto gap-x-1 px-0 py-0 text-xs font-bold underline-offset-auto hover:text-on-primary-container hover:no-underline"
              >
                <Plus className="size-3.5" />
                <span>{t.builder.addRole}</span>
              </Button>
            </div>

            <div className="flex flex-col gap-4">
              {experience.map((exp, expIdx) => (
                <div key={expIdx} className="bg-muted border border-outline/40 rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground/85">{t.builder.roleNumber(expIdx + 1)}</span>
                    <Button
                      variant="ghost"
                      onClick={() => handleRemoveExperience(expIdx)}
                      className="h-auto w-auto p-0 text-muted-foreground/70 has-[>svg]:px-0 hover:bg-transparent hover:text-error"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <Input
                      type="text"
                      aria-label={t.builder.rolePlaceholder}
                      placeholder={t.builder.rolePlaceholder}
                      value={exp.role}
                      onChange={(e) => handleUpdateExperience(expIdx, "role", e.target.value)}
                      className="h-auto rounded-lg border-outline/60 bg-surface p-2 text-xs"
                    />
                    <Input
                      type="text"
                      aria-label={t.builder.companyPlaceholder}
                      placeholder={t.builder.companyPlaceholder}
                      value={exp.company}
                      onChange={(e) => handleUpdateExperience(expIdx, "company", e.target.value)}
                      className="h-auto rounded-lg border-outline/60 bg-surface p-2 text-xs"
                    />
                    <Input
                      type="text"
                      aria-label={t.builder.datesPlaceholder}
                      placeholder={t.builder.datesPlaceholder}
                      value={exp.dates}
                      onChange={(e) => handleUpdateExperience(expIdx, "dates", e.target.value)}
                      className="h-auto rounded-lg border-outline/60 bg-surface p-2 text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-2 pt-1">
                    <Label className="text-[11px] font-bold text-muted-foreground block">
                      {t.builder.bulletsLabel}
                    </Label>
                    {exp.bullets.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-center gap-x-2">
                        <span className="text-xs text-muted-foreground/70">•</span>
                        <Input
                          type="text"
                          value={b}
                          onChange={(e) => handleUpdateBullet(expIdx, bIdx, e.target.value)}
                          aria-label={t.builder.bulletPlaceholder}
                          placeholder={t.builder.bulletPlaceholder}
                          className="h-auto w-full rounded-lg border-outline/60 bg-surface p-2 text-xs"
                        />
                        <Button
                          variant="ghost"
                          onClick={() => handleRemoveBullet(expIdx, bIdx)}
                          className="h-auto w-auto p-0 text-muted-foreground/70 has-[>svg]:px-0 hover:bg-transparent hover:text-error"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="link"
                      onClick={() => handleAddBullet(expIdx)}
                      className="mt-1 h-auto justify-start gap-x-1 px-0 py-0 text-[11px] font-semibold underline-offset-auto"
                    >
                      <Plus className="size-3" />
                      <span>{t.builder.addBullet}</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-3 p-5">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>{t.builder.skillsTitle}</span>
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {t.builder.skillsHint}
            </p>
            <Textarea
              aria-label={t.builder.skillsTitle}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              rows={2}
              className="field-sizing-fixed min-h-0 h-auto w-full rounded-lg border-outline/60 p-2.5 text-xs"
            />
          </Card>

          <Card className="gap-4 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
                <FileCheck className="w-4 h-4 text-primary" />
                <span>{t.builder.educationTitle}</span>
              </h3>
              <Button
                variant="link"
                onClick={handleAddEducation}
                className="h-auto gap-x-1 px-0 py-0 text-xs font-bold underline-offset-auto hover:text-on-primary-container hover:no-underline"
              >
                <Plus className="size-3.5" />
                <span>{t.builder.addDegree}</span>
              </Button>
            </div>

            <div className="flex flex-col gap-3">
              {education.map((edu, eduIdx) => (
                <div key={eduIdx} className="bg-muted border border-outline/40 rounded-xl p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground/85">{t.builder.degreeNumber(eduIdx + 1)}</span>
                    <Button
                      variant="ghost"
                      onClick={() => handleRemoveEducation(eduIdx)}
                      className="h-auto w-auto p-0 text-muted-foreground/70 has-[>svg]:px-0 hover:bg-transparent hover:text-error"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <Input
                      type="text"
                      aria-label={t.builder.degreePlaceholder}
                      placeholder={t.builder.degreePlaceholder}
                      value={edu.degree}
                      onChange={(e) => handleUpdateEducation(eduIdx, "degree", e.target.value)}
                      className="h-auto rounded-lg border-outline/60 bg-surface p-2 text-xs"
                    />
                    <Input
                      type="text"
                      aria-label={t.builder.institutionPlaceholder}
                      placeholder={t.builder.institutionPlaceholder}
                      value={edu.institution}
                      onChange={(e) => handleUpdateEducation(eduIdx, "institution", e.target.value)}
                      className="h-auto rounded-lg border-outline/60 bg-surface p-2 text-xs"
                    />
                    <Input
                      type="text"
                      aria-label={t.builder.yearPlaceholder}
                      placeholder={t.builder.yearPlaceholder}
                      value={edu.year}
                      onChange={(e) => handleUpdateEducation(eduIdx, "year", e.target.value)}
                      className="h-auto rounded-lg border-outline/60 bg-surface p-2 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-surface border border-outline/40 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline/25 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {t.builder.previewTitle}
              </span>
              <span className="text-[10px] bg-primary-container text-on-primary-container font-bold px-2 py-0.5 rounded-full">
                {t.builder.certifiedBadge}
              </span>
            </div>

            <div className="font-sans text-foreground flex flex-col gap-4 text-xs leading-relaxed max-h-[700px] overflow-y-auto pr-1">
              <div className="text-center pb-2 border-b border-outline/40">
                <div className="text-lg font-bold tracking-tight text-foreground uppercase">
                  {fullName || t.builder.fullName}
                </div>
                <div className="text-[11px] text-muted-foreground mt-1 flex flex-wrap justify-center gap-1.5">
                  {email && <span>{email}</span>}
                  {phone && <span>• {phone}</span>}
                  {location && <span>• {location}</span>}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5 flex flex-wrap justify-center gap-1.5">
                  {linkedin && <span>{linkedin}</span>}
                  {github && <span>• {github}</span>}
                </div>
              </div>

              {summary && (
                <div>
                  <div className="font-bold text-[11px] uppercase tracking-wider text-foreground border-b border-outline/25 pb-0.5 mb-1.5">
                    Professional Summary
                  </div>
                  <p className="text-[11px] text-foreground/85">{summary}</p>
                </div>
              )}

              {experience.length > 0 && (
                <div>
                  <div className="font-bold text-[11px] uppercase tracking-wider text-foreground border-b border-outline/25 pb-0.5 mb-1.5">
                    Work Experience
                  </div>
                  <div className="flex flex-col gap-3">
                    {experience.map((exp, i) => (
                      <div key={i}>
                        <div className="flex justify-between font-bold text-[11px] text-foreground">
                          <span>{exp.role || t.builder.previewRoleFallback} | {exp.company || t.builder.previewCompanyFallback}</span>
                          <span className="text-muted-foreground font-normal">{exp.dates}</span>
                        </div>
                        <ul className="list-disc pl-4 [&>*+*]:mt-1 mt-1 text-[11px] text-foreground/85">
                          {exp.bullets.filter(Boolean).map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {skills && (
                <div>
                  <div className="font-bold text-[11px] uppercase tracking-wider text-foreground border-b border-outline/25 pb-0.5 mb-1.5">
                    Technical & Professional Skills
                  </div>
                  <p className="text-[11px] text-foreground/85">{skills}</p>
                </div>
              )}

              {education.length > 0 && (
                <div>
                  <div className="font-bold text-[11px] uppercase tracking-wider text-foreground border-b border-outline/25 pb-0.5 mb-1.5">
                    Education
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {education.map((edu, i) => (
                      <div key={i} className="flex justify-between text-[11px]">
                        <span className="font-medium text-foreground">{edu.degree} — {edu.institution}</span>
                        <span className="text-muted-foreground">{edu.year}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
