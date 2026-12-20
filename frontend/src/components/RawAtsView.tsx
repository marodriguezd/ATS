import React, { useState } from "react";
import { Eye, Copy, Check, Info, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";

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
        <div className="bg-tertiary-container/50 border border-tertiary/30 rounded-xl p-4 flex items-start gap-x-3">
          <AlertTriangle className="w-5 h-5 text-tertiary shrink-0 mt-0.5" />
          <div className="text-xs text-on-tertiary-container leading-relaxed">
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
        </div>
      )}

      {isMultiColumn && untangledText && (
        <div className="flex items-center gap-x-2 bg-muted p-1 rounded-xl self-start">
          <button
            onClick={() => setActiveMode("naive")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-x-1.5 ${
              activeMode === "naive"
                ? "bg-error text-on-error shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{t.raw.modeNaive}</span>
          </button>

          <button
            onClick={() => setActiveMode("untangled")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-x-1.5 ${
              activeMode === "untangled"
                ? "bg-primary text-on-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t.raw.modeUntangled}</span>
          </button>
        </div>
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

          <button
            onClick={handleCopy}
            className="flex items-center gap-x-1.5 bg-surface-high hover:bg-surface-highest text-muted-foreground/70 text-xs px-2.5 py-1 rounded-md transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-secondary" />
                <span role="status" className="text-secondary">{t.raw.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-muted-foreground/70" />
                <span>{t.raw.copy}</span>
              </>
            )}
          </button>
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
