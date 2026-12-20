import React, { useState } from "react";
import { Bot, Send, Loader2, ShieldCheck } from "lucide-react";
import { api, AuditResult } from "@/lib/api";
import { getLoadedLocalModelId, hasWebGPU, onLocalLlmProgress } from "@/lib/localLlm/engine";
import { getLocalModel } from "@/lib/localLlm/registry";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface AssistantViewProps {
  resumeText?: string;
  jobText?: string;
  auditResult?: AuditResult | null;
}

interface Msg {
  role: "user" | "assistant";
  text: string;
  engine?: string;
}

export const AssistantView: React.FC<AssistantViewProps> = ({ resumeText = "", jobText = "", auditResult = null }) => {
  const { t, locale } = useI18n();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string>("");
  const webgpu = typeof window !== "undefined" && hasWebGPU();
  const loadedId = typeof window !== "undefined" ? getLoadedLocalModelId() : null;

  const send = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    try {
      onLocalLlmProgress((pct, text) => setProgress(`${pct}% · ${text}`));
      const auditSummary = auditResult
        ? `overall ${auditResult.overall_score}, breakdown ${JSON.stringify(auditResult.breakdown)}, ` +
          `missing keywords: ${(auditResult.keyword_details.missing_keywords ?? []).slice(0, 10).join(", ")}, ` +
          `weak bullets: ${(auditResult.impact_details.weak_bullets_examples ?? []).slice(0, 3).join(" | ")}`
        : "";
      const res = await api.askAssistant(question, {
        resumeText,
        jobText,
        auditSummary,
        provider: "local",
        locale,
      });
      setMessages((m) => [...m, { role: "assistant", text: res.answer, engine: res.engine }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: t.assistant.error, engine: "error" }]);
    } finally {
      setBusy(false);
      setProgress("");
    }
  };

  return (
    <div className="bg-surface border border-outline/40 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-outline/25 pb-3">
        <div>
          <h3 className="text-base font-bold text-foreground flex items-center gap-x-2">
            <Bot className="w-5 h-5 text-primary" />
            <span>{t.assistant.title}</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {getLocalModel(
              typeof window !== "undefined" ? localStorage.getItem("ats_local_model_id") : null
            ).name}{" "}
            · {t.assistant.onDevice} · {t.assistant.noInvent}
            {loadedId ? ` · ${t.assistant.loaded}` : ""}
            {!webgpu && ` · ${t.assistant.noWebgpu}`}
            {progress && ` · ${progress}`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {t.assistant.suggestions.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            disabled={busy}
            className="text-[11px] px-2.5 py-1 rounded-full bg-muted border border-outline/40 text-foreground/85 hover:bg-primary-container/45 hover:text-on-primary-container disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <p className="text-xs text-muted-foreground/70 text-center py-6">
            {t.assistant.empty}
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-xs p-3 rounded-xl leading-relaxed whitespace-pre-wrap ${
              m.role === "user" ? "bg-primary text-on-primary ml-8" : "bg-muted border border-outline/40 text-foreground mr-8"
            }`}
          >
            {m.text}
            {m.role === "assistant" && m.engine && (
              <div className="text-[10px] text-muted-foreground/70 mt-1">{t.assistant.engine} {m.engine}</div>
            )}
          </div>
        ))}
        {busy && (
          <div role="status" className="flex items-center gap-x-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t.assistant.generating}</span>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-x-2"
      >
        <input
          aria-label={t.assistant.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.assistant.placeholder}
          className="flex-1 text-xs p-2.5 border border-outline/60 rounded-xl focus:ring-2 focus:ring-primary focus:outline-hidden"
        />
        <button
          type="submit"
          aria-label={t.assistant.send}
          disabled={busy || !input.trim()}
          className="bg-primary hover:bg-primary/85 text-on-primary p-2.5 rounded-xl disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      <div className="flex items-start gap-x-2 text-[11px] text-muted-foreground bg-muted border border-outline/40 rounded-xl p-2.5">
        <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <span>
          {t.assistant.privacy}
        </span>
      </div>
    </div>
  );
};
