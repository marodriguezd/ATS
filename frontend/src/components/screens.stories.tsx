import type { Meta, StoryObj } from "@storybook/nextjs";
import { userEvent, within } from "storybook/test";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import type { AuditResult } from "@/lib/api";
import { AuditView } from "./AuditView";
import { BuilderView } from "./BuilderView";
import { SettingsView } from "./SettingsView";
import { StarOptimizer } from "./StarOptimizer";
import { AssistantView } from "./AssistantView";

// Full screens as real renders. Without a backend the views run on
// the standalone engine with their demo content — the same code path
// as the public GitHub Pages demo — so every state below is the real
// screen, reached by driving the real UI (play functions), never a
// mockup.
const meta: Meta = {
  title: "Screens",
  decorators: [(Story) => (<I18nProvider><Story /></I18nProvider>)],
  parameters: { layout: "fullscreen" },
};
export default meta;

async function runDemoAudit(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole("button", { name: /cargar cv de ejemplo/i }));
  const job = canvas.getByLabelText(/oferta/i) as HTMLTextAreaElement;
  await userEvent.type(
    job,
    "Backend Python Developer. Requisitos: Python, FastAPI, PostgreSQL, Docker, AWS y CI/CD con tests pytest."
  );
  await userEvent.click(canvas.getByRole("button", { name: /auditar/i }));
  await canvas.findByRole("tab", { name: /keywords/i }, { timeout: 15000 });
}

export const AuditEmpty: StoryObj = { render: () => <AuditView /> };

export const AuditResultDiagnosis: StoryObj = {
  render: () => <AuditView />,
  play: async ({ canvasElement }) => {
    await runDemoAudit(canvasElement);
  },
};

export const AuditResultKeywords: StoryObj = {
  render: () => <AuditView />,
  play: async ({ canvasElement }) => {
    await runDemoAudit(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /keywords/i }));
  },
};

export const AuditResultRaw: StoryObj = {
  render: () => <AuditView />,
  play: async ({ canvasElement }) => {
    await runDemoAudit(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /raw/i }));
  },
};

export const AuditResultStar: StoryObj = {
  render: () => <AuditView />,
  play: async ({ canvasElement }) => {
    await runDemoAudit(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /star/i }));
  },
};

export const AuditResultAssistant: StoryObj = {
  render: () => <AuditView />,
  play: async ({ canvasElement }) => {
    await runDemoAudit(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /asistente/i }));
  },
};

export const BuilderEmpty: StoryObj = { render: () => <BuilderView /> };

export const BuilderFilled: StoryObj = {
  render: () => <BuilderView />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByLabelText(/nombre completo/i);
    await userEvent.type(name, "Alex Example");
    const email = canvas.getByLabelText(/email/i);
    await userEvent.type(email, "alex@example.com");
  },
};

export const SettingsGemini: StoryObj = {
  render: () => <SettingsView onSettingsSaved={() => undefined} />,
};

export const SettingsLocalOn: StoryObj = {
  render: () => <SettingsView onSettingsSaved={() => undefined} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /local/i }));
    await userEvent.click(canvas.getByRole("switch"));
  },
};

export const SettingsHeuristic: StoryObj = {
  render: () => <SettingsView onSettingsSaved={() => undefined} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /heurístico/i }));
  },
};

export const StarWithFindings: StoryObj = {
  render: () => (
    <StarOptimizer
      weakBullets={[
        "Responsable de varias tareas de backend en la empresa",
        "Hice la migración de la base de datos",
      ]}
      missingKeywords={["aws", "ci/cd", "kubernetes"]}
      jobDescription="Backend Python Developer con AWS y CI/CD"
      currentSummary="Desarrollador backend con experiencia en Python y FastAPI."
    />
  ),
};

export const StarEmpty: StoryObj = { render: () => <StarOptimizer /> };

const AUDIT_FIXTURE: AuditResult = {
  overall_score: 68,
  breakdown: { parseability: 88, keyword_match: 45, impact: 62, format: 80 },
  parse_details: {
    detected_sections: ["experience", "education", "skills"],
    missing_sections: ["certifications"],
    penalties: [],
  },
  keyword_details: {
    total_extracted_keywords: 12,
    matched_keywords: ["python", "fastapi", "postgresql", "docker", "pytest"],
    missing_keywords: ["aws", "ci/cd"],
    in_experience: ["python", "fastapi", "docker"],
    in_skills_only: ["postgresql", "pytest"],
    coverage_pct: 58,
  },
  impact_details: {
    total_metrics_found: 4,
    action_verbs_count: 9,
    star_bullets_count: 2,
    weak_bullets_examples: ["Responsable de varias tareas de backend"],
    action_verb_coverage: "75%",
    metrics_coverage: "40%",
  },
  format_details: { word_count: 320, pages: 1, ideal_word_count_range: "400-800" },
  formatting_issues: [],
  priority_recommendations: [
    { category: "keywords", priority: "high", action: "Añade AWS y CI/CD si los has usado" },
  ],
};

export const AssistantEmpty: StoryObj = { render: () => <AssistantView /> };

export const AssistantWithContext: StoryObj = {
  render: () => (
    <AssistantView
      resumeText="Alex Example — Backend Developer. Python, FastAPI, PostgreSQL, Docker."
      jobText="Backend Python Developer con AWS y CI/CD"
      auditResult={AUDIT_FIXTURE}
    />
  ),
};
