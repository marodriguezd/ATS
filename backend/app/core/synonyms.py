"""Lexical alias/normalization engine for keyword matching.

Terminology is intentionally lexical, NOT semantic/NLP: aliases map
surface variants (abbreviations, punctuation, accents) to a canonical
form. ``RELATED`` covers a small set of genuinely adjacent terms and is
weighted lower than EXACT/ALIAS matches.

Precision rules enforced here:
  - ``Git`` and ``GitHub`` are DISTINCT canonicals (version control vs
    hosting platform). A resume mentioning only ``git`` earns NOTHING
    for a ``github`` requirement: the conformance fixture pins ABSENT
    and ABSENT is ABSENT (same for ``ci`` alone vs ``ci/cd``).
  - ``CI`` alone does not equal ``CI/CD``.
  - Short aliases (<=2 chars: js/ts/py/k8s...) only match on exact
    token boundaries to avoid false positives.
"""

import json
import re
import unicodedata
from pathlib import Path


def strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn"
    )


def normalize_tech_token(text: str) -> str:
    t = strip_accents(text.lower().strip())
    t = t.replace("–", "-").replace("—", "-")
    t = re.sub(r"\s+", " ", t)
    # canonical punctuation variants
    t = t.replace("react.js", "reactjs").replace("react js", "reactjs")
    t = t.replace("node.js", "nodejs").replace("node js", "nodejs")
    t = t.replace("next.js", "nextjs").replace("next js", "nextjs")
    t = t.replace("ci-cd", "ci/cd")
    t = t.replace("restful apis", "rest api").replace("restful api", "rest api")
    t = t.replace("rest apis", "rest api")
    return t.strip(" .")


# canonical -> exact/alias surface forms (precision-first).
# SINGLE SOURCE OF TRUTH: frontend/src/lib/i18n/synonyms.json, shared
# verbatim with the TypeScript standalone engine (same pattern as
# engine_messages.json) so both engines classify identically.
_SYNONYMS_PATH = (
    Path(__file__).resolve().parents[3]
    / "frontend"
    / "src"
    / "lib"
    / "i18n"
    / "synonyms.json"
)
with _SYNONYMS_PATH.open(encoding="utf-8") as _f:
    _TABLE = json.load(_f)

TECH_SYNONYMS: dict[str, set[str]] = {
    canonical: set(aliases) for canonical, aliases in _TABLE["canonicals"].items()
}

# Adjacent-but-not-equivalent canonicals (lower weight). Deliberately
# small: git does NOT relate to github/gitlab and ci does NOT relate to
# ci/cd — the conformance fixture pins those pairs as ABSENT.
RELATED: dict[str, set[str]] = {
    canonical: set(terms) for canonical, terms in _TABLE["related"].items()
}

CANONICAL_INDEX: dict[str, str] = {}
for canonical, aliases in TECH_SYNONYMS.items():
    for alias in aliases:
        CANONICAL_INDEX[normalize_tech_token(alias)] = canonical


def get_canonical(term: str) -> str:
    return CANONICAL_INDEX.get(normalize_tech_token(term), normalize_tech_token(term))


def get_synonyms(term: str) -> set[str]:
    canonical = get_canonical(term)
    return TECH_SYNONYMS.get(canonical, {term.lower().strip()})


def _token_present(syn_norm: str, text_norm: str) -> bool:
    # normalize separators so nodejs/node.js variants align
    norm_text = normalize_tech_token(text_norm)
    escaped = re.escape(normalize_tech_token(syn_norm))
    if "/" in escaped or " " in syn_norm.strip():
        return (
            re.search(rf"(?:^|[\s.,;:\(\)]){escaped}(?:$|[\s.,;:\(\)])", norm_text)
            is not None
        )
    # short tokens require strict boundaries (avoid 'ts' inside 'its')
    return re.search(rf"(?<![a-z0-9_]){escaped}(?![a-z0-9_])", norm_text) is not None


def match_keyword_semantically(keyword: str, text: str) -> bool:
    """Backwards-compatible boolean check (EXACT/ALIAS/NORMALIZED)."""
    cls, _ = classify_keyword_match(keyword, text)
    return cls in ("EXACT", "ALIAS", "NORMALIZED")


def classify_keyword_match(keyword: str, text: str) -> tuple[str, str]:
    """Return (match_class, canonical). RELATED is deliberately weaker."""
    text_norm = strip_accents((text or "").lower())
    canonical = get_canonical(keyword)
    kw_norm = normalize_tech_token(keyword)
    # EXACT: canonical surface form present verbatim
    if _token_present(kw_norm, text_norm):
        if kw_norm == canonical or kw_norm in TECH_SYNONYMS.get(canonical, set()):
            # distinguish exact canonical vs alias
            if kw_norm == canonical:
                return "EXACT", canonical
            return "ALIAS", canonical
        return "NORMALIZED", canonical
    for syn in get_synonyms(keyword):
        if _token_present(normalize_tech_token(syn), text_norm):
            return "ALIAS", canonical
    # RELATED: adjacent canonical present
    for rel in RELATED.get(canonical, set()):
        if _token_present(normalize_tech_token(rel), text_norm):
            return "RELATED", canonical
    return "ABSENT", canonical
