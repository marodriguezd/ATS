import type { Meta, StoryObj } from "@storybook/nextjs";
import { Download } from "lucide-react";
import { Button } from "./button";

const meta: Meta<typeof Button> = {
  title: "UI/Button",
  component: Button,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = { args: { children: "Auditar CV" } };
export const Secondary: Story = { args: { children: "Secundario", variant: "secondary" } };
export const Outline: Story = { args: { children: "Contorno", variant: "outline" } };
export const Ghost: Story = { args: { children: "Fantasma", variant: "ghost" } };
export const Destructive: Story = { args: { children: "Borrar datos", variant: "destructive" } };
export const Link: Story = { args: { children: "Enlace", variant: "link" } };
export const WithIcon: Story = {
  args: { children: (<><Download className="size-4" /> Exportar PDF</>) },
};
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button size="sm">Pequeño</Button>
      <Button size="default">Normal</Button>
      <Button size="lg">Grande</Button>
      <Button size="icon" aria-label="Descargar"><Download className="size-4" /></Button>
    </div>
  ),
};
export const Disabled: Story = { args: { children: "Deshabilitado", disabled: true } };
