import type { Meta, StoryObj } from "@storybook/nextjs";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const meta: Meta = { title: "UI/ToggleGroup" };
export default meta;

export const ProviderPicker: StoryObj = {
  render: () => (
    <ToggleGroup type="single" defaultValue="gemini" className="bg-muted p-1 rounded-xl">
      <ToggleGroupItem value="gemini" className="rounded-lg px-3">Gemini</ToggleGroupItem>
      <ToggleGroupItem value="local" className="rounded-lg px-3">Local</ToggleGroupItem>
      <ToggleGroupItem value="heuristic" className="rounded-lg px-3">Heurístico</ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const KeywordChips: StoryObj = {
  render: () => (
    <ToggleGroup type="multiple" defaultValue={["aws"]} className="flex flex-wrap gap-1.5">
      <ToggleGroupItem value="aws" className="rounded-md px-2 text-xs">aws</ToggleGroupItem>
      <ToggleGroupItem value="docker" className="rounded-md px-2 text-xs">docker</ToggleGroupItem>
      <ToggleGroupItem value="ci" className="rounded-md px-2 text-xs">ci/cd</ToggleGroupItem>
    </ToggleGroup>
  ),
};
