"""Organ 2: Concall 'Say-Do' Promise Ledger, CARO 2020 Parser & Core PBT Decoder.

Design rule: The LLM NEVER assigns credibility scores or writes narrative
verdicts. It strictly populates ``GuidanceClaim`` with verbatim transcript quotes
and PDF page numbers; deterministic Python code compares claims to reported
actuals.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Literal, Sequence

from pydantic import BaseModel, Field

MetricType = Literal[
    "REVENUE_GROWTH",
    "EBITDA_MARGIN",
    "PAT",
    "CAPEX_COMMISSION",
    "DEBT_REDUCTION",
    "WORKING_CAPITAL_DAYS",
    "ORDER_BOOK",
]
TargetOperator = Literal[">=", "<=", "RANGE", "APPROX"]
ClaimOutcome = Literal["BEAT", "MET", "PARTIAL", "MISSED", "GOALPOST_SHIFT"]

OUTCOME_POINTS: dict[ClaimOutcome, float] = {
    "BEAT": 1.00,
    "MET": 1.00,
    "PARTIAL": 0.50,
    "MISSED": 0.00,
    "GOALPOST_SHIFT": -0.25,
}

CARO_CLAUSES_WATCHED: tuple[str, ...] = ("(ii)(b)", "(iii)", "(vii)", "(xviii)")

_CARO_PATTERNS: dict[str, re.Pattern[str]] = {
    "(ii)(b)": re.compile(r"\(ii\)\s*\(b\)|quarterly returns or statements filed with banks", re.I),
    "(iii)": re.compile(r"\(iii\)|loans or advances in the nature of loans.*related", re.I),
    "(vii)": re.compile(r"\(vii\)|undisputed statutory dues.*six months", re.I),
    "(xviii)": re.compile(r"\(xviii\)|resignation of the statutory auditors", re.I),
}

_QA_CUE = re.compile(r"(question-and-answer session|open the floor for questions|we will now begin the q&a)", re.I)


class GuidanceClaim(BaseModel):
    """Strict structured claim extracted from an earnings concall PDF."""

    quarter_made: str
    metric_type: MetricType
    target_operator: TargetOperator
    target_numeric_low: float
    target_numeric_high: float
    target_period: str
    verbatim_quote: str
    page_number: int = Field(ge=1)
    speaker: str = ""


@dataclass(frozen=True)
class CoreEarningsCheck:
    """Post-3:30 PM Core Operating Reality Decoder output."""

    reported_pbt_cr: float
    other_income_cr: float
    exceptional_gains_cr: float
    core_operating_pbt_cr: float
    headline_pat_yoy_pct: float
    core_pbt_yoy_pct: float
    optical_beat_flag: bool


def decode_core_operating_pbt(
    reported_pbt_cr: float,
    other_income_cr: float,
    exceptional_gains_cr: float,
    headline_pat_yoy_pct: float,
    prior_core_pbt_cr: float,
) -> CoreEarningsCheck:
    """Strip non-core other income & exceptional gains from headline PBT."""
    core_pbt = reported_pbt_cr - other_income_cr - exceptional_gains_cr
    core_yoy = (
        ((core_pbt - prior_core_pbt_cr) / abs(prior_core_pbt_cr)) * 100.0
        if prior_core_pbt_cr != 0
        else 0.0
    )
    optical_flag = (headline_pat_yoy_pct - core_yoy >= 15.0) or (
        headline_pat_yoy_pct > 10.0 and core_yoy < 0.0
    )
    return CoreEarningsCheck(
        reported_pbt_cr=reported_pbt_cr,
        other_income_cr=other_income_cr,
        exceptional_gains_cr=exceptional_gains_cr,
        core_operating_pbt_cr=round(core_pbt, 2),
        headline_pat_yoy_pct=round(headline_pat_yoy_pct, 1),
        core_pbt_yoy_pct=round(core_yoy, 1),
        optical_beat_flag=optical_flag,
    )


def grade_claim(
    claim: GuidanceClaim,
    actual_value: float,
    shifted_quarters: int = 0,
) -> ClaimOutcome:
    """Deterministically grade a single extracted claim against reported actual."""
    if shifted_quarters >= 2:
        return "GOALPOST_SHIFT"

    low = claim.target_numeric_low
    high = claim.target_numeric_high
    op = claim.target_operator

    if op == "RANGE":
        if actual_value > high:
            return "BEAT"
        if low <= actual_value <= high:
            return "MET"
        ref = low if actual_value < low else high
        rel_miss = abs(actual_value - ref) / max(1e-6, abs(ref))
        return "PARTIAL" if rel_miss <= 0.20 else "MISSED"

    if op == ">=":
        if actual_value > high * 1.05:
            return "BEAT"
        if actual_value >= low * 0.95:
            return "MET"
        rel_miss = (low - actual_value) / max(1e-6, abs(low))
        return "PARTIAL" if rel_miss <= 0.20 else "MISSED"

    if op == "<=":
        if actual_value < low * 0.95:
            return "BEAT"
        if actual_value <= high * 1.05:
            return "MET"
        rel_miss = (actual_value - high) / max(1e-6, abs(high))
        return "PARTIAL" if rel_miss <= 0.20 else "MISSED"

    # APPROX
    rel_diff = abs(actual_value - low) / max(1e-6, abs(low))
    if rel_diff <= 0.05:
        return "MET"
    if rel_diff <= 0.20:
        return "PARTIAL"
    return "MISSED"


def compute_say_do_score(outcomes: Sequence[ClaimOutcome]) -> float:
    """Compute clipped 0-100 Management Say-Do credibility score."""
    if not outcomes:
        return 70.0  # Neutral baseline when no matured claims parsed yet
    total = sum(OUTCOME_POINTS[o] for o in outcomes)
    raw = (total / len(outcomes)) * 100.0
    return round(max(0.0, min(100.0, raw)), 1)


def scan_caro_2020_text(auditor_report_text: str) -> list[str]:
    """Scan auditor report text for watched CARO 2020 statutory clauses."""
    found: list[str] = []
    for clause, pattern in _CARO_PATTERNS.items():
        if pattern.search(auditor_report_text):
            found.append(f"CARO clause {clause} matched — review filing footnote.")
    return found


def split_transcript_pdf(pdf_path: str) -> dict:
    """Parse concall PDF with PyMuPDF into opening remarks and Q&A turns."""
    try:
        import fitz  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            "PyMuPDF (pymupdf) is optional and not installed in this environment. "
            "Install via `pip install pymupdf` to parse local transcript PDFs."
        ) from exc

    doc = fitz.open(pdf_path)
    opening: list[dict] = []
    qa_pages: list[dict] = []
    in_qa = False

    for idx, page in enumerate(doc, start=1):
        txt = page.get_text("text").strip()
        if not in_qa and _QA_CUE.search(txt):
            in_qa = True
        bucket = qa_pages if in_qa else opening
        bucket.append({"page_number": idx, "text": txt})

    return {"pdf_path": pdf_path, "opening_remarks": opening, "qa_turns": qa_pages}
