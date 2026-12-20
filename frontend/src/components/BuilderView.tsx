import React, { useState } from "react";
import { User, Plus, Trash2, Download, Sparkles, FileCheck } from "lucide-react";
import { api } from "@/lib/api";
import { downloadClientPdf, downloadClientDocx, downloadClientTxt } from "@/lib/clientExporter";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { demoContent } from "@/lib/i18n/demo";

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
      alert(t.builder.saveError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs">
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
          <button
            onClick={handleSaveAndPrepareExport}
            disabled={isSaving}
            className="bg-primary hover:bg-primary/85 text-on-primary text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-xs flex items-center gap-x-2 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isSaving ? t.builder.saving : t.builder.saveExport}</span>
          </button>
        </div>
      </div>

      {createdId && (
        <div className="bg-primary-container/45 border border-primary/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
          <div className="text-xs text-on-primary-container font-semibold flex items-center gap-x-2">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <span>{t.builder.savedBanner}</span>
          </div>

          <div className="flex items-center gap-x-2">
            <button
              onClick={() => handleClientExport("pdf")}
              className="bg-surface-high hover:bg-surface-highest text-white text-xs font-bold py-1.5 px-3 rounded-lg transition-colors shadow-2xs cursor-pointer flex items-center gap-x-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.builder.downloadPdf}</span>
            </button>
            <button
              onClick={() => handleClientExport("docx")}
              className="bg-secondary hover:bg-secondary/85 text-on-secondary text-xs font-bold py-1.5 px-3 rounded-lg transition-colors shadow-2xs cursor-pointer"
            >
              {t.builder.downloadWord}
            </button>
            <button
              onClick={() => handleClientExport("txt")}
              className="bg-surface hover:bg-muted text-foreground border border-outline/60 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors shadow-2xs cursor-pointer"
            >
              {t.builder.downloadTxt}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
              <User className="w-4 h-4 text-primary" />
              <span>{t.builder.contactTitle}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="builder-full-name" className="text-[11px] font-semibold text-muted-foreground block mb-1">{t.builder.fullName}</label>
                <input id="builder-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-xs p-2.5 border border-outline/60 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor="builder-email" className="text-[11px] font-semibold text-muted-foreground block mb-1">Email</label>
                <input id="builder-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs p-2.5 border border-outline/60 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor="builder-phone" className="text-[11px] font-semibold text-muted-foreground block mb-1">{t.builder.phone}</label>
                <input id="builder-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs p-2.5 border border-outline/60 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor="builder-location" className="text-[11px] font-semibold text-muted-foreground block mb-1">{t.builder.location}</label>
                <input id="builder-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs p-2.5 border border-outline/60 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor="builder-linkedin" className="text-[11px] font-semibold text-muted-foreground block mb-1">LinkedIn</label>
                <input id="builder-linkedin"
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  className="w-full text-xs p-2.5 border border-outline/60 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label htmlFor="builder-github" className="text-[11px] font-semibold text-muted-foreground block mb-1">{t.builder.githubLabel}</label>
                <input id="builder-github"
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  className="w-full text-xs p-2.5 border border-outline/60 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>{t.builder.summaryTitle}</span>
              </h3>
            </div>

            <textarea
              aria-label={t.builder.summaryTitle}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={3}
              placeholder={t.builder.summaryPlaceholder}
              className="w-full text-xs p-3 border border-outline/60 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden leading-relaxed"
            />
          </div>

          <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
                <FileCheck className="w-4 h-4 text-primary" />
                <span>{t.builder.experienceTitle}</span>
              </h3>
              <button
                onClick={handleAddExperience}
                className="text-xs text-primary hover:text-on-primary-container font-bold flex items-center gap-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.builder.addRole}</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {experience.map((exp, expIdx) => (
                <div key={expIdx} className="bg-muted border border-outline/40 rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground/85">{t.builder.roleNumber(expIdx + 1)}</span>
                    <button
                      onClick={() => handleRemoveExperience(expIdx)}
                      className="text-muted-foreground/70 hover:text-error text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      aria-label={t.builder.rolePlaceholder}
                      placeholder={t.builder.rolePlaceholder}
                      value={exp.role}
                      onChange={(e) => handleUpdateExperience(expIdx, "role", e.target.value)}
                      className="text-xs p-2 bg-surface border border-outline/60 rounded-lg"
                    />
                    <input
                      type="text"
                      aria-label={t.builder.companyPlaceholder}
                      placeholder={t.builder.companyPlaceholder}
                      value={exp.company}
                      onChange={(e) => handleUpdateExperience(expIdx, "company", e.target.value)}
                      className="text-xs p-2 bg-surface border border-outline/60 rounded-lg"
                    />
                    <input
                      type="text"
                      aria-label={t.builder.datesPlaceholder}
                      placeholder={t.builder.datesPlaceholder}
                      value={exp.dates}
                      onChange={(e) => handleUpdateExperience(expIdx, "dates", e.target.value)}
                      className="text-xs p-2 bg-surface border border-outline/60 rounded-lg"
                    />
                  </div>

                  <div className="flex flex-col gap-2 pt-1">
                    <label className="text-[11px] font-bold text-muted-foreground block">
                      {t.builder.bulletsLabel}
                    </label>
                    {exp.bullets.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-center gap-x-2">
                        <span className="text-xs text-muted-foreground/70">•</span>
                        <input
                          type="text"
                          value={b}
                          onChange={(e) => handleUpdateBullet(expIdx, bIdx, e.target.value)}
                          aria-label={t.builder.bulletPlaceholder}
                          placeholder={t.builder.bulletPlaceholder}
                          className="w-full text-xs p-2 bg-surface border border-outline/60 rounded-lg"
                        />
                        <button
                          onClick={() => handleRemoveBullet(expIdx, bIdx)}
                          className="text-muted-foreground/70 hover:text-error"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => handleAddBullet(expIdx)}
                      className="text-[11px] text-primary font-semibold hover:underline flex items-center gap-x-1 mt-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{t.builder.addBullet}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs flex flex-col gap-3">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>{t.builder.skillsTitle}</span>
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {t.builder.skillsHint}
            </p>
            <textarea
              aria-label={t.builder.skillsTitle}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              rows={2}
              className="w-full text-xs p-2.5 border border-outline/60 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden"
            />
          </div>

          <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wide flex items-center gap-x-2">
                <FileCheck className="w-4 h-4 text-primary" />
                <span>{t.builder.educationTitle}</span>
              </h3>
              <button
                onClick={handleAddEducation}
                className="text-xs text-primary hover:text-on-primary-container font-bold flex items-center gap-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.builder.addDegree}</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {education.map((edu, eduIdx) => (
                <div key={eduIdx} className="bg-muted border border-outline/40 rounded-xl p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground/85">{t.builder.degreeNumber(eduIdx + 1)}</span>
                    <button
                      onClick={() => handleRemoveEducation(eduIdx)}
                      className="text-muted-foreground/70 hover:text-error text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      aria-label={t.builder.degreePlaceholder}
                      placeholder={t.builder.degreePlaceholder}
                      value={edu.degree}
                      onChange={(e) => handleUpdateEducation(eduIdx, "degree", e.target.value)}
                      className="text-xs p-2 bg-surface border border-outline/60 rounded-lg"
                    />
                    <input
                      type="text"
                      aria-label={t.builder.institutionPlaceholder}
                      placeholder={t.builder.institutionPlaceholder}
                      value={edu.institution}
                      onChange={(e) => handleUpdateEducation(eduIdx, "institution", e.target.value)}
                      className="text-xs p-2 bg-surface border border-outline/60 rounded-lg"
                    />
                    <input
                      type="text"
                      aria-label={t.builder.yearPlaceholder}
                      placeholder={t.builder.yearPlaceholder}
                      value={edu.year}
                      onChange={(e) => handleUpdateEducation(eduIdx, "year", e.target.value)}
                      className="text-xs p-2 bg-surface border border-outline/60 rounded-lg"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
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
