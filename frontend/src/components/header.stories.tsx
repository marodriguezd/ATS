import type { Meta, StoryObj } from "@storybook/nextjs";
import { useState } from "react";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { Header } from "./Header";

const meta: Meta<typeof Header> = {
  title: "Components/Header",
  component: Header,
  decorators: [(Story) => (<I18nProvider><Story /></I18nProvider>)],
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof Header>;

function HeaderDemo({ geminiConfigured = true }: { geminiConfigured?: boolean }) {
  const [tab, setTab] = useState<"audit" | "builder" | "settings">("audit");
  return <Header activeTab={tab} setActiveTab={setTab} geminiConfigured={geminiConfigured} />;
}

export const Default: Story = { render: () => <HeaderDemo /> };
export const NoGemini: Story = { render: () => <HeaderDemo geminiConfigured={false} /> };
