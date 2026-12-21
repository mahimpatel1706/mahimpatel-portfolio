"""Architectural Laws 1 & 2: Sector Routing and Consolidation Reconciliation.

Law 1: Always run primary analysis on Consolidated statements while checking
Consolidated minus Standalone for offshore/unlisted subsidiary profit parking.
Law 2: Never compute EBITDA, Working Capital, Debt/Equity, or Beneish M-Score
on Banks or NBFCs; route strictly to ``forensics_bfsi``.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

SectorLens = Literal[
    "BFSI",
    "CAPGOODS_EMS",
    "CHEMICALS_MFG",
    "HOSPITALS",
    "CONSUMER_PLATFORMS",
]

RoutingTarget = Literal["forensics_bfsi", "forensics_indas"]

SUBSIDIARY_PAT_GAP_THRESHOLD: float = 0.40
SUBSIDIARY_CASH_TAX_FLOOR: float = 0.05


@dataclass(frozen=True)
class ConsolidationAudit:
    """Output of Law 1 Consolidated vs. Standalone reconciliation."""

    conso_pat_cr: float
    standalone_pat_cr: float
    subsidiary_pat_share: float
    subsidiary_cash_tax_rate: float
    subsidiary_opacity_flag: bool
    note: str


def is_bfsi(sector_lens: SectorLens) -> bool:
    """Return True strictly when ticker belongs to Banking/NBFC lens."""
    return sector_lens == "BFSI"


def route_forensic_engine(sector_lens: SectorLens) -> RoutingTarget:
    """Dispatch ticker to BFSI audit or Ind-AS non-financial engine."""
    return "forensics_bfsi" if is_bfsi(sector_lens) else "forensics_indas"


def reconcile_consolidated_standalone(
    conso_pat_cr: float,
    standalone_pat_cr: float,
    sub_cash_tax_paid_cr: float,
) -> ConsolidationAudit:
    """Apply Law 1: flag material subsidiary profit gap with near-zero cash tax."""
    if conso_pat_cr <= 0:
        return ConsolidationAudit(
            conso_pat_cr=conso_pat_cr,
            standalone_pat_cr=standalone_pat_cr,
            subsidiary_pat_share=0.0,
            subsidiary_cash_tax_rate=0.0,
            subsidiary_opacity_flag=False,
            note="Consolidated PAT non-positive; opacity share ratio not applicable.",
        )

    sub_pat_cr = conso_pat_cr - standalone_pat_cr
    sub_share = sub_pat_cr / conso_pat_cr
    sub_tax_rate = (sub_cash_tax_paid_cr / sub_pat_cr) if sub_pat_cr > 0 else 0.0
    flagged = (sub_share > SUBSIDIARY_PAT_GAP_THRESHOLD) and (
        sub_tax_rate < SUBSIDIARY_CASH_TAX_FLOOR
    )

    note = (
        f"Subsidiaries contribute {sub_share:.1%} of consolidated PAT at "
        f"{sub_tax_rate:.1%} effective cash tax."
    )
    if flagged:
        note = "Subsidiary Opacity Flag: " + note

    return ConsolidationAudit(
        conso_pat_cr=conso_pat_cr,
        standalone_pat_cr=standalone_pat_cr,
        subsidiary_pat_share=sub_share,
        subsidiary_cash_tax_rate=sub_tax_rate,
        subsidiary_opacity_flag=flagged,
        note=note,
    )
