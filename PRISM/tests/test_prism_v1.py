"""Automated verification suite for PRISM v1 (per PRISM_V1_MASTER_PROMPT.md).

Tests:
1. All 6 historical Indian blowup backtests score <= 45 with Red/veto flags.
2. Law 1 Consolidated vs. Standalone subsidiary opacity detection.
3. Law 2 Hard BFSI routing isolation (zero EBITDA / M-Score invocation).
4. Ind-AS 116 lease cash-outflow deduction & CWIP <2Y AQI correction.
5. Split-invariant Rupee Value-Per-Trade (VPT) under a 5:1 stock split.
6. Reverse-DCF brentq convergence (positive & negative FCFF fallback) and
   Ornstein-Uhlenbeck Monte Carlo probability invariants.
7. Compiled JSON completeness (34 live NSE + 6 blowups = 40 files) & zero
   prohibited SEBI recommendation tags in UI HTML/JS/compiled data.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from engines.blowups import build_blowup_suite
from engines.forensics_indas import (
    IndAsFinancialSnapshot,
    compute_ind_m_score,
    compute_lease_adjusted_cfo,
    score_indas_snapshot,
)
from engines.router import is_bfsi, reconcile_consolidated_standalone, route_forensic_engine
from engines.universe import LIVE_TICKERS, UNIVERSE
from engines.valuation_stoch import (
    compute_ke_india,
    run_ou_monte_carlo,
    solve_reverse_dcf_growth,
)
from engines.vpin_flow import compute_rupee_vpt

ROOT = Path(__file__).resolve().parent.parent


def test_all_six_blowups_trigger_red_pre_crash() -> None:
    dossiers, summaries = build_blowup_suite()
    assert len(dossiers) == 6
    assert len(summaries) == 6
    for s in summaries:
        assert s["prism_score"] <= 45.0, f"{s['ticker']} scored {s['prism_score']} (>45)"
        assert s["trust_score"] <= 570


def test_law1_subsidiary_opacity_flag() -> None:
    flagged = reconcile_consolidated_standalone(
        conso_pat_cr=912.0, standalone_pat_cr=162.0, sub_cash_tax_paid_cr=18.0
    )
    assert flagged.subsidiary_opacity_flag is True

    clean = reconcile_consolidated_standalone(
        conso_pat_cr=500.0, standalone_pat_cr=460.0, sub_cash_tax_paid_cr=10.0
    )
    assert clean.subsidiary_opacity_flag is False


def test_law2_bfsi_routing_isolation() -> None:
    bfsi_tickers = [m for m in UNIVERSE if m.sector_lens == "BFSI"]
    assert len(bfsi_tickers) == 7
    for m in bfsi_tickers:
        assert is_bfsi(m.sector_lens) is True
        assert route_forensic_engine(m.sector_lens) == "forensics_bfsi"

    for m in UNIVERSE:
        if m.sector_lens != "BFSI":
            assert route_forensic_engine(m.sector_lens) == "forensics_indas"


def test_indas116_lease_deduction_and_cwip_lt_2y_aqi_fix() -> None:
    assert compute_lease_adjusted_cfo(500.0, 120.0) == 380.0

    # Fast-growing clean manufacturer with heavy <2Y CWIP must NOT be penalized in IND-M-Score
    clean_capex = IndAsFinancialSnapshot(
        ticker="CLEAN_MFG", period_label="FY26",
        reported_cfo_3y_cr=(240, 290, 360), lease_principal_interest_3y_cr=(5, 5, 6),
        ebitda_adj_3y_cr=(280, 330, 410), pat_cr=250, avg_total_assets_cr=2200,
        receivables_t_cr=310, receivables_t1_cr=240, sales_t_cr=1800, sales_t1_cr=1300,
        debtors_over_6m_share=0.03, gross_block_cr=900, cwip_total_cr=650,
        cwip_over_2y_or_suspended_cr=0.0,  # 100% healthy <2Y CWIP
        interest_income_cash_cr=28, avg_cash_bank_cr=420, finance_cost_cr=18, avg_debt_cr=200,
        net_worth_cr=1600, cash_tax_paid_3y_cr=(60, 72, 85), current_tax_pnl_3y_cr=(62, 74, 88),
        promoter_holding_pct=65.0, promoter_pledge_pct=0.0,
        contingent_liab_guarantees_cr=80, rpt_loans_icds_cr=0.0,
    )
    rep_clean = score_indas_snapshot(clean_capex)
    assert rep_clean.cwip_aged_ratio == 0.0
    assert rep_clean.ind_m_score < -1.78
    assert rep_clean.prism_score >= 80.0

    # Same CWIP but >2Y aged/suspended must raise IND-M-Score
    stagnant_m = compute_ind_m_score(
        IndAsFinancialSnapshot(**{**clean_capex.__dict__, "cwip_over_2y_or_suspended_cr": 520.0}),
        dsri=rep_clean.dsri,
        sloan_accrual=rep_clean.sloan_accrual,
        ctpr_3y=rep_clean.ctpr_3y,
    )
    assert stagnant_m > rep_clean.ind_m_score


def test_rupee_vpt_is_split_invariant() -> None:
    # Pre-split: 1,000 shares @ ₹1,000 across 10 trades
    vpt_pre = compute_rupee_vpt(1_000 * 1_000.0, 10)
    # 5:1 stock split: 5,000 shares @ ₹200 across 10 trades
    vpt_post = compute_rupee_vpt(5_000 * 200.0, 10)
    assert vpt_pre == pytest.approx(vpt_post, rel=1e-9)


def test_reverse_dcf_and_ou_monte_carlo_invariants() -> None:
    g_pos = solve_reverse_dcf_growth(ev_current_cr=15000.0, fcff0_cr=420.0, wacc=0.125)
    assert -25.0 <= g_pos <= 60.0

    # Negative FCFF fallback must still converge smoothly
    g_neg = solve_reverse_dcf_growth(
        ev_current_cr=15000.0, fcff0_cr=-180.0, wacc=0.125, fallback_nopat_cr=620.0
    )
    assert -25.0 <= g_neg <= 60.0

    ke = compute_ke_india(prism_score=82.0, promoter_pledge_pct=0.0, amihud_illiquidity_penalty=0.002)
    mc = run_ou_monte_carlo(
        ticker="TEST", ke_ind=ke, sales0_cr=2000.0, opm0=0.22, growth0=0.16,
        sector_median_opm=0.18, sales_to_capital=2.5, wacc=0.124,
        net_debt_cr=-200.0, shares_cr=10.0, cmp_inr=600.0,
    )
    assert mc.mc_p10 <= mc.mc_p50 <= mc.mc_p90
    assert 0.0 <= mc.prob_undervalued_pct <= 100.0


def test_compiled_outputs_and_sebi_compliance() -> None:
    radar_path = ROOT / "data" / "compiled" / "radar.json"
    blowups_path = ROOT / "data" / "compiled" / "blowups.json"
    stocks_dir = ROOT / "data" / "compiled" / "stocks"
    bundle_path = ROOT / "web" / "js" / "compiled-data.js"

    assert radar_path.exists(), "radar.json missing — run python3 -m engines.build_v1"
    assert blowups_path.exists()
    assert bundle_path.exists()

    radar = json.loads(radar_path.read_text())
    assert radar["universe_count"] == 34
    assert radar["blowup_count"] == 6
    assert {i["ticker"] for i in radar["items"]} == set(LIVE_TICKERS)

    for tk in LIVE_TICKERS:
        rec = json.loads((stocks_dir / f"{tk}.json").read_text())
        if rec["identity"]["is_bfsi"]:
            assert rec["scoring"]["ind_m_score"] is None
            assert len(rec["forensics"]["detectors"]) == 6
            assert rec["valuation"]["model_type"] == "RESIDUAL_INCOME_PB"
        else:
            assert rec["scoring"]["ind_m_score"] is not None
            assert len(rec["forensics"]["detectors"]) == 7

    # Zero prohibited SEBI recommendation labels in compiled UI bundle or HTML/JS
    banned = re.compile(r"\b(Strong Buy|Buy Rating|Sell Rating|Hold Rating|Target Price)\b", re.I)
    for p in [
        ROOT / "web" / "index.html",
        ROOT / "web" / "js" / "app.js",
        ROOT / "web" / "js" / "charts.js",
        bundle_path,
    ]:
        txt = p.read_text()
        # Allow the explicit disclaimer phrase "target prices" inside the disclaimer sentence only
        cleaned = re.sub(r"or target prices\.?", "", txt, flags=re.I)
        assert not banned.search(cleaned), f"Prohibited SEBI term found in {p.name}"
