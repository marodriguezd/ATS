# ATS Resume Suite

Un **analyseur et optimiseur de CV heuristique et transparent, centré sur la lisibilité par les systèmes ATS**. Il examine comment la structure du document, l'ordre d'extraction, l'alignement des mots-clés, la qualité des preuves et la mise en forme peuvent influer sur les flux de présélection automatisée, et explique chaque constat avec des observations et des limites.

Les scores sont des **signaux heuristiques d'audit (0–100 par catégorie), pas des prédictions d'embauche**. Ce projet ne reproduit **aucun** produit ATS propriétaire (Workday, Taleo, Greenhouse, Lever, iCIMS, SAP SuccessFactors), dont les mécanismes internes sont propriétaires et varient selon la configuration de chaque employeur. Il ne revendique ni certification de compatibilité, ni probabilité d'acceptation, ni parité avec les systèmes commerciaux.

[![CI](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml/badge.svg)](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-emerald?style=flat&logo=github)](https://marodriguezd.github.io/ATS/)

Démo en direct (application standalone statique, sans backend) : https://marodriguezd.github.io/ATS/

[English](README.md) · [Español](README_ES.md) · [Deutsch](README_DE.md) · **Français** · [Italiano](README_IT.md) · [中文](README_ZH.md)

## Captures d'écran

![Envoi du CV](docs/screenshots/01-upload.png)

![Analyse avec notes par catégorie](docs/screenshots/02-analysis-scores.png)

![Correspondance avec une offre](docs/screenshots/03-job-match.png)

![Correction automatique et export](docs/screenshots/04-autofix-export.png)

## Ce qu'il fait / ce qu'il ne fait pas

Il fait :

- Extraire le texte de PDF/DOCX/TXT, avec des signaux de risque de mise en page (ordre de lecture multicolonne, tableaux, nombre de pages).
- Détecter les sections standard d'un CV (ES/EN, insensible aux accents), en gardant `experience` et `projects` strictement disjoints.
- Extraire les coordonnées (e-mail/téléphone/LinkedIn/GitHub) avec validation (par exemple, les années ne sont jamais prises pour des numéros de téléphone).
- Analyser une offre en signaux de mots-clés REQUIRED / PREFERRED / CONTEXTUAL.
- Apparier les mots-clés par des classes d'alias lexicaux documentées (EXACT / ALIAS / NORMALIZED / RELATED / ABSENT) : correspondance lexicale, pas une vraie sémantique NLP.
- Noter Parseability, Keyword Alignment, Evidence Strength et Formatting Risk, avec explications et limites par catégorie dans chaque réponse.
- Proposer un auto-fix SÛR : réordonnancement et normalisation uniquement. Ce qui manque reste manquant, signalé par des avertissements explicites ; aucun contenu factuel n'est jamais inventé.
- Exporter un PDF canonique adapté aux ATS (A4), du DOCX et du TXT, couverts par des tests d'invariant export→re-analyse.
- Aider en option à la réécriture via un LLM sous des règles strictes de factualité (ni métriques, ni employeurs, ni dates inventés), avec un repli déterministe et véridique.
- Supprimer ce qu'il stocke, élément par élément ou tout d'un coup : une analyse, un CV enregistré avec ses analyses, une offre (ses analyses sont conservées, déliées) ou l'ensemble des CV, offres et analyses en un effacement confirmé. La même suppression fonctionne dans la démo standalone, sur son stockage local.

Il ne fait pas :

- Reproduire, simuler ou garantir le comportement d'un ATS commercial.
- Promettre des résultats de compatibilité, une certification ou une probabilité d'acceptation.
- Inventer un parcours professionnel, des dates, des diplômes, des coordonnées ou des métriques.

## Architecture

- **Backend** (`backend/`) : FastAPI + SQLAlchemy/SQLite. Modules centraux : `ats_parser`, `sections`, `synonyms`, `scorer`, `llm_engine`, `auto_fixer`, `exporter`. La base de données s'initialise de façon déterministe via `init_db()` dans le lifespan de l'application (aucun effet de bord à l'import). L'API s'appuie sur des schémas Pydantic, une validation des envois (extension + magic bytes + plafond de taille), des origines CORS explicites (pas de joker avec identifiants) et des erreurs 4xx/5xx claires : un CV absent renvoie 404 et n'est jamais remplacé par des données de démo.
- **Standalone** (`frontend/src/lib/`) : le `domain.ts` canonique reflète le comportement du backend pour un usage hors ligne sur GitHub Pages ; `standaloneEngine.ts` exécute la même chaîne audit/auto-fix. Les fixtures synthétiques `[DEMO]` sont strictement séparées des données utilisateur, et le client API consigne quel moteur a produit chaque résultat, en échouant bruyamment quand un CV est absent.
- **Une seule source de vérité** : les tables de synonymes de mots-clés et chaque message du moteur vivent dans des fichiers JSON partagés (`frontend/src/lib/i18n/synonyms.json`, `engine_messages.json`) que les deux moteurs chargent mot pour mot. Aucun moteur ne garde de copie privée.
- **Conformité** : `shared/fixtures/ats_conformance.json` fixe 32 cas (sections, classes de mots-clés et non-correspondances strictes, comme Git qui ne rapporte rien pour GitHub) ; le `pytest` du backend et le `vitest` du frontend les appliquent exactement, gardant les deux moteurs en parité sémantique.

## Méthodologie de notation

Avec une offre : mots-clés 0.40 / preuves 0.25 / parseability 0.20 / format 0.15. Sans offre : preuves 0.40 / parseability 0.35 / format 0.25 (l'appariement de mots-clés est exclu et vaut 0). Les pénalités sont documentées dans le code (par exemple mise en page multicolonne −25 signalée comme *risque*, e-mail absent −30). Un nombre isolé sans indice de résultat ne compte pas comme preuve d'accomplissement. Chaque catégorie renvoie une explication et ses limites dans la réponse de l'API.

## Garanties de factualité

1. L'auto-fix et les voies LLM n'introduisent jamais d'e-mails, téléphones, entreprises, dates, diplômes ou métriques absents du document source.
2. Les prompts LLM interdisent d'inventer ; les sorties en puces et en résumé sont validées par schéma et filtrées par métriques (une métrique absente de tout le document source est rejetée au profit du repli véridique). Le parseur côté client suit la même règle : un CV sans section de résumé est analysé avec un résumé vide, jamais fabriqué.
3. Seuls les fournisseurs implémentés sont annoncés (`gemini`, `heuristic`, `local_hf`), et `provider` sélectionne réellement le comportement.
4. Couvert par `backend/tests/test_factuality.py` (5 tests d'invariants) qui échouent bruyamment en cas de régression.

## Modèle de sécurité

- **Mode serveur** : les Réglages sont la source de vérité. La clé Gemini et le fournisseur enregistrés dans l'application gouvernent chaque réécriture ; `GEMINI_API_KEY` dans l'environnement (voir `backend/.env.example`) n'est qu'un repli quand rien n'est enregistré. `GET /api/settings/` ne renvoie que des drapeaux de configuration, jamais de matériel de clé. Une liste blanche de fournisseurs est appliquée.
- **Mode navigateur seul** : toute clé est stockée dans `localStorage`, lisible par XSS par conception ; l'interface le dit explicitement. Aucun secret n'est journalisé (la clé Gemini voyage par en-tête, jamais dans l'URL).
- CORS repose sur des origines explicites issues de l'environnement, avec des méthodes limitées à GET/POST/DELETE ; les envois sont plafonnés (`MAX_UPLOAD_BYTES`, 10 Mo par défaut) avec contrôle des magic bytes.

## Développement local

Prérequis : Python 3.12, Node 24+, pnpm.

```bash
./start.sh                 # venv + deps + backend :8000 + frontend :3000
./start.sh --backend-only
./start.sh --frontend-only
```

Installation manuelle :

```bash
python3 -m venv backend/venv
./backend/venv/bin/pip install -r backend/requirements.txt
./backend/venv/bin/uvicorn app.main:app --app-dir ./backend --host 127.0.0.1 --port 8000
pnpm --prefix frontend install
pnpm --prefix frontend dev
```

## Tests : le Gauntlet

Une seule commande exécute tout, dans l'ordre : contrôle de format, lint (avertissements traités comme erreurs), contrôle de types, les deux suites de tests complètes et les tests garde-fous. La CI exécute exactement le même script sur chaque pull request :

```bash
./gauntlet.sh
```

Le build de production est vérifié séparément (et à chaque déploiement Pages) :

```bash
GITHUB_PAGES=true pnpm --prefix frontend build
```

## Déploiement sur GitHub Pages

Pages n'héberge que l'application standalone statique (`frontend/out`) ; il n'héberge pas le backend FastAPI. `deploy-pages.yml` exécute lint, contrôle de types et tests avant le build ; `ci.yml` exécute en plus la suite backend à chaque push et pull request.

## Limites

- Appariement d'alias lexical, pas de compréhension sémantique ; les correspondances RELATED sont pondérées à la baisse en conséquence.
- L'analyse de mise en page est heuristique (regroupement par coordonnées) ; les designs complexes peuvent encore être mal analysés.
- SQLite est une persistance locale à fichier unique sans cadre de migration (`create_all` déterministe via `init_db()` ; adopter Alembic si le schéma grandit).
- La qualité assistée par LLM dépend de la disponibilité du fournisseur ; le repli hors ligne ne fait que reformuler, jamais inventer.

## Licence

GPL-3.0-only : voir [LICENSE](LICENSE). Copyright (C) 2026 Miguel Ángel
Rodríguez Dalí. Les dépendances conservent leurs propres licences
permissives (MIT / BSD / Apache-2.0 / ISC), toutes compatibles GPL-3.0.
