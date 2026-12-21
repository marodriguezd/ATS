import type { Meta, StoryObj } from "@storybook/nextjs";
import { Button } from "./button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

const meta: Meta<typeof Card> = { title: "UI/Card", component: Card, tags: ["autodocs"] };
export default meta;
type Story = StoryObj<typeof Card>;

export const Section: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>1. Tu currículum</CardTitle>
        <CardDescription>PDF, DOCX o texto plano.</CardDescription>
        <CardAction><Button size="sm" variant="outline">Ayuda</Button></CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Contenido de la tarjeta sobre la superficie Verdigrís.</p>
      </CardContent>
      <CardFooter>
        <Button>Continuar</Button>
      </CardFooter>
    </Card>
  ),
};
