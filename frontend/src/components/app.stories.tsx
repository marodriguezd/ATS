import type { Meta, StoryObj } from "@storybook/nextjs";
import { userEvent, within } from "storybook/test";
import Home from "@/app/page";

// The whole app shell — real Header, real views, real footer — as it
// ships. Stories switch tabs by driving the actual header, so what
// Miguel reviews here is literally the application.
const meta: Meta = {
  title: "App",
  parameters: { layout: "fullscreen" },
};
export default meta;

export const AuditTab: StoryObj = { render: () => <Home /> };

export const BuilderTab: StoryObj = {
  render: () => <Home />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /creador/i }));
  },
};

export const SettingsTab: StoryObj = {
  render: () => <Home />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /ajustes/i }));
  },
};
