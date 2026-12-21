import type { Meta, StoryObj } from "@storybook/nextjs";
import Home from "@/app/page";

// The whole app shell exactly as shipped: top bar on small screens,
// FleetNav (floating bottom bar on mobile, left rail on desktop),
// the active view and the footer. Switch tabs in the real nav —
// the per-view states live under Screens, the nav itself under
// Components/FleetNav.
const meta: Meta = {
  title: "App",
  parameters: { layout: "fullscreen" },
};
export default meta;

export const Shell: StoryObj = { render: () => <Home /> };
