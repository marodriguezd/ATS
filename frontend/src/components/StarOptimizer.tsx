import React, { useState } from "react";
import { Sparkles, Copy, Check, Wand2, Lightbulb, Target, Cpu } from "lucide-react";
import { api, isLocalLlmEnabled, getLocalModelId } from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface StarOptimizerProps {
  weakBullets?: string[];
  missingKeywords?: string[];
  jobDescription?: string;
  currentSummary?: string;
}

const TAB_TRIGGER_CLASS =
  "h-auto flex-none rounded-md px-3 py-1 text-xs font-semibold data-[state=inactive]:hover:text-foreground data-[state=active]:shadow-xs";

const ACTION_BUTTON_CLASS = "h-auto w-full gap-x-2 px-4 py-2.5 text-xs has-[>svg]:px-4";

const COPY_BUTTON_CLASS =
  "h-auto gap-x-1 rounded-md border-outline/40 bg-surface px-2 py-1 text-xs font-normal text-muted-foreground shadow-none hover:bg-surface hover:text-primary has-[>svg]:px-2";

const WEAK_BULLET_ITEM_CLASS =
  "h-auto w-full min-w-0 flex-none justify-start whitespace-normal rounded-lg border border-outline/40 bg-muted p-2 text-left text-xs font-normal text-foreground/85 shadow-none hover:bg-muted hover:text-foreground/85 first:rounded-l-lg last:rounded-r-lg data-[state=on]:border-primary/30 data-[state=on]:bg-primary-container/45 data-[state=on]:font-medium data-[state=on]:text-on-primary-container data-[state=on]:hover:bg-primary-container/45 data-[state=on]:hover:text-on-primary-container";

const KEYWORD_ITEM_CLASS =
  "h-auto min-w-0 flex-none rounded-full border border-outline/40 bg-muted px-2.5 py-1 text-xs font-normal text-foreground/85 shadow-none hover:bg-surface-highest hover:text-foreground/85 first:rounded-l-full last:rounded-r-full data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:font-semibold data-[state=on]:text-on-primary data-[state=on]:hover:bg-primary data-[state=on]:hover:text-on-primary";

