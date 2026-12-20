import React, { useState, useEffect } from "react";
import { Key, Shield, Check, Save, Cpu } from "lucide-react";
import { api } from "@/lib/api";
import { LOCAL_MODELS, DEFAULT_LOCAL_MODEL_ID } from "@/lib/localLlm/registry";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface SettingsViewProps {
  onSettingsSaved?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onSettingsSaved }) => {
  const { t } = useI18n();
  const [geminiKey, setGeminiKey] = useState("");
  const [provider, setProvider] = useState("gemini");
  const [localEnabled, setLocalEnabled] = useState(false);
  const [localModelId, setLocalModelId] = useState(DEFAULT_LOCAL_MODEL_ID);
  const [maskedGemini, setMaskedGemini] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const applySettings = (data: Awaited<ReturnType<typeof api.getSettings>>) => {
    setMaskedGemini(data.gemini_api_key_masked || "");
    setProvider(data.default_provider || "gemini");
    setLocalEnabled(Boolean(data.local_enabled));
    if (data.local_model_id) setLocalModelId(data.local_model_id);
  };

  const loadSettings = async () => {
    try {
      applySettings(await api.getSettings());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .getSettings()
      .then((data) => {
        if (!cancelled) applySettings(data);
      })
      .catch((e) => {
        if (!cancelled) console.error(e);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);
    try {
      const updatePayload: Parameters<typeof api.updateSettings>[0] = {
        default_provider: provider,
        local_enabled: localEnabled,
        local_model_id: localModelId,
      };
      if (geminiKey.trim()) updatePayload.gemini_api_key = geminiKey.trim();

      await api.updateSettings(updatePayload);
      setSavedSuccess(true);
      setGeminiKey("");
      await loadSettings();
      if (onSettingsSaved) onSettingsSaved();
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert(t.settings.saveError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="bg-surface border border-outline/40 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-x-3 pb-4 border-b border-outline/25">
          <div className="bg-primary-container/45 text-primary p-2.5 rounded-xl">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              {t.settings.title}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t.settings.subtitle}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-5 pt-5">
          <div>
            <label className="text-xs font-bold text-foreground/85 uppercase tracking-wide block mb-1.5">
              {t.settings.providerLabel}
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setProvider("gemini")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  provider === "gemini"
                    ? "border-primary bg-primary-container/45 text-on-primary-container font-bold shadow-2xs"
                    : "border-outline/40 bg-surface text-foreground/85 hover:bg-muted"
                }`}
              >
                <div className="text-xs font-bold">Google Gemini</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {t.settings.geminiDesc}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setProvider("local_hf")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  provider === "local_hf"
                    ? "border-primary bg-primary-container/45 text-on-primary-container font-bold shadow-2xs"
                    : "border-outline/40 bg-surface text-foreground/85 hover:bg-muted"
                }`}
              >
                <div className="text-xs font-bold">Local HF</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {t.settings.localHfDesc}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setProvider("heuristic")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  provider === "heuristic"
                    ? "border-primary bg-primary-container/45 text-on-primary-container font-bold shadow-2xs"
                    : "border-outline/40 bg-surface text-foreground/85 hover:bg-muted"
                }`}
              >
                <div className="text-xs font-bold">Heuristic</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {t.settings.heuristicDesc}
                </div>
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="settings-gemini-key" className="text-xs font-bold text-foreground/85 uppercase tracking-wide">
                {t.settings.geminiKeyLabel}
              </label>
              {maskedGemini && (
                <span className="text-[11px] text-primary font-semibold bg-primary-container/45 px-2 py-0.5 rounded-md">
                  {t.settings.activeKey(maskedGemini)}
                </span>
              )}
            </div>
            <input
              id="settings-gemini-key"
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder={maskedGemini ? t.settings.replaceKeyPlaceholder : "AIzaSy..."}
              className="w-full text-xs p-3 border border-outline/60 rounded-xl focus:ring-2 focus:ring-primary focus:outline-hidden"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              {t.settings.geminiHint}
            </p>
          </div>

          <div className="bg-primary-container/60 border border-primary/30 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-on-primary-container uppercase tracking-wide flex items-center gap-x-1.5">
                <Cpu className="w-4 h-4 text-primary" />
                <span>{t.settings.localTitle}</span>
              </label>
              <button
                type="button"
                onClick={() => setLocalEnabled(!localEnabled)}
                className={`text-[11px] font-bold px-3 py-1 rounded-full transition-colors ${
                  localEnabled ? "bg-primary text-on-primary" : "bg-surface text-muted-foreground border border-outline/60"
                }`}
              >
                {localEnabled ? t.settings.localOn : t.settings.localEnable}
              </button>
            </div>
            <p className="text-[11px] text-on-primary-container/80 leading-snug">
              {t.settings.localDesc}
            </p>
            <select
              aria-label={t.settings.localTitle}
              value={localModelId}
              onChange={(e) => setLocalModelId(e.target.value)}
              className="w-full text-xs p-2.5 bg-surface border border-primary/30 rounded-xl text-foreground font-medium"
            >
              {LOCAL_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} · {m.sizeLabel} · {m.hfRepo}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-muted-foreground">
              {t.settings.localWebgpuNote}
            </p>
          </div>

          <div className="bg-muted border border-outline/40 rounded-xl p-3 flex items-start gap-x-2 text-[11px] text-muted-foreground">
            <Shield className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>
              {t.settings.securityNote}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
            {savedSuccess ? (
              <span role="status" className="text-xs text-primary font-bold flex items-center gap-x-1">
                <Check className="w-4 h-4" />
                <span>{t.settings.saved}</span>
              </span>
            ) : <span />}

            <button
              type="submit"
              disabled={isSaving}
              className="bg-primary hover:bg-primary/85 text-on-primary font-bold text-xs py-2.5 px-5 rounded-xl transition-all shadow-xs flex items-center gap-x-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? t.settings.saving : t.settings.save}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
