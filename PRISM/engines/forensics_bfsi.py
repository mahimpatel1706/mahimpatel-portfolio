"""Organ 1B: Dedicated BFSI (Bank & NBFC) 6-Factor Balance-Sheet Audit.

Invoked strictly by ``engines.router`` when ``sector_lens == 'BFSI'``.
Never computes EBITDA, Working Capital, Debt/Equity, or Beneish M-Score.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

DetectorStatus = Literal["GREEN", "AMBER", "RED"]

BFSI_THRESHOLDS = {
    "pcr_green_pct": 70.0,
    "pcr_red_pct": 55.0,
    "iceberg_green_pct": 3.5,
    "iceberg_red_pct": 7.5,
    "unsecured_green_pct": 15.0,
    "unsecured_red_pct": 35.0,
    "ldr_amber_pct": 85.0,
    "ldr_red_pct": 88.0,
    "cet1_green_pct": 13.0,
    "cet1_red_pct": 10.5,
    "roa_self_funding_pct": 1.40,
}


@dataclass(frozen=True)
class BfsiBalanceSheetSnapshot:
    """Normalized balance-sheet and asset-quality inputs for a Bank or NBFC."""

    ticker: str
    period_label: str
    gross_advances_cr: float
    gnpa_cr: float
    restructured_book_cr: float
    security_receipts_cr: float
    writeoffs_12m_cr: float
    pcr_pct: float
    pcr_yoy_bps: float
    fresh_slippage_pct: float
    slippage_yoy_bps: float
    unsecured_share_pct: float
    casa_pct: float
    retail_td_share_pct: float
    ldr_pct: float
    eblr_share_pct: float
    mclr_share_pct: float
    fixed_rate_share_pct: float
    cet1_pct: float
    roa_pct: float
    roe_pct: float
    nim_pct: float
    dilutive_qips_3y: int = 0
    wholesale_alm_stress: bool = False
    rpt_developer_icd_flag: bool = False
    rbi_divergence_flag: bool = False


@dataclass(frozen=True)
class BfsiFactorResult:
    """Single BFSI integrity factor evaluation."""

    factor_id: str
    label: str
    value_display: str
    threshold_display: str
    status: DetectorStatus
    note: str
    blowup_analog: str


@dataclass(frozen=True)
class BfsiForensicReport:
    """Complete Organ 1B output."""

    ticker: str
    prism_score: float
    trust_score: int
    nim_impact_per_25bps_cut_bps: float
    iceberg_pct: float
    factors: list[BfsiFactorResult]
    circuit_breakers_triggered: list[str]


def estimate_nim_sensitivity_per_25bps_cut(
    eblr_share_pct: float,
    casa_pct: float,
) -> float:
    """Approximate immediate NIM impact (bps) from a 25 bps RBI repo cut."""
    asset_reprice_bps = -25.0 * (eblr_share_pct / 100.0)
    liability_offset_bps = 25.0 * max(0.0, 1.0 - casa_pct / 100.0) * 0.35
    return round(asset_reprice_bps + liability_offset_bps, 1)


def _pts(status: DetectorStatus, weight: float) -> float:
    if status == "GREEN":
        return weight
    if status == "AMBER":
        return weight * 0.62
    return weight * 0.16


def score_bfsi_snapshot(snapshot: BfsiBalanceSheetSnapshot) -> BfsiForensicReport:
    """Evaluate the 6 BFSI forensic factors, asset-quality iceberg, and vetoes."""
    adv = max(1.0, snapshot.gross_advances_cr)
    iceberg_pct = (
        (
            snapshot.gnpa_cr
            + snapshot.restructured_book_cr
            + snapshot.security_receipts_cr
            + snapshot.writeoffs_12m_cr
        )
        / adv
    ) * 100.0
    nim_hit = estimate_nim_sensitivity_per_25bps_cut(
        snapshot.eblr_share_pct, snapshot.casa_pct
    )

    # 1. Provisioning Honesty (PCR vs Slippage Delta)
    pcr_falling_into_slippage = (
        snapshot.pcr_yoy_bps < -200 and snapshot.slippage_yoy_bps > 50
    )
    if snapshot.pcr_pct >= BFSI_THRESHOLDS["pcr_green_pct"] and not pcr_falling_into_slippage:
        s1: DetectorStatus = "GREEN"
    elif snapshot.pcr_pct < BFSI_THRESHOLDS["pcr_red_pct"] or pcr_falling_into_slippage:
        s1 = "RED"
    else:
        s1 = "AMBER"

    # 2. Asset Quality Iceberg
    if iceberg_pct < BFSI_THRESHOLDS["iceberg_green_pct"]:
        s2: DetectorStatus = "GREEN"
    elif iceberg_pct <= BFSI_THRESHOLDS["iceberg_red_pct"]:
        s2 = "AMBER"
    else:
        s2 = "RED"

    # 3. Secured vs Unsecured Granularity
    if snapshot.unsecured_share_pct <= BFSI_THRESHOLDS["unsecured_green_pct"]:
        s3: DetectorStatus = "GREEN"
    elif snapshot.unsecured_share_pct <= BFSI_THRESHOLDS["unsecured_red_pct"]:
        s3 = "AMBER"
    else:
        s3 = "RED"

    # 4. Liability Franchise Health (CASA / Retail TD / LDR)
    if snapshot.wholesale_alm_stress or snapshot.ldr_pct > 99.0 or snapshot.retail_td_share_pct < 45.0:
        s4: DetectorStatus = "RED"
    elif snapshot.ldr_pct > BFSI_THRESHOLDS["ldr_amber_pct"] or (
        snapshot.casa_pct > 0 and snapshot.casa_pct < 32.0
    ):
        s4 = "AMBER"
    else:
        s4 = "GREEN"

    # 5. ALM & Rate-Cycle Sensitivity
    if abs(nim_hit) <= 10.0:
        s5: DetectorStatus = "GREEN"
    elif abs(nim_hit) <= 14.5:
        s5 = "AMBER"
    else:
        s5 = "RED"

    # 6. Capital Adequacy vs RoA Compounding
    if snapshot.cet1_pct >= BFSI_THRESHOLDS["cet1_green_pct"] and snapshot.roa_pct >= BFSI_THRESHOLDS["roa_self_funding_pct"]:
        s6: DetectorStatus = "GREEN"
    elif snapshot.cet1_pct < BFSI_THRESHOLDS["cet1_red_pct"] or snapshot.roa_pct < 0.7:
        s6 = "RED"
    else:
        s6 = "AMBER"

    factors = [
        BfsiFactorResult(
            "pcr_delta",
            "PCR vs. Slippage Delta",
            f"{snapshot.pcr_pct:.1f}% ({snapshot.pcr_yoy_bps:+.0f} bps)",
            "≥ 70% stable",
            s1,
            f"Fresh slippage {snapshot.fresh_slippage_pct:.2f}% ({snapshot.slippage_yoy_bps:+.0f} bps YoY)",
            "Yes Bank FY18–19",
        ),
        BfsiFactorResult(
            "iceberg",
            "Asset Quality Iceberg",
            f"{iceberg_pct:.2f}%",
            "< 3.5% Green",
            s2,
            "(GNPA + Restructured + SR + 12M W/O) / Advances",
            "DHFL / IL&FS",
        ),
        BfsiFactorResult(
            "secured",
            "Unsecured Retail / MFI Mix",
            f"{snapshot.unsecured_share_pct:.1f}%",
            "≤ 15% Green",
            s3,
            f"{100.0 - snapshot.unsecured_share_pct:.1f}% collateralized / secured advances",
            "MFI Stress Cycles",
        ),
        BfsiFactorResult(
            "liability",
            "Liability Franchise (LDR / TD)",
            f"LDR {snapshot.ldr_pct:.1f}% · TD {snapshot.retail_td_share_pct:.0f}%",
            "LDR ≤ 85% Green",
            s4,
            f"CASA {snapshot.casa_pct:.1f}%" if snapshot.casa_pct > 0 else "NBFC wholesale/bond funding mix",
            "DHFL Wholesale ALM",
        ),
        BfsiFactorResult(
            "alm",
            "ALM / -25 bps Repo Cut NIM",
            f"{nim_hit:+.1f} bps",
            "|Impact| ≤ 10 bps",
            s5,
            f"EBLR {snapshot.eblr_share_pct:.0f}% / MCLR {snapshot.mclr_share_pct:.0f}% / Fixed {snapshot.fixed_rate_share_pct:.0f}%",
            "Rate-Cycle Squeeze",
        ),
        BfsiFactorResult(
            "cet1",
            "CET-1 & Self-Funding RoA",
            f"{snapshot.cet1_pct:.1f}% / {snapshot.roa_pct:.2f}%",
            "≥ 13% / ≥ 1.4%",
            s6,
            f"ROE {snapshot.roe_pct:.1f}% · {snapshot.dilutive_qips_3y} QIP(s) in 3Y",
            "Dilutive PSU Cycles",
        ),
    ]

    score = (
        _pts(s1, 22.0)
        + _pts(s2, 22.0)
        + _pts(s3, 14.0)
        + _pts(s4, 16.0)
        + _pts(s5, 10.0)
        + _pts(s6, 16.0)
    )

    breakers: list[str] = []
    if snapshot.wholesale_alm_stress and snapshot.rpt_developer_icd_flag:
        score = min(score, 35.0)
        breakers.append("BFSI Wholesale ALM + Related-Party Developer ICD veto (capped at 35)")
    if snapshot.rbi_divergence_flag or (snapshot.pcr_pct < 50.0 and pcr_falling_into_slippage):
        score = min(score, 38.0)
        breakers.append("BFSI Provision/PCR Suppression & RBI Divergence veto (capped at 38)")

    final_score = round(max(0.0, min(100.0, score)), 1)
    trust = round(300.0 + 6.0 * final_score)

    return BfsiForensicReport(
        ticker=snapshot.ticker,
        prism_score=final_score,
        trust_score=trust,
        nim_impact_per_25bps_cut_bps=nim_hit,
        iceberg_pct=round(iceberg_pct, 2),
        factors=factors,
        circuit_breakers_triggered=breakers,
    )