export const StarOptimizer: React.FC<StarOptimizerProps> = ({
  weakBullets = [],
  missingKeywords = [],
  jobDescription = "",
  currentSummary = "",
}) => {
  const { t, locale } = useI18n();
  const [activeSubTab, setActiveSubTab] = useState<"bullets" | "summary">("bullets");

  const [selectedBullet, setSelectedBullet] = useState(weakBullets[0] || "");
  const [roleContext, setRoleContext] = useState("");
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewriteResult, setRewriteResult] = useState<{
    improved_star: string;
    formula_breakdown?: {
      action_verb: string;
      accomplishment_x: string;
      measurement_y: string;
      method_z: string;
    };
    why_ats_loves_it?: string;
  } | null>(null);
  const [bulletCopied, setBulletCopied] = useState(false);

  const [summaryInput, setSummaryInput] = useState(currentSummary);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaryResult, setSummaryResult] = useState<{
    tailored_summary: string;
    keywords_included?: string[];
  } | null>(null);
  const [summaryCopied, setSummaryCopied] = useState(false);

  const handleRewrite = async () => {
    if (!selectedBullet.trim()) return;
    setIsRewriting(true);
    setRewriteResult(null);
    try {
      const provider = isLocalLlmEnabled() ? "local" : undefined;
      const res = await api.rewriteBullet(selectedBullet, roleContext, selectedKeywords, provider, locale);
      setRewriteResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRewriting(false);
    }
  };

  const handleOptimizeSummary = async () => {
    setIsGeneratingSummary(true);
    setSummaryResult(null);
    try {
      const provider = isLocalLlmEnabled() ? "local" : undefined;
      const res = await api.optimizeSummary(summaryInput, jobDescription, missingKeywords, provider, locale);
      setSummaryResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const copyToClipboard = (text: string, setter: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  return (
    <div className="bg-surface border border-outline/40 rounded-2xl p-6 shadow-xs flex flex-col gap-6">
      <Tabs
        value={activeSubTab}
        onValueChange={(v) => setActiveSubTab(v as "bullets" | "summary")}
        className="contents"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline/25 pb-4">
          <div>
            <h3 className="text-base font-bold text-foreground flex items-center gap-x-2">
              <Sparkles className="w-5 h-5 text-tertiary" />
              <span>{t.star.title}</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t.star.subtitle}
            </p>
            {typeof window !== "undefined" && isLocalLlmEnabled() && (
              <p className="text-[11px] text-primary font-semibold mt-1 flex items-center gap-x-1">
                <Cpu className="w-3.5 h-3.5" />
                <span>{t.star.localBadge(getLocalModelId() ?? "")}</span>
              </p>
            )}
          </div>

          <TabsList className="h-auto gap-x-1 rounded-lg self-start sm:self-auto">
            <TabsTrigger value="bullets" className={TAB_TRIGGER_CLASS}>
              {t.star.tabBullets}
            </TabsTrigger>
            <TabsTrigger value="summary" className={TAB_TRIGGER_CLASS}>
              {t.star.tabSummary}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="bullets">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              {weakBullets.length > 0 && (
                <Field className="gap-1.5">
                  <FieldLabel className=" text-xs font-bold uppercase tracking-wide text-foreground/85">
                    {t.star.weakLabel}
                  </FieldLabel>
                  <ToggleGroup
                    type="single"
                    value={selectedBullet}
                    onValueChange={(v) => {
                      if (v) setSelectedBullet(v);
                    }}
                    className="max-h-40 w-full flex-col items-stretch gap-1.5 overflow-y-auto rounded-none pr-1"
                  >
                    {weakBullets.map((wb, idx) => (
                      <ToggleGroupItem
                        key={idx}
                        value={wb}
                        className={WEAK_BULLET_ITEM_CLASS}
                      >
                        &quot;{wb}&quot;
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </Field>
              )}

              <Field className="gap-1.5">
                <FieldLabel htmlFor="star-bullet" className=" text-xs font-bold uppercase tracking-wide text-foreground/85">
                  {t.star.bulletLabel}
                </FieldLabel>
                <Textarea
                  id="star-bullet"
                  value={selectedBullet}
                  onChange={(e) => setSelectedBullet(e.target.value)}
                  placeholder={t.star.bulletPlaceholder}
                  rows={3}
                  className="field-sizing-fixed p-3 text-xs"
                />
              </Field>

              <Field className="gap-1">
                <FieldLabel htmlFor="star-role" className=" text-xs font-bold uppercase tracking-wide text-foreground/85">
                  {t.star.roleLabel}
                </FieldLabel>
                <Input
                  id="star-role"
                  type="text"
                  value={roleContext}
                  onChange={(e) => setRoleContext(e.target.value)}
                  placeholder={t.star.rolePlaceholder}
                  className="h-auto p-2.5 text-xs"
                />
              </Field>

              {missingKeywords.length > 0 && (
                <Field className="gap-1.5">
                  <FieldLabel className=" flex items-center gap-x-1.5 text-xs font-bold uppercase tracking-wide text-foreground/85">
                    <Target className="w-3.5 h-3.5 text-error" />
                    <span>{t.star.injectLabel}</span>
                  </FieldLabel>
                  <ToggleGroup
                    type="multiple"
                    value={selectedKeywords}
                    onValueChange={setSelectedKeywords}
                    className="flex-wrap gap-1.5 rounded-none"
                  >
                    {missingKeywords.slice(0, 8).map((kw, idx) => (
                      <ToggleGroupItem
                        key={idx}
                        value={kw}
                        className={KEYWORD_ITEM_CLASS}
                      >
                        + {kw}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </Field>
              )}

              <Button
                onClick={handleRewrite}
                disabled={isRewriting || !selectedBullet.trim()}
                className={ACTION_BUTTON_CLASS}
              >
                {isRewriting ? (
                  <span>{t.star.rewriting}</span>
                ) : (
                  <>
                    <Wand2 className="size-4" />
                    <span>{t.star.rewrite}</span>
                  </>
                )}
              </Button>
            </div>

            <div className="bg-muted border border-outline/40 rounded-xl p-4 flex flex-col justify-between">
              {rewriteResult ? (
                <div className="flex flex-col gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold uppercase text-on-primary-container tracking-wide flex items-center gap-x-1">
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                        <span>{t.star.optimizedBullet}</span>
                      </span>
                      <Button
                        variant="outline"
                        onClick={() => copyToClipboard(rewriteResult.improved_star, setBulletCopied)}
                        className={COPY_BUTTON_CLASS}
                      >
                        {bulletCopied ? (
                          <>
                            <Check className="size-3.5 text-primary" />
                            <span className="text-primary font-semibold">{t.star.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" />
                            <span>{t.star.copy}</span>
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="bg-surface p-3.5 rounded-xl border border-primary/30 text-foreground text-xs font-medium leading-relaxed shadow-2xs">
                      • {rewriteResult.improved_star}
                    </div>
                  </div>

                  {rewriteResult.formula_breakdown && (
                    <div className="flex flex-col gap-2 bg-surface p-3 rounded-xl border border-outline/40 text-xs">
                      <div className="font-bold text-foreground/85 text-[11px] uppercase tracking-wide">
                        {t.star.breakdownTitle}
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                        <div className="text-muted-foreground">
                          <b className="text-foreground">{t.star.verb}</b>{" "}
                          <span className="text-primary font-semibold">
                            {rewriteResult.formula_breakdown.action_verb}
                          </span>
                        </div>
                        <div className="text-muted-foreground">
                          <b className="text-foreground">{t.star.achievement}</b>{" "}
                          {rewriteResult.formula_breakdown.accomplishment_x}
                        </div>
                        <div className="text-muted-foreground">
                          <b className="text-foreground">{t.star.metric}</b>{" "}
                          <span className="text-secondary font-semibold">
                            {rewriteResult.formula_breakdown.measurement_y}
                          </span>
                        </div>
                        <div className="text-muted-foreground">
                          <b className="text-foreground">{t.star.method}</b>{" "}
                          {rewriteResult.formula_breakdown.method_z}
                        </div>
                      </div>
                    </div>
                  )}

                  {rewriteResult.why_ats_loves_it && (
                    <Alert className="gap-x-2 rounded-lg border-primary/25 p-2.5 text-[11px]">
                      <Lightbulb />
                      <AlertDescription className="text-[11px] leading-snug text-on-primary-container">
                        {rewriteResult.why_ats_loves_it}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground/70">
                  <Sparkles className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-xs font-medium">
                    {t.star.bulletEmpty}
                  </p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="summary">
          {/* Summary Tab */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <Field className="gap-1.5">
                <FieldLabel htmlFor="star-summary" className="text-xs font-bold uppercase tracking-wide text-foreground/85">
                  {t.star.summaryLabel}
                </FieldLabel>
                <Textarea
                  id="star-summary"
                  value={summaryInput}
                  onChange={(e) => setSummaryInput(e.target.value)}
                  placeholder={t.star.summaryPlaceholder}
                  rows={5}
                  className="field-sizing-fixed p-3 text-xs"
                />
              </Field>

              <Button
                onClick={handleOptimizeSummary}
                disabled={isGeneratingSummary}
                className={ACTION_BUTTON_CLASS}
              >
                {isGeneratingSummary ? (
                  <span>{t.star.generatingSummary}</span>
                ) : (
                  <>
                    <Wand2 className="size-4" />
                    <span>{t.star.generateSummary}</span>
                  </>
                )}
              </Button>
            </div>

            <div className="bg-muted border border-outline/40 rounded-xl p-4 flex flex-col justify-between">
              {summaryResult ? (
                <div className="flex flex-col gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold uppercase text-on-primary-container tracking-wide flex items-center gap-x-1">
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                        <span>{t.star.optimizedSummary}</span>
                      </span>
                      <Button
                        variant="outline"
                        onClick={() => copyToClipboard(summaryResult.tailored_summary, setSummaryCopied)}
                        className={COPY_BUTTON_CLASS}
                      >
                        {summaryCopied ? (
                          <>
                            <Check className="size-3.5 text-primary" />
                            <span className="text-primary font-semibold">{t.star.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" />
                            <span>{t.star.copy}</span>
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="bg-surface p-3.5 rounded-xl border border-primary/30 text-foreground text-xs leading-relaxed shadow-2xs">
                      {summaryResult.tailored_summary}
                    </div>
                  </div>

                  {summaryResult.keywords_included && (
                    <div className="bg-surface p-3 rounded-xl border border-outline/40 text-xs">
                      <div className="font-bold text-foreground/85 text-[11px] mb-1">
                        {t.star.keywordsIncluded}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {summaryResult.keywords_included.map((k: string, i: number) => (
                          <span key={i} className="bg-primary-container/45 text-on-primary-container px-2 py-0.5 rounded-full text-[10px] font-semibold border border-primary/30">
                            ✓ {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground/70">
                  <Sparkles className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-xs font-medium">
                    {t.star.summaryEmpty}
                  </p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
