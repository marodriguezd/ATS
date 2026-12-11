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
    <div className="space-y-4">
      {/* Alert banner if design issues detected */}
      {(isMultiColumn || hasTables) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-relaxed">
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

      {/* Mode Selector if multi-column */}
      {isMultiColumn && untangledText && (
        <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl self-start">
          <button
            onClick={() => setActiveMode("naive")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeMode === "naive"
                ? "bg-rose-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{t.raw.modeNaive}</span>
          </button>

          <button
            onClick={() => setActiveMode("untangled")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${
              activeMode === "untangled"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t.raw.modeUntangled}</span>
          </button>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="bg-slate-900 text-slate-100 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Eye className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono font-semibold tracking-wide uppercase">
              {activeMode === "naive"
                ? t.raw.flowNaive
                : t.raw.flowUntangled}
            </span>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-md transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">{t.raw.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>{t.raw.copy}</span>
              </>
            )}
          </button>
        </div>

        <div className="p-4 bg-slate-950 font-mono text-xs text-slate-300 overflow-x-auto max-h-[500px] leading-relaxed whitespace-pre-wrap select-all">
          {currentDisplay || t.raw.empty}
        </div>

        <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex items-center space-x-2">
          <Info className="w-4 h-4 text-sky-600 shrink-0" />
          <span>
            <b>{t.raw.goldenBold}</b>{t.raw.goldenRest1}<b>{t.raw.goldenBold2}</b>{t.raw.goldenRest2}
          </span>
        </div>
      </div>
    </div>
  );
};
