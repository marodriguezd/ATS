import type { Meta, StoryObj } from "@storybook/nextjs";
import { Badge } from "./badge";

const meta: Meta<typeof Badge> = { title: "UI/Badge", component: Badge, tags: ["autodocs"] };
export default meta;
type Story = StoryObj<typeof Badge>;

export const Default: Story = { args: { children: "Pasa" } };
export const Secondary: Story = { args: { children: "Secundario", variant: "secondary" } };
export const Destructive: Story = { args: { children: "Bloqueante", variant: "destructive" } };
export const Outline: Story = { args: { children: "Contorno", variant: "outline" } };
