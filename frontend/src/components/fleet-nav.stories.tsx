import type { Meta, StoryObj } from "@storybook/nextjs";
import { useState } from "react";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { FleetNav, type AppTab } from "./FleetNav";

const meta: Meta<typeof FleetNav> = {
  title: "Components/FleetNav",
  component: FleetNav,
  decorators: [(Story) => (<I18nProvider><Story /></I18nProvider>)],
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof FleetNav>;

function NavDemo({ geminiConfigured = true }: { geminiConfigured?: boolean }) {
  const [tab, setTab] = useState<AppTab>("audit");
  return (
    <FleetNav activeTab={tab} setActiveTab={setTab} geminiConfigured={geminiConfigured} />
  );
}

// Set the Storybook viewport to a phone width: only the floating
// bottom bar renders (the rail is lg-only, and vice versa).
export const MobileBottomBar: Story = {
  render: () => <NavDemo />,
  parameters: { viewport: { defaultViewport: "mobile2" } },
};

export const DesktopRail: Story = {
  render: () => <NavDemo />,
  parameters: { viewport: { defaultViewport: "desktop" } },
};

export const NoGemini: Story = {
  render: () => <NavDemo geminiConfigured={false} />,
  parameters: { viewport: { defaultViewport: "mobile2" } },
};
