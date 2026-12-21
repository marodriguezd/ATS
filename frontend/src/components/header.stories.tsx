import type { Meta, StoryObj } from "@storybook/nextjs";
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

// Small screens only: on lg the FleetNav rail replaces this bar.
export const MobileBar: Story = { render: () => <Header /> };
