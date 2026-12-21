"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { FleetNav } from "@/components/FleetNav";
import { AuditView } from "@/components/AuditView";
import { BuilderView } from "@/components/BuilderView";
import { SettingsView } from "@/components/SettingsView";
import { Toaster } from "@/components/ui/sonner";
import { api } from "@/lib/api";
import { I18nProvider, useI18n } from "@/lib/i18n/I18nProvider";

function Shell() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"audit" | "builder" | "settings">("audit");
  const [geminiConfigured, setGeminiConfigured] = useState(false);

  const checkSettings = async () => {
    try {
      const data = await api.getSettings();
      setGeminiConfigured(Boolean(data.gemini_api_key_configured));
    } catch {
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .getSettings()
      .then((data) => {
        if (!cancelled) setGeminiConfigured(Boolean(data.gemini_api_key_configured));
      })
      .catch(() => {
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans lg:pl-[84px]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:bg-primary focus:text-on-primary focus:px-3 focus:py-2 focus:rounded-lg focus:text-xs focus:font-bold"
      >
        {t.header.skipToContent}
      </a>
      <Header />
      <FleetNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        geminiConfigured={geminiConfigured}
      />

      <main id="main" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8">
        {activeTab === "audit" && <AuditView />}
        {activeTab === "builder" && <BuilderView />}
        {activeTab === "settings" && <SettingsView onSettingsSaved={checkSettings} />}
      </main>

      <footer className="border-t border-outline/40 bg-surface py-4 text-center text-xs text-muted-foreground">
        <p>{t.page.footer}</p>
      </footer>

      <Toaster />
    </div>
  );
}

export default function Home() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  );
}
