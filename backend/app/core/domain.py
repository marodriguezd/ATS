"""Canonical domain specification for the ATS-readability engine.

The reference implementation of the calculation is the Blood engine
under ``engine/`` (repo root): section/contact detection, keyword
matching and audit scoring live there, certified against the frozen
corpus in ``engine/golden/``. The TypeScript standalone (browser)
engine MUST conform to this same spec; see
``shared/fixtures/ats_conformance.json`` for executable test vectors.
The weights and types below state the spec values the Blood engine
encodes. (The Python calculation engine that preceded this layout
retired with the Blood integration and lives in git history.)

Pipeline stages:
  Document ingestion -> Text extraction -> Structural normalization ->
  Section detection -> Contact detection -> Layout analysis ->
  Job-description analysis -> Keyword normalization -> Evidence matching ->
  Audit scoring -> Recommendations -> Safe transformation -> Export

Key invariants:
  - Never invent factual content (employers, dates, degrees, contact,
    metrics, technologies). Missing data stays missing with a warning.
  - Scores are heuristic audit signals (0-100 per category), NOT
    probabilities of acceptance by any proprietary ATS product.
  - The Blood engine and the standalone engine must produce equivalent
    section detection, keyword normalization/matching, coverage and
    score categories for the same input (semantic parity).
"""

from __future__ import annotations

from typing import Literal, TypedDict

# Canonical section keys
SectionKey = Literal[
    "experience",
    "projects",
    "education",
    "skills",
    "summary",
    "certifications",
    "languages",
]

CATEGORY_WEIGHTS_WITH_JOB = {
    "keyword_match": 0.40,
    "evidence": 0.25,  # impact / evidence strength
    "parseability": 0.20,
    "format": 0.15,
}

CATEGORY_WEIGHTS_NO_JOB = {
    "evidence": 0.40,
    "parseability": 0.35,
    "format": 0.25,
}

# Match classes for keyword evidence (precision-first, documented).
MatchClass = Literal["EXACT", "ALIAS", "NORMALIZED", "RELATED", "DERIVED", "ABSENT"]


class KeywordMatch(TypedDict):
    keyword: str
    canonical: str
    match_class: str
    section: str  # experience | skills_only | raw_only | absent


class Recommendation(TypedDict):
    category: str
    priority: str  # Critica | Alta | Media | Baja
    action: str
