import React, { useState } from "react";
import { Eye, Copy, Check, Info, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface RawAtsViewProps {
  rawText: string;
  untangledText?: string;
  isMultiColumn?: boolean;
  hasTables?: boolean;
}

export const RawAtsView: React.FC<RawAtsViewProps> = ({
  rawText,
  untangledText,
  isMultiColumn,
  hasTables,
}) => {
  const { t } = useI18n();
  const [activeMode, setActiveMode] = useState<"naive" | "untangled">("naive");
  const [copied, setCopied] = useState(false);

  const currentDisplay = activeMode === "naive" ? rawText : (untangledText || rawText);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentDisplay);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-4">
      {(isMultiColumn || hasTables) && (
        <Alert className="flex items-start gap-x-3 border-tertiary/30 bg-tertiary-container/50 p-4 text-on-tertiary-container [&>svg]:size-5 [&>svg]:text-tertiary">
          <AlertTriangle className="shrink-0" />
          <div className="text-xs leading-relaxed">
            <span className="font-bold">{t.raw.warningTitle}</span>
            {isMultiColumn && (
              <p className="mt-0.5">
                • <b>{t.raw.multiColumnBold}</b>{t.raw.multiColumnRest}
              </p>
            )}
            {hasTables && (
              <p className="mt-0.5">
                • <b>{t.raw.tablesBold}</b>{t.raw.tablesRest}
              </p>
            )}
          </div>
        </Alert>
      )}

      {isMultiColumn && untangledText && (
        <ToggleGroup
          type="single"
          value={activeMode}
          onValueChange={(v) => {
            if (v) setActiveMode(v as "naive" | "untangled");
          }}
          className="gap-x-2 bg-muted p-1 self-start"
        >
          <ToggleGroupItem
            value="naive"
            className="h-auto flex-none gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:bg-error data-[state=on]:text-on-error data-[state=on]:shadow-xs data-[state=on]:hover:bg-error data-[state=on]:hover:text-on-error first:rounded-l-lg last:rounded-r-lg"
          >
            <AlertTriangle className="size-3.5" />
            <span>{t.raw.modeNaive}</span>
          </ToggleGroupItem>

          <ToggleGroupItem
            value="untangled"
            className="h-auto flex-none gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:bg-primary data-[state=on]:text-on-primary data-[state=on]:shadow-xs data-[state=on]:hover:bg-primary data-[state=on]:hover:text-on-primary first:rounded-l-lg last:rounded-r-lg"
          >
            <CheckCircle2 className="size-3.5" />
            <span>{t.raw.modeUntangled}</span>
          </ToggleGroupItem>
        </ToggleGroup>
      )}

      <div className="bg-surface border border-outline/40 rounded-2xl overflow-hidden shadow-xs">
        <div className="bg-surface-high text-muted-foreground/70 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-x-2">
            <Eye className="w-4 h-4 text-secondary" />
            <span className="text-xs font-mono font-semibold tracking-wide uppercase">
              {activeMode === "naive"
                ? t.raw.flowNaive
                : t.raw.flowUntangled}
            </span>
          </div>

          <Button
            variant="ghost"
            onClick={handleCopy}
            className="h-auto gap-1.5 rounded-md bg-surface-high px-2.5 py-1 text-xs font-normal text-muted-foreground/70 has-[>svg]:px-2.5 hover:bg-surface-highest hover:text-muted-foreground/70"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-secondary" />
                <span role="status" className="text-secondary">{t.raw.copied}</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5 text-muted-foreground/70" />
                <span>{t.raw.copy}</span>
              </>
            )}
          </Button>
        </div>

        <div className="p-4 bg-background font-mono text-xs text-muted-foreground/70 overflow-x-auto max-h-[500px] leading-relaxed whitespace-pre-wrap select-all">
          {currentDisplay || t.raw.empty}
        </div>

        <div className="p-3 bg-muted border-t border-outline/40 text-xs text-muted-foreground flex items-center gap-x-2">
          <Info className="w-4 h-4 text-secondary shrink-0" />
          <span>
            <b>{t.raw.goldenBold}</b>{t.raw.goldenRest1}<b>{t.raw.goldenBold2}</b>{t.raw.goldenRest2}
          </span>
        </div>
      </div>
    </div>
  );
};
