import type { Meta, StoryObj } from "@storybook/nextjs";
import { Input } from "./input";
import { Label } from "./label";
import { Textarea } from "./textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Switch } from "./switch";
import {
  Field as FieldRoot,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./field";

const meta: Meta = { title: "UI/Forms" };
export default meta;

export const Field: StoryObj = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-1.5">
      <Label htmlFor="story-name">Nombre completo</Label>
      <Input id="story-name" placeholder="Alex Example" />
      <p className="text-[11px] text-muted-foreground">Como aparece en tu CV.</p>
    </div>
  ),
};

export const TextareaField: StoryObj = {
  render: () => (
    <div className="flex max-w-md flex-col gap-1.5">
      <Label htmlFor="story-job">Oferta de empleo</Label>
      <Textarea id="story-job" rows={5} placeholder="Pega aquí la descripción de la oferta…" />
    </div>
  ),
};

export const SelectField: StoryObj = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-1.5">
      <Label htmlFor="story-model">Modelo local</Label>
      <Select defaultValue="qwen">
        <SelectTrigger id="story-model" className="w-full">
          <SelectValue placeholder="Elige un modelo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="qwen">Qwen3 1.7B</SelectItem>
          <SelectItem value="gemma">Gemma 3 1B</SelectItem>
          <SelectItem value="llama">Llama 3.2 1B</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

export const SwitchField: StoryObj = {
  render: () => (
    <div className="flex items-center gap-3">
      <Switch id="story-local" defaultChecked />
      <Label htmlFor="story-local">IA local en tu dispositivo</Label>
    </div>
  ),
};

export const FieldDemo: StoryObj = {
  name: "Field group",
  render: () => (
    <FieldGroup style={{ maxWidth: 360 }}>
      <FieldSet>
        <FieldLegend>Profile</FieldLegend>
        <FieldRoot>
          <FieldLabel htmlFor="field-name">Full name</FieldLabel>
          <Input id="field-name" placeholder="Alex Example" />
          <FieldDescription>As it should appear on the resume.</FieldDescription>
        </FieldRoot>
        <FieldRoot>
          <FieldLabel htmlFor="field-role">Target role</FieldLabel>
          <Input id="field-role" placeholder="Backend Developer" />
        </FieldRoot>
      </FieldSet>
    </FieldGroup>
  ),
};
