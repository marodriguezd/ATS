# ATS Resume Suite

Un **analizzatore e ottimizzatore di CV euristico e trasparente, incentrato sulla leggibilità per i sistemi ATS**. Esamina come la struttura del documento, l'ordine di estrazione, l'allineamento delle parole chiave, la qualità delle evidenze e la formattazione possano influire sui flussi di screening automatizzato, e spiega ogni risultato con osservazioni e limiti.

I punteggi sono **segnali euristici di audit (0–100 per categoria), non previsioni di assunzione**. Questo progetto **non** riproduce alcun prodotto ATS proprietario (Workday, Taleo, Greenhouse, Lever, iCIMS, SAP SuccessFactors), i cui meccanismi interni sono proprietari e variano in base alla configurazione di ciascun datore di lavoro. Non rivendica certificazioni di compatibilità, probabilità di accettazione né parità con i sistemi commerciali.

[![CI](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml/badge.svg)](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-emerald?style=flat&logo=github)](https://marodriguezd.github.io/ATS/)

Demo dal vivo (applicazione standalone statica, senza backend): https://marodriguezd.github.io/ATS/

[English](README.md) · [Español](README_ES.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · **Italiano** · [中文](README_ZH.md)

## Schermate

![Caricamento del CV](docs/screenshots/01-upload.png)

![Analisi con punteggi per categoria](docs/screenshots/02-analysis-scores.png)

![Confronto con un'offerta](docs/screenshots/03-job-match.png)

![Correzione automatica ed esportazione](docs/screenshots/04-autofix-export.png)

## Cosa fa / cosa non fa

Fa:

- Estrarre testo da PDF/DOCX/TXT, con segnali di rischio di impaginazione (ordine di lettura multicolonna, tabelle, numero di pagine).
- Rilevare le sezioni standard del CV (ES/EN, insensibile agli accenti), mantenendo `experience` e `projects` rigorosamente separati.
- Estrarre i contatti (email/telefono/LinkedIn/GitHub) con validazione (ad esempio, gli anni non vengono mai scambiati per numeri di telefono).
- Analizzare un'offerta in segnali di parole chiave REQUIRED / PREFERRED / CONTEXTUAL.
- Abbinare le parole chiave tramite classi di alias lessicali documentate (EXACT / ALIAS / NORMALIZED / RELATED / ABSENT): abbinamento lessicale, non vera semantica NLP.
- Assegnare punteggi a Parseability, Keyword Alignment, Evidence Strength e Formatting Risk, con spiegazioni e limiti per categoria in ogni risposta.
- Offrire un auto-fix SICURO: solo riordino e normalizzazione. Ciò che manca resta mancante, segnalato con avvisi espliciti; nessun contenuto fattuale viene mai inventato.
- Esportare PDF canonico adatto agli ATS (A4), DOCX e TXT, coperti da test di invariante esporta→rianalizza.
- Assistere opzionalmente nella riscrittura tramite un LLM sotto rigide regole di fattualità (niente metriche, datori di lavoro o date inventati), con un ripiego deterministico e veritiero.
- Eliminare ciò che conserva, elemento per elemento o tutto in una volta: una singola analisi, un CV salvato insieme alle sue analisi, un'offerta (le sue analisi restano, scollegate) oppure tutti i CV, le offerte e le analisi in una cancellazione confermata. La stessa eliminazione funziona nella demo standalone, sul suo archivio locale.

Non fa:

- Riprodurre, simulare o garantire il comportamento di alcun ATS commerciale.
- Promettere esiti di compatibilità, certificazioni o probabilità di accettazione.
- Inventare storia lavorativa, date, titoli di studio, contatti o metriche.

## Architettura

- **Backend** (`backend/`): FastAPI + SQLAlchemy/SQLite. Moduli centrali: `ats_parser`, `sections`, `synonyms`, `scorer`, `llm_engine`, `auto_fixer`, `exporter`. Il database si inizializza in modo deterministico tramite `init_db()` nel lifespan dell'app (nessun effetto collaterale all'import). L'API usa schemi Pydantic, validazione dei caricamenti (estensione + magic bytes + limite di dimensione), origini CORS esplicite (nessun jolly con credenziali) ed errori 4xx/5xx chiari: un CV mancante restituisce 404 e non viene mai sostituito con dati demo.
- **Standalone** (`frontend/src/lib/`): il `domain.ts` canonico rispecchia il comportamento del backend per l'uso offline su GitHub Pages; `standaloneEngine.ts` esegue la stessa catena di audit/auto-fix. Le fixture sintetiche `[DEMO]` sono rigorosamente separate dai dati dell'utente, e il client API registra quale motore ha prodotto ciascun risultato, fallendo rumorosamente quando manca un CV.
- **Un'unica fonte di verità**: le tabelle dei sinonimi delle parole chiave e ogni messaggio del motore vivono in file JSON condivisi (`frontend/src/lib/i18n/synonyms.json`, `engine_messages.json`) che entrambi i motori caricano alla lettera. Nessun motore conserva una copia privata.
- **Conformità**: `shared/fixtures/ats_conformance.json` fissa 32 casi (sezioni, classi di parole chiave e non-corrispondenze rigorose, come Git che non guadagna nulla per GitHub); `pytest` del backend e `vitest` del frontend li applicano esattamente, mantenendo i due motori in parità semantica.

## Metodologia di punteggio

Con un'offerta: parole chiave 0.40 / evidenze 0.25 / parseability 0.20 / formato 0.15. Senza offerta: evidenze 0.40 / parseability 0.35 / formato 0.25 (l'abbinamento di parole chiave è escluso e vale 0). Le penalità sono documentate nel codice (ad esempio impaginazione multicolonna −25 segnalata come *rischio*, email mancante −30). Un numero isolato senza indizio di risultato non conta come evidenza di conseguimento. Ogni categoria restituisce una spiegazione e i suoi limiti nella risposta dell'API.

## Garanzie di fattualità

1. L'auto-fix e i percorsi LLM non introducono mai email, telefoni, aziende, date, titoli di studio o metriche assenti dal documento sorgente.
2. I prompt LLM vietano di inventare; gli output a elenco e di riepilogo sono validati sullo schema e filtrati per metriche (una metrica che non compare da nessuna parte nel documento sorgente viene respinta in favore del ripiego veritiero). Il parser lato client segue la stessa regola: un CV senza sezione di riepilogo viene analizzato con riepilogo vuoto, mai fabbricato.
3. Vengono annunciati solo i provider implementati (`gemini`, `heuristic`, `local_hf`), e `provider` seleziona davvero il comportamento.
4. Coperto da `backend/tests/test_factuality.py` (5 test di invarianti) che falliscono rumorosamente in caso di regressione.

## Modello di sicurezza

- **Modalità server**: le Impostazioni sono la fonte di verità. La chiave Gemini e il provider salvati nell'app governano ogni riscrittura; `GEMINI_API_KEY` nell'ambiente (vedi `backend/.env.example`) è solo un ripiego quando non c'è nulla di salvato. `GET /api/settings/` restituisce solo flag di configurazione, mai materiale di chiave. Viene applicata una lista di provider consentiti.
- **Modalità solo browser**: qualsiasi chiave è conservata in `localStorage`, leggibile via XSS per progettazione; l'interfaccia lo dichiara esplicitamente. Nessun segreto viene registrato (la chiave Gemini viaggia via header, mai nell'URL).
- CORS usa origini esplicite dall'ambiente con metodi limitati a GET/POST/DELETE; i caricamenti sono limitati (`MAX_UPLOAD_BYTES`, 10 MB per impostazione predefinita) con controllo dei magic bytes.

