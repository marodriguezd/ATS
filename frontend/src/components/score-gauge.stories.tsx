import type { Meta, StoryObj } from "@storybook/nextjs";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { ScoreGauge } from "./ScoreGauge";

const meta: Meta<typeof ScoreGauge> = {
  title: "Components/ScoreGauge",
  component: ScoreGauge,
  decorators: [(Story) => (<I18nProvider><div className="max-w-sm"><Story /></div></I18nProvider>)],
};
export default meta;
type Story = StoryObj<typeof ScoreGauge>;

export const Passing: Story = {
  args: { score: 86, breakdown: { parseability: 95, keyword_match: 78, impact: 84, format: 90 } },
};
export const Warning: Story = {
  args: { score: 68, breakdown: { parseability: 88, keyword_match: 45, impact: 62, format: 80 } },
};
export const Failing: Story = {
  args: { score: 34, breakdown: { parseability: 52, keyword_match: 18, impact: 30, format: 44 } },
};
