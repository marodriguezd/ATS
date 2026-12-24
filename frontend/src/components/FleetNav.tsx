import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { LOCALES, type Locale } from "@/lib/i18n/dictionaries";
import { ShieldCheck, FileText, Settings, Layers, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type AppTab = "audit" | "builder" | "settings";

interface FleetNavProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  geminiConfigured: boolean;
}

const RAIL_LOCALE_CLASS =
  "h-auto flex-none rounded-md px-2 py-1 text-xs font-bold uppercase text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:bg-surface data-[state=on]:text-primary data-[state=on]:shadow-xs data-[state=on]:hover:bg-surface data-[state=on]:hover:text-primary";

/**
 * The fleet's canonical responsive navigation (Zen is the reference):
 * a floating bottom bar on mobile, the same destinations in a left
 * rail on desktop, same style in both orientations of the layout.
 * The top header keeps brand and actions below the lg breakpoint;
 * the rail absorbs them on desktop.
 */
export const FleetNav: React.FC<FleetNavProps> = ({
  activeTab,
  setActiveTab,
  geminiConfigured,
}) => {
  const { t, locale, setLocale } = useI18n();

  const destinations: { id: AppTab; icon: typeof Layers; label: string }[] = [
    { id: "audit", icon: Layers, label: t.header.tabAudit },
    { id: "builder", icon: FileText, label: t.header.tabBuilder },
    { id: "settings", icon: Settings, label: t.header.tabSettings },
  ];

  const dot = (id: AppTab) =>
    id === "settings" && geminiConfigured ? (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="size-2 rounded-full bg-primary"></span>
        </TooltipTrigger>
        <TooltipContent>{t.header.geminiActive}</TooltipContent>
      </Tooltip>
    ) : null;

  return (
    <>
      {/* Mobile: floating bottom bar */}
      <nav
        aria-label={t.header.primaryNav}
        className="lg:hidden fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md rounded-[1.75rem] border border-outline/40 bg-surface-high/85 p-1.5 shadow-lg backdrop-blur-md"
      >
        <div className="flex">
          {destinations.map(({ id, icon: Icon, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-island-segment px-2 py-1.5 text-[11px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary-container text-on-primary-container"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Icon className="size-[22px]" />
                  {dot(id)}
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop: left rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col items-center border-r border-outline/40 bg-surface-high/80 py-4 backdrop-blur-md lg:flex">
        <div className="bg-primary text-on-primary p-2 rounded-xl flex items-center justify-center shadow-sm">
          <ShieldCheck className="size-6" />
        </div>

        <nav
          aria-label={t.header.primaryNav}
          className="mt-6 flex flex-1 flex-col items-center gap-1"
        >
          {destinations.map(({ id, icon: Icon, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={active ? "page" : undefined}
                className="group flex w-16 flex-col items-center gap-1 rounded-2xl py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={cn(
                    "flex h-8 w-12 items-center justify-center gap-1 rounded-2xl transition-colors",
                    active
                      ? "bg-primary-container text-on-primary-container"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  <Icon className="size-[22px]" />
                  {dot(id)}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-semibold",
                    active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2">
          <ToggleGroup
            type="single"
            value={locale}
            onValueChange={(v) => {
              if (v) setLocale(v as Locale);
            }}
            aria-label={t.header.language}
            className="flex-col gap-y-0.5 bg-muted p-1 rounded-lg"
          >
            {LOCALES.map((l) => (
              <ToggleGroupItem
                key={l}
                value={l}
                aria-current={locale === l ? true : undefined}
                className={RAIL_LOCALE_CLASS}
              >
                {l}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="size-auto rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <a
                  href="https://github.com/marodriguezd/ATS/blob/main/ABOUT.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.header.about}
                >
                  <BookOpen className="size-4" />
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t.header.aboutTitle}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="size-auto rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <a
                  href="https://github.com/marodriguezd/ATS"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.header.githubTitle}
                >
              <svg className="size-4 fill-current" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t.header.githubTitle}</TooltipContent>
          </Tooltip>
        </div>
      </aside>
    </>
  );
};