## Sviluppo locale

Prerequisiti: Python 3.12, Node 24+, pnpm.

```bash
./start.sh                 # venv + deps + backend :8000 + frontend :3000
./start.sh --backend-only
./start.sh --frontend-only
```

Installazione manuale:

```bash
python3 -m venv backend/venv
./backend/venv/bin/pip install -r backend/requirements.txt
./backend/venv/bin/uvicorn app.main:app --app-dir ./backend --host 127.0.0.1 --port 8000
pnpm --prefix frontend install
pnpm --prefix frontend dev
```

## Test: il Gauntlet

Un solo comando esegue tutto, in ordine: controllo del formato, lint (avvisi come errori), controllo dei tipi, entrambe le suite di test complete e i test guardrail. La CI esegue esattamente lo stesso script a ogni pull request:

```bash
./gauntlet.sh
```

La build di produzione viene verificata separatamente (e a ogni deploy su Pages):

```bash
GITHUB_PAGES=true pnpm --prefix frontend build
```

## Deploy su GitHub Pages

Pages ospita solo l'applicazione standalone statica (`frontend/out`); non ospita il backend FastAPI. `deploy-pages.yml` esegue lint, controllo dei tipi e test prima della build; `ci.yml` esegue inoltre la suite backend a ogni push e pull request.

## Limiti

- Abbinamento di alias lessicale, non comprensione semantica; le corrispondenze RELATED sono ponderate al ribasso di conseguenza.
- L'analisi di impaginazione è euristica (raggruppamento per coordinate); i design complessi possono comunque essere analizzati male.
- SQLite è persistenza locale a file singolo senza framework di migrazione (`create_all` deterministico via `init_db()`; adottare Alembic se lo schema cresce).
- La qualità assistita da LLM dipende dalla disponibilità del provider; il ripiego offline si limita a riformulare, mai a inventare.

## Licenza

GPL-3.0-only: vedi [LICENSE](LICENSE). Copyright (C) 2026 Miguel Ángel
Rodríguez Dalí. Le dipendenze conservano le proprie licenze
permissive (MIT / BSD / Apache-2.0 / ISC), tutte compatibili con GPL-3.0.
