import type { Meta, StoryObj } from "@storybook/nextjs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const meta: Meta = { title: "UI/Tabs" };
export default meta;

export const ResultTabs: StoryObj = {
  render: () => (
    <Tabs defaultValue="diag" className="max-w-xl">
      <TabsList>
        <TabsTrigger value="diag">Diagnóstico</TabsTrigger>
        <TabsTrigger value="kw">Keywords</TabsTrigger>
        <TabsTrigger value="raw">Raw ATS</TabsTrigger>
        <TabsTrigger value="star">STAR</TabsTrigger>
      </TabsList>
      <TabsContent value="diag"><p className="text-sm text-muted-foreground">Panel de diagnóstico.</p></TabsContent>
      <TabsContent value="kw"><p className="text-sm text-muted-foreground">Panel de keywords.</p></TabsContent>
      <TabsContent value="raw"><p className="text-sm text-muted-foreground">Panel de texto crudo.</p></TabsContent>
      <TabsContent value="star"><p className="text-sm text-muted-foreground">Panel STAR.</p></TabsContent>
    </Tabs>
  ),
};
