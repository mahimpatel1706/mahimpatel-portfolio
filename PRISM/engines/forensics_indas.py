"""Organ 1A: Non-Financial Ind-AS Forensic Engine (IND-M-Score & 7 Detectors).

Adapts US GAAP Beneish M-Score for Indian accounting standards:
1. CWIP aged <2 years counts as productive PP&E in AQI; only CWIP >2 years
   or suspended CWIP is penalized.
2. Ind-AS 116 lease principal + interest payments are deducted from reported CFO
   to compute Lease-Adjusted CFO.
3. High SGI (>1.25) is gated by Cash Tax Paid Ratio (CTPR < 0.75) or
   Receivable Elasticity (DSRI > 1.15).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal, Sequence

from .router import ConsolidationAudit

DetectorStatus = Literal["GREEN", "AMBER", "RED"]

WEIGHTS = {
    "cash_conversion_accruals": 30.0,
    "working_capital_cwip": 25.0,
    "tax_ghost_cash_subsidiary": 20.0,
    "governance_rpt_pledge_caro": 25.0,
}

THRESHOLDS = {
    "cfo_ebitda_3y_green": 0.75,
    "cfo_ebitda_3y_red": 0.55,
    "sloan_accrual_green": 0.04,
    "sloan_accrual_red": 0.10,
    "dsri_green": 1.08,
    "dsri_red": 1.22,
    "debtors_6m_green": 0.10,
    "debtors_6m_red": 0.25,
    "cwip_aged_green": 0.05,
    "cwip_aged_red": 0.15,
    "ghost_cash_yield_green": 0.045,
    "ghost_cash_yield_red": 0.020,
    "ghost_cash_de_floor": 0.50,
    "ghost_cash_kd_floor": 0.09,
    "ctpr_green": 0.85,
    "ctpr_red": 0.65,
    "pledge_red": 0.20,
    "cl_nw_green": 0.15,
    "cl_nw_red": 0.30,
    "rpt_loans_nw_red": 0.05,
}

CIRCUIT_BREAKER_CAPS = {
    "auditor_or_cfo_resignation_non_top10": 45.0,
    "caro_clause_iib_or_vii_material": 40.0,
    "ghost_cash_plus_low_cfo_ebitda": 35.0,
}


@dataclass(frozen=True)
class IndAsFinancialSnapshot:
    """Normalized multi-year Ind-AS inputs for a non-financial company."""

    ticker: str
    period_label: str
    reported_cfo_3y_cr: Sequence[float]
    lease_principal_interest_3y_cr: Sequence[float]
    ebitda_adj_3y_cr: Sequence[float]
    pat_cr: float
    avg_total_assets_cr: float
    receivables_t_cr: float
    receivables_t1_cr: float
    sales_t_cr: float
    sales_t1_cr: float
    debtors_over_6m_share: float
    gross_block_cr: float
    cwip_total_cr: float
    cwip_over_2y_or_suspended_cr: float
    interest_income_cash_cr: float
    avg_cash_bank_cr: float
    finance_cost_cr: float
    avg_debt_cr: float
    net_worth_cr: float
    cash_tax_paid_3y_cr: Sequence[float]
    current_tax_pnl_3y_cr: Sequence[float]
    promoter_holding_pct: float
    promoter_pledge_pct: float
    contingent_liab_guarantees_cr: float
    rpt_loans_icds_cr: float
    auditor_or_cfo_resigned_non_top10: bool = False
    caro_iib_or_vii_flagged: bool = False


@dataclass(frozen=True)
class DetectorResult:
    """Single forensic indicator output."""

    detector_id: str
    label: str
    value: float
    value_display: str
    threshold_display: str
    status: DetectorStatus
    formula_note: str
    blowup_analog: str


@dataclass(frozen=True)
class IndAsForensicReport:
    """Complete Organ 1A output."""

    ticker: str
    prism_score: float
    trust_score: int
    ind_m_score: float
    detectors: list[DetectorResult]
    circuit_breakers_triggered: list[str]
    base_score_pre_veto: float
    cfo_ebitda_3y: float
    sloan_accrual: float
    dsri: float
    cwip_aged_ratio: float
    ctpr_3y: float
    ghost_cash_triggered: bool


def compute_lease_adjusted_cfo(
    reported_cfo_cr: float, lease_principal_and_interest_cr: float
) -> float:
    """Deduct Ind-AS 116 lease cash outflows from reported operating cash flow."""
    return reported_cfo_cr - lease_principal_and_interest_cr


def map_prism_to_trust_score(prism_score: float) -> int:
    """Map 0-100 PRISM composite score onto the 300-900 Trust Score scale."""
    clamped = max(0.0, min(100.0, prism_score))
    return round(300.0 + 6.0 * clamped)


def apply_circuit_breakers(
    base_score: float,
    auditor_or_cfo_resigned_non_top10: bool,
    caro_iib_or_vii_flagged: bool,
    ghost_cash_triggered: bool,
    cfo_ebitda_3y: float,
) -> tuple[float, list[str]]:
    """Apply hard upper caps when governance/statutory circuit breakers fire."""
    score = max(0.0, min(100.0, base_score))
    triggered: list[str] = []

    if auditor_or_cfo_resigned_non_top10:
        cap = CIRCUIT_BREAKER_CAPS["auditor_or_cfo_resignation_non_top10"]
        score = min(score, cap)
        triggered.append(f"Mid-term auditor/CFO resignation (capped at {cap:.0f})")

    if caro_iib_or_vii_flagged:
        cap = CIRCUIT_BREAKER_CAPS["caro_clause_iib_or_vii_material"]
        score = min(score, cap)
        triggered.append(f"CARO 2020 clause (ii)(b)/(vii) flag (capped at {cap:.0f})")

    if ghost_cash_triggered and cfo_ebitda_3y < 0.40:
        cap = CIRCUIT_BREAKER_CAPS["ghost_cash_plus_low_cfo_ebitda"]
        score = min(score, cap)
        triggered.append(f"Ghost cash + 3Y CFO/EBITDA <40% (capped at {cap:.0f})")

    return round(score, 1), triggered


def compute_ind_m_score(
    snapshot: IndAsFinancialSnapshot,
    dsri: float,
    sloan_accrual: float,
    ctpr_3y: float,
) -> float:
    """Compute India-calibrated Beneish M-Score (`IND-M-Score`).

    Key Indian Ind-AS modifications:
    - Legitimate CWIP aged <2Y is treated as productive PP&E in AQI; only
      aged/suspended CWIP enters low-quality assets.
    - High SGI (>1.25) is penalized ONLY when gated by weak CTPR (<0.75) or
      expanding DSRI (>1.15).
    """
    raw_sgi = (
        snapshot.sales_t_cr / snapshot.sales_t1_cr
        if snapshot.sales_t1_cr > 0
        else 1.0
    )
    raw_sgi = max(0.5, min(2.5, raw_sgi))
    gated_sgi = raw_sgi if (ctpr_3y < 0.75 or dsri > 1.15) else min(raw_sgi, 1.05)

    denom_gb = max(1.0, snapshot.gross_block_cr + snapshot.cwip_total_cr)
    aged_cwip_ratio = max(0.0, snapshot.cwip_over_2y_or_suspended_cr / denom_gb)
    aqi_ind = 1.0 + aged_cwip_ratio * 3.0

    # Neutral baselines (1.0) for GMI/DEPI/SGAI/LVGI when line-level history absent
    m_score = (
        -4.84
        + 0.920 * max(0.5, min(2.5, dsri))
        + 0.528 * 1.0
        + 0.404 * aqi_ind
        + 0.892 * gated_sgi
        + 0.115 * 1.0
        - 0.172 * 1.0
        + 4.679 * max(-0.25, min(0.35, sloan_accrual))
        - 0.327 * 1.0
    )
    return round(m_score, 2)


def _score_band(status: DetectorStatus, max_pts: float) -> float:
    if status == "GREEN":
        return max_pts
    if status == "AMBER":
        return max_pts * 0.56
    return max_pts * 0.14


def score_indas_snapshot(
    snapshot: IndAsFinancialSnapshot,
    conso_audit: ConsolidationAudit | None = None,
) -> IndAsForensicReport:
    """Evaluate all 7 Ind-AS detectors, IND-M-Score, and circuit-breaker vetoes."""
    cfo_adj_3y = [
        compute_lease_adjusted_cfo(cfo, lease)
        for cfo, lease in zip(
            snapshot.reported_cfo_3y_cr, snapshot.lease_principal_interest_3y_cr
        )
    ]
    ebitda_sum = sum(snapshot.ebitda_adj_3y_cr)
    cfo_adj_sum = sum(cfo_adj_3y)
    cfo_ebitda_3y = (cfo_adj_sum / ebitda_sum) if ebitda_sum > 0 else 0.0

    cfo_adj_latest = cfo_adj_3y[-1] if cfo_adj_3y else 0.0
    assets = max(1.0, snapshot.avg_total_assets_cr)
    sloan_accrual = (snapshot.pat_cr - cfo_adj_latest) / assets

    ar_s_t = (
        snapshot.receivables_t_cr / snapshot.sales_t_cr
        if snapshot.sales_t_cr > 0
        else 0.0
    )
    ar_s_t1 = (
        snapshot.receivables_t1_cr / snapshot.sales_t1_cr
        if snapshot.sales_t1_cr > 0
        else ar_s_t
    )
    dsri = (ar_s_t / ar_s_t1) if ar_s_t1 > 0 else 1.0
    dsri = max(0.4, min(3.0, dsri))

    cwip_denom = max(1.0, snapshot.gross_block_cr + snapshot.cwip_total_cr)
    cwip_aged_ratio = max(0.0, snapshot.cwip_over_2y_or_suspended_cr / cwip_denom)

    nw = max(1.0, snapshot.net_worth_cr)
    de_ratio = snapshot.avg_debt_cr / nw
    cash_yield = (
        snapshot.interest_income_cash_cr / snapshot.avg_cash_bank_cr
        if snapshot.avg_cash_bank_cr > 0
        else 0.0
    )
    cost_of_debt = (
        snapshot.finance_cost_cr / snapshot.avg_debt_cr
        if snapshot.avg_debt_cr > 0
        else 0.0
    )
    ghost_cash_triggered = (
        snapshot.avg_cash_bank_cr > 0
        and cash_yield < THRESHOLDS["ghost_cash_yield_red"]
        and de_ratio > THRESHOLDS["ghost_cash_de_floor"]
        and cost_of_debt > THRESHOLDS["ghost_cash_kd_floor"]
    )

    pnl_tax_sum = sum(t for t in snapshot.current_tax_pnl_3y_cr if t > 0)
    cash_tax_sum = sum(snapshot.cash_tax_paid_3y_cr)
    ctpr_3y = (cash_tax_sum / pnl_tax_sum) if pnl_tax_sum > 0 else 1.0
    ctpr_3y = max(0.0, min(1.5, ctpr_3y))

    cl_nw = snapshot.contingent_liab_guarantees_cr / nw
    rpt_nw = snapshot.rpt_loans_icds_cr / nw
    unpledged_skin = snapshot.promoter_holding_pct * (1.0 - snapshot.promoter_pledge_pct / 100.0)

    # 1. 3Y Cumulative Cash Conversion
    if cfo_ebitda_3y >= THRESHOLDS["cfo_ebitda_3y_green"]:
        s1: DetectorStatus = "GREEN"
    elif cfo_ebitda_3y >= THRESHOLDS["cfo_ebitda_3y_red"]:
        s1 = "AMBER"
    else:
        s1 = "RED"

    # 2. Sloan Operating Accrual Ratio
    if sloan_accrual < THRESHOLDS["sloan_accrual_green"]:
        s2: DetectorStatus = "GREEN"
    elif sloan_accrual <= THRESHOLDS["sloan_accrual_red"]:
        s2 = "AMBER"
    else:
        s2 = "RED"

    # 3. Receivable Elasticity & Aging
    if dsri <= THRESHOLDS["dsri_green"] and snapshot.debtors_over_6m_share < THRESHOLDS["debtors_6m_green"]:
        s3: DetectorStatus = "GREEN"
    elif dsri > THRESHOLDS["dsri_red"] or snapshot.debtors_over_6m_share > THRESHOLDS["debtors_6m_red"]:
        s3 = "RED"
    else:
        s3 = "AMBER"

    # 4. CWIP Bogus Capex Decay
    if cwip_aged_ratio < THRESHOLDS["cwip_aged_green"]:
        s4: DetectorStatus = "GREEN"
    elif cwip_aged_ratio <= THRESHOLDS["cwip_aged_red"]:
        s4 = "AMBER"
    else:
        s4 = "RED"

    # 5. Ghost Cash Yield Divergence
    if ghost_cash_triggered:
        s5: DetectorStatus = "RED"
        d5_disp = f"{cash_yield:.1%} vs {cost_of_debt:.1%} Kd"
    elif de_ratio < 0.25 or cash_yield >= THRESHOLDS["ghost_cash_yield_green"]:
        s5 = "GREEN"
        d5_disp = f"{cash_yield:.1%} / Low Debt" if de_ratio < 0.25 else f"{cash_yield:.1%} / {cost_of_debt:.1%} Kd"
    elif cash_yield >= 0.025:
        s5 = "AMBER"
        d5_disp = f"{cash_yield:.1%} / {cost_of_debt:.1%} Kd"
    else:
        s5 = "AMBER"
        d5_disp = f"{cash_yield:.1%} / D/E {de_ratio:.2f}x"

    # 6. Cash Tax Paid Ratio (CTPR)
    if ctpr_3y >= THRESHOLDS["ctpr_green"]:
        s6: DetectorStatus = "GREEN"
    elif ctpr_3y >= THRESHOLDS["ctpr_red"]:
        s6 = "AMBER"
    else:
        s6 = "RED"

    # 7. Governance, Pledge, CL & RPT Matrix
    if (
        snapshot.promoter_pledge_pct > THRESHOLDS["pledge_red"] * 100.0
        or cl_nw > THRESHOLDS["cl_nw_red"]
        or rpt_nw > THRESHOLDS["rpt_loans_nw_red"]
        or snapshot.auditor_or_cfo_resigned_non_top10
        or snapshot.caro_iib_or_vii_flagged
    ):
        s7: DetectorStatus = "RED"
    elif (
        snapshot.promoter_pledge_pct >= 1.0
        or cl_nw >= THRESHOLDS["cl_nw_green"]
        or rpt_nw >= 0.02
    ):
        s7 = "AMBER"
    else:
        s7 = "GREEN"

    detectors = [
        DetectorResult(
            "cfo_ebitda",
            "3Y Lease-Adj CFO / EBITDA",
            cfo_ebitda_3y,
            f"{cfo_ebitda_3y:.1%}",
            "≥ 75% Green",
            s1,
            "Ind-AS 116 lease outflows deducted from CFO",
            "Cox & Kings / Sintex",
        ),
        DetectorResult(
            "sloan",
            "Sloan Operating Accrual",
            sloan_accrual,
            f"{sloan_accrual:+.1%}",
            "< +4.0% Green",
            s2,
            "(PAT − CFO_adj) / Avg Total Assets",
            "Brightcom / Eros",
        ),
        DetectorResult(
            "dsri",
            "Receivable Elasticity (DSRI)",
            dsri,
            f"{dsri:.2f}x",
            "≤ 1.08x Green",
            s3,
            f"AR/Sales YoY; {snapshot.debtors_over_6m_share:.1%} aged >6M",
            "Manpasand Beverages",
        ),
        DetectorResult(
            "cwip",
            "CWIP Aged >2Y / Gross Block",
            cwip_aged_ratio,
            f"{cwip_aged_ratio:.1%}",
            "< 5.0% Green",
            s4,
            "Active CWIP <2Y excluded from penalty",
            "Manpasand / Gensol",
        ),
        DetectorResult(
            "ghost_cash",
            "Cash Yield vs. Cost of Debt",
            cash_yield,
            d5_disp,
            "≥ 4.5% or Low Debt",
            s5,
            f"Implied yield on ₹{snapshot.avg_cash_bank_cr:,.0f} Cr cash (D/E {de_ratio:.2f}x)",
            "Satyam FY08",
        ),
        DetectorResult(
            "ctpr",
            "3Y Cash Tax / P&L Tax (CTPR)",
            ctpr_3y,
            f"{ctpr_3y:.1%}",
            "≥ 85% Green",
            s6,
            "Cash tax paid (CF) vs current tax (P&L)",
            "Brightcom / Geodesic",
        ),
        DetectorResult(
            "gov",
            "Pledge / CL / RPT Matrix",
            unpledged_skin,
            f"{snapshot.promoter_pledge_pct:.0f}% / {cl_nw:.0%} / {rpt_nw:.1%}",
            "0% / <15% / <2%",
            s7,
            f"Unpledged promoter skin {unpledged_skin:.1f}%",
            "DHFL / ZEEL / Gensol",
        ),
    ]

    # Exact weighted score: 30 / 25 / 20 / 25
    pts_cash = _score_band(s1, 18.0) + _score_band(s2, 12.0)
    pts_wc = _score_band(s3, 14.0) + _score_band(s4, 11.0)
    pts_tax = _score_band(s5, 9.0) + _score_band(s6, 11.0)
    pts_gov = _score_band(s7, 25.0)
    base_score = pts_cash + pts_wc + pts_tax + pts_gov

    if conso_audit is not None and conso_audit.subsidiary_opacity_flag:
        base_score = max(0.0, base_score - 12.0)

    final_score, breakers = apply_circuit_breakers(
        base_score=base_score,
        auditor_or_cfo_resigned_non_top10=snapshot.auditor_or_cfo_resigned_non_top10,
        caro_iib_or_vii_flagged=snapshot.caro_iib_or_vii_flagged,
        ghost_cash_triggered=ghost_cash_triggered,
        cfo_ebitda_3y=cfo_ebitda_3y,
    )
    if conso_audit is not None and conso_audit.subsidiary_opacity_flag:
        breakers.append("Law 1 Subsidiary Opacity Flag (−12 pts applied)")

    ind_m = compute_ind_m_score(snapshot, dsri, sloan_accrual, ctpr_3y)

    return IndAsForensicReport(
        ticker=snapshot.ticker,
        prism_score=final_score,
        trust_score=map_prism_to_trust_score(final_score),
        ind_m_score=ind_m,
        detectors=detectors,
        circuit_breakers_triggered=breakers,
        base_score_pre_veto=round(base_score, 1),
        cfo_ebitda_3y=round(cfo_ebitda_3y, 4),
        sloan_accrual=round(sloan_accrual, 4),
        dsri=round(dsri, 4),
        cwip_aged_ratio=round(cwip_aged_ratio, 4),
        ctpr_3y=round(ctpr_3y, 4),
        ghost_cash_triggered=ghost_cash_triggered,
    )
