# ATS Resume Suite

Un **analizador y optimizador de CV heurístico y transparente, centrado en la legibilidad para sistemas ATS**. Examina cómo la estructura del documento, el orden de extracción, la alineación de palabras clave, la calidad de la evidencia y el formato pueden afectar a los flujos de cribado automatizado, y explica cada hallazgo con observaciones y limitaciones.

Las puntuaciones son **señales heurísticas de auditoría (0–100 por categoría), no predicciones de contratación**. Este proyecto **no** reproduce ningún producto ATS propietario (Workday, Taleo, Greenhouse, Lever, iCIMS, SAP SuccessFactors), cuyos internos son propietarios y varían según la configuración de cada empleador. No afirma certificación de compatibilidad, probabilidad de aceptación ni paridad con sistemas comerciales.

[![CI](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml/badge.svg)](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-emerald?style=flat&logo=github)](https://marodriguezd.github.io/ATS/)

Demo en vivo (aplicación standalone estática, sin backend): https://marodriguezd.github.io/ATS/

[English](README.md) · **Español** · [Deutsch](README_DE.md) · [Français](README_FR.md) · [Italiano](README_IT.md) · [中文](README_ZH.md)

## Capturas de pantalla

![Subida del CV](docs/screenshots/01-upload.png)

![Análisis con puntuaciones por categoría](docs/screenshots/02-analysis-scores.png)

![Cruce con una oferta](docs/screenshots/03-job-match.png)

![Corrección automática y exportación](docs/screenshots/04-autofix-export.png)

## Qué hace / qué no hace

Sí hace:

- Extraer texto de PDF/DOCX/TXT, con señales de riesgo de maquetación (orden de lectura multicolumna, tablas, número de páginas).
- Detectar las secciones estándar del CV (ES/EN, sin distinción de acentos), manteniendo `experience` y `projects` estrictamente separados.
- Extraer datos de contacto (email/teléfono/LinkedIn/GitHub) con validación (p. ej., los años nunca se confunden con teléfonos).
- Analizar una oferta en señales de palabras clave REQUIRED / PREFERRED / CONTEXTUAL.
- Emparejar palabras clave mediante clases de alias léxicos documentadas (EXACT / ALIAS / NORMALIZED / RELATED / ABSENT): coincidencia léxica, no semántica NLP real.
- Puntuar Parseability, Keyword Alignment, Evidence Strength y Formatting Risk, con explicaciones y limitaciones por categoría en cada respuesta.
- Ofrecer auto-fix SEGURO: solo reordenación y normalización. Lo que falta sigue faltando, señalado con avisos explícitos; nunca se inventa contenido factual.
- Exportar PDF canónico apto para ATS (A4), DOCX y TXT, cubierto por tests de invariante exportar→re-analizar.
- Ayudar opcionalmente a reescribir con un LLM bajo reglas estrictas de factualidad (sin métricas, empleadores ni fechas inventados), con un respaldo determinista y veraz.
- Borrar lo que guarda, por elemento o todo de golpe: un análisis, un CV guardado junto con sus análisis, una oferta (sus análisis se conservan, desvinculados) o todos los CV, ofertas y análisis con una limpieza confirmada. El mismo borrado funciona en la demo standalone, sobre su almacenamiento local.

No hace:

- Reproducir, simular ni garantizar el comportamiento de ningún ATS comercial.
- Prometer resultados de compatibilidad, certificación ni probabilidad de aceptación.
- Inventar historial laboral, fechas, titulaciones, datos de contacto ni métricas.

## Arquitectura

- **Backend** (`backend/`): FastAPI + SQLAlchemy/SQLite. Módulos centrales: `ats_parser`, `sections`, `synonyms`, `scorer`, `llm_engine`, `auto_fixer`, `exporter`. La base de datos se inicializa de forma determinista con `init_db()` en el lifespan de la app (sin efectos laterales al importar). La API usa esquemas Pydantic, validación de subidas (extensión + magic bytes + límite de tamaño), orígenes CORS explícitos (sin comodín con credenciales) y errores 4xx/5xx claros: un CV ausente devuelve 404 y nunca se sustituye por datos de demo.
- **Standalone** (`frontend/src/lib/`): el `domain.ts` canónico replica el comportamiento del backend para uso sin conexión en GitHub Pages; `standaloneEngine.ts` ejecuta la misma cadena de auditoría/auto-fix. Los fixtures sintéticos `[DEMO]` están estrictamente separados de los datos del usuario, y el cliente API registra qué motor produjo cada resultado, fallando en voz alta cuando falta un CV.
- **Una única fuente de verdad**: las tablas de sinónimos de palabras clave y cada mensaje del motor viven en ficheros JSON compartidos (`frontend/src/lib/i18n/synonyms.json`, `engine_messages.json`) que ambos motores cargan al pie de la letra. Ningún motor guarda una copia privada.
- **Conformidad**: `shared/fixtures/ats_conformance.json` fija 32 casos (secciones, clases de palabras clave y no-coincidencias estrictas, como que Git no gana nada por GitHub); `pytest` del backend y `vitest` del frontend los hacen cumplir exactamente, manteniendo ambos motores en paridad semántica.

## Metodología de puntuación

Con oferta: keywords 0.40 / evidencia 0.25 / parseability 0.20 / formato 0.15. Sin oferta: evidencia 0.40 / parseability 0.35 / formato 0.25 (la coincidencia de palabras clave se excluye y puntúa 0). Las penalizaciones están documentadas en el código (p. ej., maquetación multicolumna −25 señalada como *riesgo*, email ausente −30). Un número suelto sin señal de resultado no cuenta como evidencia de logro. Cada categoría devuelve una explicación y sus limitaciones en la respuesta de la API.

## Garantías de factualidad

1. El auto-fix y las rutas LLM nunca introducen emails, teléfonos, empresas, fechas, titulaciones ni métricas ausentes del documento fuente.
2. Los prompts LLM prohíben inventar; las salidas de viñetas y resúmenes se validan contra el esquema y se filtran por métricas (una métrica que no aparece en ninguna parte del documento fuente se rechaza en favor del respaldo veraz). El parser del cliente sigue la misma regla: un CV sin sección de resumen se analiza con el resumen vacío, nunca con uno fabricado.
3. Solo se anuncian los proveedores implementados (`gemini`, `heuristic`, `local_hf`), y `provider` selecciona de verdad el comportamiento.
4. Cubierto por `backend/tests/test_factuality.py` (5 tests de invariantes) que fallan en voz alta ante una regresión.

## Modelo de seguridad

- **Modo servidor**: Ajustes es la fuente de verdad. La clave de Gemini y el proveedor guardados en la app gobiernan cada reescritura; `GEMINI_API_KEY` en el entorno (ver `backend/.env.example`) es solo un respaldo cuando no hay nada guardado. `GET /api/settings/` devuelve solo banderas de configuración, nunca material de claves. Se aplica una lista blanca de proveedores.
- **Modo solo navegador**: cualquier clave se guarda en `localStorage`, legible por XSS por diseño; la interfaz lo dice explícitamente. No se registran secretos (la clave de Gemini viaja por cabecera, nunca en la URL).
- CORS usa orígenes explícitos del entorno con métodos limitados a GET/POST/DELETE; las subidas están limitadas (`MAX_UPLOAD_BYTES`, 10 MB por defecto) con comprobación de magic bytes.

## Desarrollo local

Requisitos: Python 3.12, Node 24+, pnpm.

```bash
./start.sh                 # venv + deps + backend :8000 + frontend :3000
./start.sh --backend-only
./start.sh --frontend-only
```

Instalación manual:

```bash
python3 -m venv backend/venv
./backend/venv/bin/pip install -r backend/requirements.txt
./backend/venv/bin/uvicorn app.main:app --app-dir ./backend --host 127.0.0.1 --port 8000
pnpm --prefix frontend install
pnpm --prefix frontend dev
```

## Tests: el Gauntlet

Un solo comando lo ejecuta todo, en orden: comprobación de formato, lint (avisos como errores), comprobación de tipos, ambas suites completas de tests y los tests guardarraíl. CI ejecuta exactamente el mismo script en cada pull request:

```bash
./gauntlet.sh
```

La build de producción se verifica por separado (y en cada despliegue de Pages):

```bash
GITHUB_PAGES=true pnpm --prefix frontend build
```

## Despliegue en GitHub Pages

Pages aloja solo la aplicación standalone estática (`frontend/out`); no aloja el backend FastAPI. `deploy-pages.yml` ejecuta lint, comprobación de tipos y tests antes de compilar; `ci.yml` ejecuta además la suite del backend en cada push y pull request.

## Limitaciones

- Coincidencia de alias léxica, no comprensión semántica; las coincidencias RELATED se ponderan a la baja en consecuencia.
- El análisis de maquetación es heurístico (agrupación por coordenadas); los diseños complejos pueden seguir analizándose mal.
- SQLite es persistencia local de un solo fichero sin marco de migraciones (`create_all` determinista vía `init_db()`; adoptar Alembic si el esquema crece).
- La calidad asistida por LLM depende de la disponibilidad del proveedor; el respaldo sin conexión solo reformula, nunca inventa.

## Licencia

GPL-3.0-only: ver [LICENSE](LICENSE). Copyright (C) 2026 Miguel Ángel
Rodríguez Dalí. Las dependencias conservan sus propias licencias
permisivas (MIT / BSD / Apache-2.0 / ISC), todas compatibles con GPL-3.0.
