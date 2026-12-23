import React, { useState, useEffect } from "react";
import { Key, Shield, Check, Save, Cpu } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { LOCAL_MODELS, DEFAULT_LOCAL_MODEL_ID } from "@/lib/localLlm/registry";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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
      toast.error(t.settings.saveError);
    } finally {
      setIsSaving(false);
    }
  };

  const providerItemClassName =
    "h-auto flex-col items-start justify-start gap-0 whitespace-normal rounded-xl border border-outline/40 bg-surface p-3 text-left text-foreground/85 shadow-none hover:bg-muted data-[state=on]:border-primary data-[state=on]:bg-primary-container/45 data-[state=on]:font-bold data-[state=on]:text-on-primary-container data-[state=on]:shadow-2xs data-[state=on]:hover:bg-primary-container/45";

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <Card className="gap-0 p-6">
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
          <Field className="gap-1.5">
            <FieldLabel className="text-xs font-bold text-foreground/85 uppercase tracking-wide">
              {t.settings.providerLabel}
            </FieldLabel>
            <ToggleGroup
              type="single"
              value={provider}
              onValueChange={(value) => {
                if (value) setProvider(value);
              }}
              aria-label={t.settings.providerLabel}
              className="grid w-full grid-cols-3 gap-3"
            >
              <ToggleGroupItem type="button" value="gemini" className={providerItemClassName}>
                <div className="text-xs font-bold">Google Gemini</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {t.settings.geminiDesc}
                </div>
              </ToggleGroupItem>

              <ToggleGroupItem type="button" value="local_hf" className={providerItemClassName}>
                <div className="text-xs font-bold">Local HF</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {t.settings.localHfDesc}
                </div>
              </ToggleGroupItem>

              <ToggleGroupItem type="button" value="heuristic" className={providerItemClassName}>
                <div className="text-xs font-bold">Heuristic</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {t.settings.heuristicDesc}
                </div>
              </ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field className="gap-0">
            <div className="flex items-center justify-between mb-1">
              <FieldLabel htmlFor="settings-gemini-key" className="text-xs font-bold text-foreground/85 uppercase tracking-wide">
                {t.settings.geminiKeyLabel}
              </FieldLabel>
              {maskedGemini && (
                <span className="text-[11px] text-primary font-semibold bg-primary-container/45 px-2 py-0.5 rounded-md">
                  {t.settings.activeKey(maskedGemini)}
                </span>
              )}
            </div>
            <Input
              id="settings-gemini-key"
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder={maskedGemini ? t.settings.replaceKeyPlaceholder : "AIzaSy..."}
              className="h-auto w-full border-outline/60 p-3 text-xs"
            />
            <FieldDescription className="mt-1 text-[11px]">
              {t.settings.geminiHint}
            </FieldDescription>
          </Field>

          <div className="bg-primary-container/60 border border-primary/30 rounded-xl p-4 flex flex-col gap-3">
            <Field orientation="horizontal" className="justify-between">
              <FieldLabel className="text-xs font-bold text-on-primary-container uppercase tracking-wide flex items-center gap-x-1.5">
                <Cpu className="w-4 h-4 text-primary" />
                <span>{t.settings.localTitle}</span>
              </FieldLabel>
              <div className="flex items-center gap-x-2">
                <span className="text-[11px] font-bold text-on-primary-container">
                  {localEnabled ? t.settings.localOn : t.settings.localEnable}
                </span>
                <Switch
                  checked={localEnabled}
                  onCheckedChange={setLocalEnabled}
                  aria-label={t.settings.localTitle}
                />
              </div>
            </Field>
            <p className="text-[11px] text-on-primary-container/80 leading-snug">
              {t.settings.localDesc}
            </p>
            <Select value={localModelId} onValueChange={setLocalModelId}>
              <SelectTrigger
                aria-label={t.settings.localTitle}
                className="w-full border-primary/30 bg-surface text-xs font-medium"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LOCAL_MODELS.map((m) => (
                  <SelectItem key={m.id} value={m.id} className="text-xs">
                    {m.name} · {m.sizeLabel} · {m.hfRepo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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

            <Button
              type="submit"
              disabled={isSaving}
              className="h-auto px-5 py-2.5 text-xs font-bold"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? t.settings.saving : t.settings.save}</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
