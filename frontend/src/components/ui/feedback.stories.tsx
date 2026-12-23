import type { Meta, StoryObj } from "@storybook/nextjs";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "./alert";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "./alert-dialog";
import { Button } from "./button";
import { Toaster } from "./sonner";
import { Progress } from "./progress";
import { Skeleton } from "./skeleton";
import { Spinner } from "./spinner";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./tooltip";
import { BookOpen, FileText } from "lucide-react";
import { Separator } from "./separator";
import { CheckCircle2, TriangleAlert } from "lucide-react";

const meta: Meta = { title: "UI/Feedback" };
export default meta;

export const AlertOk: StoryObj = {
  render: () => (
    <Alert className="max-w-md">
      <CheckCircle2 />
      <AlertTitle>Corrección aplicada</AlertTitle>
      <AlertDescription>El auto-fix se aplicó sin inventar datos.</AlertDescription>
    </Alert>
  ),
};

export const AlertDestructive: StoryObj = {
  render: () => (
    <Alert variant="destructive" className="max-w-md">
      <TriangleAlert />
      <AlertTitle>Faltan keywords críticas</AlertTitle>
      <AlertDescription>La oferta pide AWS y CI/CD, ausentes en el CV.</AlertDescription>
    </Alert>
  ),
};

export const ConfirmDialog: StoryObj = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Borrar todos los datos</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Borrar todos los datos?</AlertDialogTitle>
          <AlertDialogDescription>Se eliminarán los CV guardados y el historial de análisis. Esta acción no se puede deshacer.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction>Borrar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

export const Toasts: StoryObj = {
  render: () => (
    <div className="flex gap-3">
      <Toaster />
      <Button onClick={() => toast.success("Ajustes guardados")}>Toast éxito</Button>
      <Button variant="outline" onClick={() => toast.error("No se pudo guardar la clave")}>Toast error</Button>
    </div>
  ),
};

export const ProgressAndSkeleton: StoryObj = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Progress value={74} />
      <Separator />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  ),
};

export const SpinnerStory: StoryObj = {
  name: "Spinner",
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Spinner /> <span style={{ fontSize: 13 }}>Generating…</span>
    </div>
  ),
};

export const EmptyState: StoryObj = {
  name: "Empty",
  render: () => (
    <Empty style={{ maxWidth: 420 }}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileText />
        </EmptyMedia>
        <EmptyTitle>Nothing here yet</EmptyTitle>
        <EmptyDescription>
          Run your first audit and the results will show up in this place.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">Load a sample</Button>
      </EmptyContent>
    </Empty>
  ),
};

export const TooltipDemo: StoryObj = {
  name: "Tooltip",
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="About">
          <BookOpen className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>About this project</TooltipContent>
    </Tooltip>
  ),
};
