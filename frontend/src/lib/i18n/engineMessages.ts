// Localized engine messages — single source of truth shared with the
// Python backend (backend/app/core/messages.py loads this same JSON), so
// both engines emit identical analysis output per locale.
import catalog from "./engine_messages.json";
import type { Locale } from "./dictionaries";

export type EngineMessages = (typeof catalog)["es"];

export function engineMessages(locale: Locale): EngineMessages {
  return (catalog as Record<string, EngineMessages>)[locale] ?? catalog.es;
}

export function render(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) =>
    k in params ? String(params[k]) : m
  );
}

interface IssueLike {
  type?: string;
  message: string;
  page?: number;
  source?: string;
  params?: Record<string, string | number>;
}

const ISSUE_KEYS: Record<string, string> = {
  multi_column_detected: "multi_column_detected",
  parser_error: "parser_error",
  parser_warning: "parser_warning",
  length_warning: "length_warning",
  contact_missing: "contact_missing",
  contact_warning: "contact_warning",
};

/** Re-render a stored formatting issue's message in the given locale. */
export function localizeIssue<T extends IssueLike>(issue: T, locale: Locale): T {
  const msgs = engineMessages(locale).issues as Record<string, string>;
  const params: Record<string, string | number> = { ...(issue.params ?? {}) };
  if (issue.page !== undefined && !("page" in params)) params.page = issue.page;
  let key: string | undefined;
  if (issue.type === "table_detected") {
    key = issue.source === "docx" ? "table_detected_docx" : "table_detected_pdf";
  } else if (issue.type) {
    key = ISSUE_KEYS[issue.type];
  }
  if (key && msgs[key]) {
    return { ...issue, message: render(msgs[key], params) };
  }
  return issue;
}
