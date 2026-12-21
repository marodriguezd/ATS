import type { Meta, StoryObj } from "@storybook/nextjs";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { AuditView } from "./AuditView";
import { BuilderView } from "./BuilderView";
import { SettingsView } from "./SettingsView";
import { StarOptimizer } from "./StarOptimizer";
import { AssistantView } from "./AssistantView";

// Full screens as real renders. Without a backend the views fall back
// to their standalone/demo state — which is exactly what a prototype
// needs to show. Wrap any of them in your own data by mounting the
// backend on :8000 before opening Storybook.
const meta: Meta = {
  title: "Screens",
  decorators: [(Story) => (<I18nProvider><Story /></I18nProvider>)],
  parameters: { layout: "fullscreen" },
};
export default meta;

export const Audit: StoryObj = { render: () => <AuditView /> };
export const Builder: StoryObj = { render: () => <BuilderView /> };
export const Settings: StoryObj = { render: () => <SettingsView onSettingsSaved={() => undefined} /> };
export const Star: StoryObj = {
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
export const Assistant: StoryObj = { render: () => <AssistantView /> };
