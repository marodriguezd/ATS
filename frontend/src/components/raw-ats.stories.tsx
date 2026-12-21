import type { Meta, StoryObj } from "@storybook/nextjs";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { RawAtsView } from "./RawAtsView";

const SAMPLE = `Alex Example
Backend Developer
alex@example.com | Madrid, Spain

WORK EXPERIENCE
Backend Developer | DataSystems SL | 2021 - Present
- Built REST APIs with Python and FastAPI
- Reduced query latency by 35% with PostgreSQL indexes`;

const meta: Meta<typeof RawAtsView> = {
  title: "Components/RawAtsView",
  component: RawAtsView,
  decorators: [(Story) => (<I18nProvider><div className="max-w-2xl"><Story /></div></I18nProvider>)],
};
export default meta;
type Story = StoryObj<typeof RawAtsView>;

export const SingleColumn: Story = { args: { rawText: SAMPLE } };
export const MultiColumnWarning: Story = {
  args: { rawText: SAMPLE, untangledText: SAMPLE, isMultiColumn: true, hasTables: true },
};
