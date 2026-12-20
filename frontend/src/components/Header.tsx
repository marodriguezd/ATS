import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { LOCALES, type Locale } from "@/lib/i18n/dictionaries";
import { ShieldCheck, FileText, Settings, Layers, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface HeaderProps {
  activeTab: "audit" | "builder" | "settings";
  setActiveTab: (tab: "audit" | "builder" | "settings") => void;
  geminiConfigured: boolean;
}

const NAV_ITEM_CLASS =
  "h-auto flex-none rounded-lg px-3.5 py-1.5 font-semibold text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:bg-surface data-[state=on]:text-primary data-[state=on]:shadow-xs data-[state=on]:hover:bg-surface data-[state=on]:hover:text-primary first:rounded-l-lg last:rounded-r-lg";

const LOCALE_ITEM_CLASS =
  "h-auto flex-none rounded-md px-2 py-1 text-xs font-bold uppercase text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:bg-surface data-[state=on]:text-primary data-[state=on]:shadow-xs data-[state=on]:hover:bg-surface data-[state=on]:hover:text-primary first:rounded-l-md last:rounded-r-md";

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  geminiConfigured,
}) => {
  const { t, locale, setLocale } = useI18n();
  return (
    <header className="border-b border-outline/40 bg-surface-high/80 backdrop-blur-md sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-x-3">
          <div className="bg-primary text-on-primary p-2 rounded-xl flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">
              ATS Resume Suite
            </h1>
            <p className="text-xs text-muted-foreground font-medium">
              {t.header.tagline}
            </p>
          </div>
        </div>

        <nav>
          <ToggleGroup
            type="single"
            value={activeTab}
            onValueChange={(v) => {
              if (v) setActiveTab(v as HeaderProps["activeTab"]);
            }}
            className="gap-x-1 bg-muted p-1 rounded-xl"
          >
            <ToggleGroupItem
              value="audit"
              aria-current={activeTab === "audit" ? "page" : undefined}
              className={NAV_ITEM_CLASS}
            >
              <Layers className="w-4 h-4" />
              <span>{t.header.tabAudit}</span>
            </ToggleGroupItem>

            <ToggleGroupItem
              value="builder"
              aria-current={activeTab === "builder" ? "page" : undefined}
              className={NAV_ITEM_CLASS}
            >
              <FileText className="w-4 h-4" />
              <span>{t.header.tabBuilder}</span>
            </ToggleGroupItem>

            <ToggleGroupItem
              value="settings"
              aria-current={activeTab === "settings" ? "page" : undefined}
              className={NAV_ITEM_CLASS}
            >
              <Settings className="w-4 h-4" />
              <span>{t.header.tabSettings}</span>
              {geminiConfigured && (
                <span className="w-2 h-2 rounded-full bg-primary" title={t.header.geminiActive}></span>
              )}
            </ToggleGroupItem>
          </ToggleGroup>
        </nav>

        <ToggleGroup
          type="single"
          value={locale}
          onValueChange={(v) => {
            if (v) setLocale(v as Locale);
          }}
          aria-label={t.header.language}
          className="gap-x-1 bg-muted p-1 rounded-lg"
        >
          {LOCALES.map((l) => (
            <ToggleGroupItem
              key={l}
              value={l}
              aria-current={locale === l ? true : undefined}
              className={LOCALE_ITEM_CLASS}
            >
              {l}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="flex items-center gap-x-2">
          <Button
            asChild
            variant="outline"
            className="h-auto rounded-lg border-outline/40 bg-muted px-3 py-1.5 text-xs gap-x-1.5 text-foreground/85 hover:bg-primary-container/45 hover:text-primary has-[>svg]:px-3"
          >
            <a
              href="https://github.com/marodriguezd/ATS/blob/main/ABOUT.md"
              target="_blank"
              rel="noopener noreferrer"
              title={t.header.aboutTitle}
            >
              <BookOpen className="size-3.5 text-primary" />
              <span className="hidden sm:inline">{t.header.about}</span>
            </a>
          </Button>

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
              title={t.header.githubTitle}
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
};
