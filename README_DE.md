# ATS Resume Suite

Ein **transparenter, heuristischer Analyzer und Optimierer für Lebensläufe und ihre ATS-Lesbarkeit**. Er untersucht, wie sich Dokumentstruktur, Extraktionsreihenfolge, Keyword-Abgleich, Nachweisqualität und Formatierung auf automatisierte Vorauswahlverfahren auswirken können, und erklärt jeden Befund mit Beobachtungen und Grenzen.

Punktzahlen sind **heuristische Audit-Signale (0–100 pro Kategorie), keine Vorhersagen über Einstellungsentscheidungen**. Dieses Projekt bildet **kein** proprietäres ATS-Produkt nach (Workday, Taleo, Greenhouse, Lever, iCIMS, SAP SuccessFactors), deren Interna proprietär sind und je nach Arbeitgeberkonfiguration variieren. Es erhebt keinen Anspruch auf Kompatibilitätszertifizierung, Annahmewahrscheinlichkeit oder Gleichwertigkeit mit Herstellersystemen.

[![CI](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml/badge.svg)](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-emerald?style=flat&logo=github)](https://marodriguezd.github.io/ATS/)

Live-Demo (statische Standalone-App, kein Backend): https://marodriguezd.github.io/ATS/

[English](README.md) · [Español](README_ES.md) · **Deutsch** · [Français](README_FR.md) · [Italiano](README_IT.md) · [中文](README_ZH.md)

## Screenshots

![Lebenslauf hochladen](docs/screenshots/01-upload.png)

![Analyse mit Kategoriebewertungen](docs/screenshots/02-analysis-scores.png)

![Abgleich mit einem Stellenangebot](docs/screenshots/03-job-match.png)

![Auto-Korrektur und Export](docs/screenshots/04-autofix-export.png)

## Was es tut / was es nicht tut

Es tut:

- Text aus PDF/DOCX/TXT extrahieren, mit Signalen für Layoutrisiken (mehrspaltige Lesereihenfolge, Tabellen, Seitenzahl).
- Standardabschnitte eines Lebenslaufs erkennen (ES/EN, akzentunabhängig), wobei `experience` und `projects` strikt getrennt bleiben.
- Kontaktdaten extrahieren (E-Mail/Telefon/LinkedIn/GitHub) mit Validierung (z. B. werden Jahreszahlen nie für Telefonnummern gehalten).
- Eine Stellenbeschreibung in Keyword-Signale der Klassen REQUIRED / PREFERRED / CONTEXTUAL zerlegen.
- Keywords über dokumentierte lexikalische Alias-Klassen abgleichen (EXACT / ALIAS / NORMALIZED / RELATED / ABSENT): lexikalischer Abgleich, keine echte NLP-Semantik.
- Parseability, Keyword Alignment, Evidence Strength und Formatting Risk bewerten, mit Erklärung und Grenzen pro Kategorie in jeder Antwort.
- SICHERES Auto-Fix anbieten: nur Umordnen und Normalisieren. Fehlende Daten bleiben fehlend und werden mit ausdrücklichen Warnhinweisen markiert; sachliche Inhalte werden nie erfunden.
- Kanonisches ATS-freundliches PDF (A4), DOCX und TXT exportieren, abgesichert durch Export→Erneut-Parsen-Invariantentests.
- Optional beim Umschreiben per LLM helfen, unter strengen Faktizitätsregeln (keine erfundenen Kennzahlen, Arbeitgeber oder Daten), mit einem deterministischen, wahrheitsgemäßen Fallback.
- Gespeicherte Daten löschen, einzeln oder alles auf einmal: eine Analyse, einen gespeicherten Lebenslauf samt seiner Analysen, eine Stellenbeschreibung (ihre Analysen bleiben, unverknüpft) oder sämtliche Lebensläufe, Stellen und Analysen in einem bestätigten Löschvorgang. Dasselbe Löschen funktioniert in der Standalone-Demo gegen ihren lokalen Speicher.

Es tut nicht:

- Das Verhalten irgendeines kommerziellen ATS nachbilden, simulieren oder garantieren.
- Kompatibilitätsergebnisse, Zertifizierung oder Annahmewahrscheinlichkeit versprechen.
- Berufserfahrung, Daten, Abschlüsse, Kontaktdaten oder Kennzahlen erfinden.

## Architektur

- **Backend** (`backend/`): FastAPI + SQLAlchemy/SQLite. Kernmodule: `ats_parser`, `sections`, `synonyms`, `scorer`, `llm_engine`, `auto_fixer`, `exporter`. Die Datenbank initialisiert sich deterministisch über `init_db()` im App-Lifespan (keine Import-Seiteneffekte). Die API nutzt Pydantic-Schemata, Upload-Validierung (Endung + Magic Bytes + Größenlimit), ausdrückliche CORS-Ursprünge (kein Wildcard mit Credentials) und klare 4xx/5xx-Fehler: Ein fehlender Lebenslauf ergibt 404 und wird nie durch Demo-Daten ersetzt.
- **Standalone** (`frontend/src/lib/`): Das kanonische `domain.ts` spiegelt das Backend-Verhalten für den Offline-Betrieb auf GitHub Pages; `standaloneEngine.ts` führt dieselbe Audit-/Auto-Fix-Kette aus. Synthetische `[DEMO]`-Fixtures sind strikt von Nutzerdaten getrennt, und der API-Client protokolliert, welche Engine jedes Ergebnis erzeugt hat, und schlägt laut Alarm, wenn ein Lebenslauf fehlt.
- **Eine einzige Wahrheitsquelle**: Die Keyword-Synonymtabellen und jede Engine-Nachricht liegen in gemeinsamen JSON-Dateien (`frontend/src/lib/i18n/synonyms.json`, `engine_messages.json`), die beide Engines wörtlich laden. Keine Engine hält eine private Kopie.
- **Konformität**: `shared/fixtures/ats_conformance.json` fixiert 32 Fälle (Abschnitte, Keyword-Klassen und strikte Nicht-Treffer, etwa dass Git für GitHub nichts einbringt); Backend-`pytest` und Frontend-`vitest` erzwingen sie exakt und halten beide Engines in semantischer Parität.

## Bewertungsmethodik

Mit Stellenbeschreibung: Keywords 0.40 / Nachweise 0.25 / Parseability 0.20 / Format 0.15. Ohne: Nachweise 0.40 / Parseability 0.35 / Format 0.25 (der Keyword-Abgleich ist ausgeschlossen und zählt 0). Abzüge sind im Code dokumentiert (z. B. mehrspaltiges Layout −25, als *Risiko* markiert; fehlende E-Mail −30). Eine bloße Zahl ohne Ergebnisbezug zählt nicht als Leistungsnachweis. Jede Kategorie liefert eine Erklärung samt ihrer Grenzen in der API-Antwort.

## Faktizitätsvorkehrungen

1. Auto-Fix und LLM-Pfade führen niemals E-Mails, Telefonnummern, Firmen, Daten, Abschlüsse oder Kennzahlen ein, die im Quelldokument fehlen.
2. LLM-Prompts verbieten Erfindungen; Stichpunkt- und Zusammenfassungsausgaben werden schema-validiert und kennzahlengeprüft (eine Kennzahl, die nirgends im Quelldokument vorkommt, wird zugunsten des wahrheitsgemäßen Fallbacks verworfen). Der clientseitige Parser folgt derselben Regel: Ein Lebenslauf ohne Zusammenfassungsabschnitt wird mit leerer Zusammenfassung geparst, niemals mit einer fabrizierten.
3. Nur implementierte Anbieter werden beworben (`gemini`, `heuristic`, `local_hf`), und `provider` wählt das Verhalten tatsächlich aus.
4. Abgedeckt durch `backend/tests/test_factuality.py` (5 Invariantentests), die bei einer Regression laut fehlschlagen.

## Sicherheitsmodell

- **Servermodus**: Die Einstellungen sind die Wahrheitsquelle. Der in der App gespeicherte Gemini-Schlüssel und Anbieter steuern jede Umschreibung; `GEMINI_API_KEY` in der Umgebung (siehe `backend/.env.example`) ist nur ein Fallback, wenn nichts gespeichert ist. `GET /api/settings/` liefert nur Konfigurations-Flags, niemals Schlüsselmaterial. Eine Anbieter-Allowlist wird durchgesetzt.
- **Reiner Browsermodus**: Jeder Schlüssel liegt im `localStorage`, konstruktionsbedingt per XSS lesbar; die Oberfläche sagt das ausdrücklich. Es werden keine Geheimnisse protokolliert (der Gemini-Schlüssel reist per Header, nie in der URL).
- CORS nutzt ausdrückliche Ursprünge aus der Umgebung, mit auf GET/POST/DELETE begrenzten Methoden; Uploads sind begrenzt (`MAX_UPLOAD_BYTES`, Standard 10 MB) mit Magic-Byte-Prüfung.

## Lokale Entwicklung

Voraussetzungen: Python 3.12, Node 24+, pnpm.

```bash
./start.sh                 # venv + deps + backend :8000 + frontend :3000
./start.sh --backend-only
./start.sh --frontend-only
```

Manuelle Einrichtung:

```bash
python3 -m venv backend/venv
./backend/venv/bin/pip install -r backend/requirements.txt
./backend/venv/bin/uvicorn app.main:app --app-dir ./backend --host 127.0.0.1 --port 8000
pnpm --prefix frontend install
pnpm --prefix frontend dev
```

## Tests: der Gauntlet

Ein einziger Befehl führt alles aus, in dieser Reihenfolge: Formatprüfung, Lint (Warnungen als Fehler), Typprüfung, beide vollständigen Test-Suiten und die Guardrail-Tests. Die CI führt in jedem Pull Request exakt dasselbe Skript aus:

```bash
./gauntlet.sh
```

Der Produktions-Build wird separat geprüft (und bei jedem Pages-Deploy):

```bash
GITHUB_PAGES=true pnpm --prefix frontend build
```

## Bereitstellung auf GitHub Pages

Pages hostet nur die statische Standalone-App (`frontend/out`); das FastAPI-Backend wird dort nicht gehostet. `deploy-pages.yml` führt Lint, Typprüfung und Tests vor dem Build aus; `ci.yml` führt zusätzlich die Backend-Suite bei jedem Push und Pull Request aus.

## Grenzen

- Lexikalischer Alias-Abgleich, kein semantisches Verstehen; RELATED-Treffer werden entsprechend abgewertet.
- Die Layoutanalyse ist heuristisch (Koordinatengruppierung); komplexe Designs können weiterhin schlecht parsen.
- SQLite ist lokale Persistenz in einer einzigen Datei ohne Migrations-Framework (deterministisches `create_all` über `init_db()`; Alembic einführen, wenn das Schema wächst).
- Die LLM-gestützte Qualität hängt von der Verfügbarkeit des Anbieters ab; der Offline-Fallback formuliert nur um und erfindet nie.

## Lizenz

GPL-3.0-only: siehe [LICENSE](LICENSE). Copyright (C) 2026 Miguel Ángel
Rodríguez Dalí. Abhängigkeiten behalten ihre eigenen permissiven
Lizenzen (MIT / BSD / Apache-2.0 / ISC), alle GPL-3.0-kompatibel.
