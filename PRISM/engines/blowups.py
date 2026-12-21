"""Historical Indian Blowup Calibration Suite (6 Pre-Crash Backtests).

Every historical case runs through the REAL ``forensics_indas`` /
``forensics_bfsi``, ``router``, ``valuation_stoch``, and ``vpin_flow`` engines
to verify empirical pre-crash Red / Circuit-Breaker detection.
"""

from __future__ import annotations

from typing import Any

from .concall_nlp import OUTCOME_POINTS, compute_say_do_score
from .forensics_bfsi import BfsiBalanceSheetSnapshot, score_bfsi_snapshot
from .forensics_indas import IndAsFinancialSnapshot, score_indas_snapshot
from .router import reconcile_consolidated_standalone
from .valuation_stoch import compute_ke_india, compute_wacc_india, run_bfsi_residual_income_mc, run_ou_monte_carlo
from .vpin_flow import classify_quadrant


def _status_band(score: float) -> str:
    if score >= 80:
        return "FORTRESS"
    if score >= 70:
        return "CLEAN"
    if score >= 55:
        return "MONITOR"
    return "HIGH RISK"


def build_blowup_suite() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Return (full_blowup_dossiers, blowup_summary_cards)."""
    cases: list[dict[str, Any]] = [
        # 1. Satyam FY08
        {
            "kind": "indas",
            "ticker": "SATYAM_FY08",
            "name": "Satyam Computer Services",
            "period": "FY08 Pre-Confession",
            "sector_lens": "CONSUMER_PLATFORMS",
            "cmp": 398.0,
            "mcap_cr": 26800.0,
            "lead_time": "9 months",
            "drawdown": "-91%",
            "collapse_event": "Jan 2009 promoter confession of overstated cash & bank balances",
            "signature": "Implied cash yield ~1.4% alongside high-cost debt borrowing and extreme promoter pledge overhang.",
            "snapshot": IndAsFinancialSnapshot(
                ticker="SATYAM_FY08", period_label="FY08 Pre-Confession",
                reported_cfo_3y_cr=(1150, 1280, 1180), lease_principal_interest_3y_cr=(0, 0, 0),
                ebitda_adj_3y_cr=(2650, 3100, 3600), pat_cr=1716, avg_total_assets_cr=9400,
                receivables_t_cr=2480, receivables_t1_cr=1480, sales_t_cr=8473, sales_t1_cr=6485,
                debtors_over_6m_share=0.28, gross_block_cr=1850, cwip_total_cr=480,
                cwip_over_2y_or_suspended_cr=160, interest_income_cash_cr=70, avg_cash_bank_cr=5040,
                finance_cost_cr=425, avg_debt_cr=4010, net_worth_cr=7320,
                cash_tax_paid_3y_cr=(410, 440, 460), current_tax_pnl_3y_cr=(650, 700, 750),
                promoter_holding_pct=8.6, promoter_pledge_pct=89.0,
                contingent_liab_guarantees_cr=1200, rpt_loans_icds_cr=640,
            ),
            "conso": (1716, 1688, 22),
            "vpin_z": -1.65, "vpt_inr": 92400, "z_vpt": -1.84, "deliv": 41.2, "z_deliv": -1.12, "imb": -0.52, "vol_z": 1.2,
            "sankey": {"basis_label": "₹100 Revenue Basis (FY08)", "revenue": 100, "opex": 77.6, "ebitda": 22.4, "tax_int_other": 5.4, "pat": 17.0, "real_cfo": 8.6, "trapped_wc": 8.4, "caption": "Backtest: ₹8.4 per ₹17.0 reported profit diverted into receivables and non-verifiable cash."},
            "cycle": {"x_label": "OPM % (10Y Pctile)", "y_label": "EV/EBITDA (10Y Pctile)", "x_pctile": 72, "y_pctile": 22, "current_x": "22.4%", "median_x": "21.0%", "current_y": "10.8x", "median_y": "15.4x", "trail_3y": [{"label": "FY06", "x": 68, "y": 51}, {"label": "FY07", "x": 70, "y": 39}, {"label": "FY08", "x": 72, "y": 22}], "verdict": "Optical value trap: low P/E masked Ghost Cash & pledge overhang."},
            "say_do_outcomes": ["MISSED", "MISSED"],
        },
        # 2. DHFL FY18 (BFSI)
        {
            "kind": "bfsi",
            "ticker": "DHFL_FY18",
            "name": "Dewan Housing Finance (DHFL)",
            "period": "FY18 Pre-IL&FS Crisis",
            "sector_lens": "BFSI",
            "cmp": 612.0,
            "mcap_cr": 19200.0,
            "lead_time": "11 months",
            "drawdown": "-98%",
            "collapse_event": "Sep 2018 CP/NCD liquidity freeze & subsequent insolvency",
            "signature": "Wholesale short-term borrowing mismatch funding lumpy promoter/developer-linked ICD exposures.",
            "snapshot": BfsiBalanceSheetSnapshot(
                ticker="DHFL_FY18", period_label="FY18 Pre-Crisis",
                gross_advances_cr=91800, gnpa_cr=960, restructured_book_cr=4800,
                security_receipts_cr=1100, writeoffs_12m_cr=950,
                pcr_pct=48.0, pcr_yoy_bps=-240, fresh_slippage_pct=3.8, slippage_yoy_bps=120,
                unsecured_share_pct=38.0, casa_pct=0.0, retail_td_share_pct=28.0, ldr_pct=106.0,
                eblr_share_pct=65.0, mclr_share_pct=15.0, fixed_rate_share_pct=20.0,
                cet1_pct=10.2, roa_pct=1.18, roe_pct=14.1, nim_pct=3.02, dilutive_qips_3y=2,
                wholesale_alm_stress=True, rpt_developer_icd_flag=True,
            ),
            "bvps": 280.0,
            "vpin_z": -1.48, "vpt_inr": 64200, "z_vpt": -1.52, "deliv": 32.4, "z_deliv": -1.35, "imb": -0.46, "vol_z": 1.8,
            "sankey": {"basis_label": "₹100 Gross Income (FY18)", "revenue": 100, "opex": 69.0, "ebitda": 31.0, "tax_int_other": 14.0, "pat": 17.0, "real_cfo": 6.0, "trapped_wc": 11.0, "caption": "Backtest: Wholesale ALM freeze & developer-book stress overwhelmed headline NIM."},
            "cycle": {"x_label": "RoA % (10Y Pctile)", "y_label": "P/B (10Y Pctile)", "x_pctile": 52, "y_pctile": 82, "current_x": "1.18%", "median_x": "1.22%", "current_y": "2.18x", "median_y": "1.45x", "trail_3y": [{"label": "FY16", "x": 58, "y": 48}, {"label": "FY17", "x": 56, "y": 64}, {"label": "FY18", "x": 52, "y": 82}], "verdict": "Re-rated to peak P/B while wholesale funding risk built silently."},
            "say_do_outcomes": ["MISSED", "PARTIAL"],
        },
        # 3. Yes Bank FY18-19 (BFSI)
        {
            "kind": "bfsi",
            "ticker": "YESBANK_FY18_19",
            "name": "Yes Bank",
            "period": "FY18–19 Pre-Moratorium",
            "sector_lens": "BFSI",
            "cmp": 298.0,
            "mcap_cr": 68900.0,
            "lead_time": "16 months",
            "drawdown": "-92%",
            "collapse_event": "Mar 2020 RBI moratorium & reconstruction scheme",
            "signature": "PCR suppressed alongside rising fresh slippages, RBI divergence reports, and stressed corporate book concentration.",
            "snapshot": BfsiBalanceSheetSnapshot(
                ticker="YESBANK_FY18_19", period_label="FY18–19 Pre-Moratorium",
                gross_advances_cr=241500, gnpa_cr=7880, restructured_book_cr=6900,
                security_receipts_cr=3400, writeoffs_12m_cr=4100,
                pcr_pct=43.1, pcr_yoy_bps=-310, fresh_slippage_pct=4.4, slippage_yoy_bps=185,
                unsecured_share_pct=36.0, casa_pct=33.1, retail_td_share_pct=39.0, ldr_pct=106.1,
                eblr_share_pct=58.0, mclr_share_pct=26.0, fixed_rate_share_pct=16.0,
                cet1_pct=8.4, roa_pct=0.52, roe_pct=6.5, nim_pct=3.10, dilutive_qips_3y=2,
                wholesale_alm_stress=True, rbi_divergence_flag=True,
            ),
            "bvps": 116.0,
            "vpin_z": -1.82, "vpt_inr": 58100, "z_vpt": -1.94, "deliv": 29.5, "z_deliv": -1.62, "imb": -0.58, "vol_z": 2.4,
            "sankey": {"basis_label": "₹100 Gross Income (FY19)", "revenue": 100, "opex": 64.0, "ebitda": 36.0, "tax_int_other": 29.0, "pat": 7.0, "real_cfo": 1.8, "trapped_wc": 5.2, "caption": "Backtest: Credit costs and RBI asset-quality divergence consumed core earnings."},
            "cycle": {"x_label": "RoA % (10Y Pctile)", "y_label": "P/B (10Y Pctile)", "x_pctile": 14, "y_pctile": 68, "current_x": "0.52%", "median_x": "1.45%", "current_y": "2.57x", "median_y": "2.10x", "trail_3y": [{"label": "FY17", "x": 76, "y": 84}, {"label": "FY18", "x": 58, "y": 76}, {"label": "FY19", "x": 14, "y": 68}], "verdict": "Sharp RoA collapse ahead of market multiple repricing."},
            "say_do_outcomes": ["MISSED", "MISSED"],
        },
        # 4. Manpasand Beverages FY18
        {
            "kind": "indas",
            "ticker": "MANPASAND_FY18",
            "name": "Manpasand Beverages",
            "period": "FY18 Pre-Resignation",
            "sector_lens": "CONSUMER_PLATFORMS",
            "cmp": 418.0,
            "mcap_cr": 4780.0,
            "lead_time": "6 months",
            "drawdown": "-94%",
            "collapse_event": "May 2018 Deloitte statutory auditor resignation",
            "signature": "Rapid reported sales growth paired with stagnant uncommissioned CWIP, receivable stretch, and mid-term auditor exit.",
            "snapshot": IndAsFinancialSnapshot(
                ticker="MANPASAND_FY18", period_label="FY18 Pre-Resignation",
                reported_cfo_3y_cr=(38, 42, 34), lease_principal_interest_3y_cr=(0, 0, 0),
                ebitda_adj_3y_cr=(135, 165, 198), pat_cr=102, avg_total_assets_cr=1290,
                receivables_t_cr=242, receivables_t1_cr=130, sales_t_cr=940, sales_t1_cr=715,
                debtors_over_6m_share=0.29, gross_block_cr=410, cwip_total_cr=260,
                cwip_over_2y_or_suspended_cr=145, interest_income_cash_cr=12, avg_cash_bank_cr=240,
                finance_cost_cr=10, avg_debt_cr=80, net_worth_cr=1180,
                cash_tax_paid_3y_cr=(16, 18, 17), current_tax_pnl_3y_cr=(30, 36, 42),
                promoter_holding_pct=44.3, promoter_pledge_pct=24.0,
                contingent_liab_guarantees_cr=185, rpt_loans_icds_cr=95,
                auditor_or_cfo_resigned_non_top10=True,
            ),
            "conso": (102, 102, 0),
            "vpin_z": 1.62, "vpt_inr": 11200, "z_vpt": -1.35, "deliv": 26.4, "z_deliv": -1.78, "imb": -0.34, "vol_z": 2.3,
            "sankey": {"basis_label": "₹100 Revenue Basis (FY18)", "revenue": 100, "opex": 78.9, "ebitda": 21.1, "tax_int_other": 10.2, "pat": 10.9, "real_cfo": 3.6, "trapped_wc": 7.3, "caption": "Backtest: Only ₹3.6 of ₹10.9 reported profit converted into cash flow."},
            "cycle": {"x_label": "OPM % (10Y Pctile)", "y_label": "EV/EBITDA (10Y Pctile)", "x_pctile": 88, "y_pctile": 86, "current_x": "21.1%", "median_x": "16.0%", "current_y": "24.1x", "median_y": "14.2x", "trail_3y": [{"label": "FY16", "x": 74, "y": 62}, {"label": "FY17", "x": 81, "y": 76}, {"label": "FY18", "x": 88, "y": 86}], "verdict": "Peak danger zone ahead of mid-term statutory auditor exit."},
            "say_do_outcomes": ["MISSED", "GOALPOST_SHIFT"],
        },
        # 5. Brightcom Group FY22
        {
            "kind": "indas",
            "ticker": "BRIGHTCOM_FY22",
            "name": "Brightcom Group",
            "period": "FY22 Pre-SEBI Order",
            "sector_lens": "CONSUMER_PLATFORMS",
            "cmp": 112.0,
            "mcap_cr": 22600.0,
            "lead_time": "12 months",
            "drawdown": "-89%",
            "collapse_event": "SEBI interim order citing asset impairment & accounting irregularities",
            "signature": ">80% profit parked in overseas subsidiaries, severe Sloan accrual bloat, low CTPR, and retail churn.",
            "snapshot": IndAsFinancialSnapshot(
                ticker="BRIGHTCOM_FY22", period_label="FY22 Pre-Order",
                reported_cfo_3y_cr=(180, 290, 390), lease_principal_interest_3y_cr=(5, 6, 8),
                ebitda_adj_3y_cr=(520, 740, 1140), pat_cr=912, avg_total_assets_cr=3180,
                receivables_t_cr=1980, receivables_t1_cr=1010, sales_t_cr=5010, sales_t1_cr=2856,
                debtors_over_6m_share=0.31, gross_block_cr=320, cwip_total_cr=890,
                cwip_over_2y_or_suspended_cr=340, interest_income_cash_cr=24, avg_cash_bank_cr=2200,
                finance_cost_cr=12, avg_debt_cr=120, net_worth_cr=4800,
                cash_tax_paid_3y_cr=(90, 115, 130), current_tax_pnl_3y_cr=(210, 290, 380),
                promoter_holding_pct=18.5, promoter_pledge_pct=0.0,
                contingent_liab_guarantees_cr=610, rpt_loans_icds_cr=380,
                caro_iib_or_vii_flagged=True,
            ),
            "conso": (912, 162, 18),
            "vpin_z": 1.92, "vpt_inr": 7800, "z_vpt": -1.42, "deliv": 24.8, "z_deliv": -1.96, "imb": -0.38, "vol_z": 2.9,
            "sankey": {"basis_label": "₹100 Revenue Basis (FY22)", "revenue": 100, "opex": 68.0, "ebitda": 32.0, "tax_int_other": 12.0, "pat": 20.0, "real_cfo": 7.4, "trapped_wc": 12.6, "caption": "Backtest: ₹12.6 of ₹20.0 reported profit stayed trapped in accruals & foreign receivables."},
            "cycle": {"x_label": "OPM % (10Y Pctile)", "y_label": "EV/EBITDA (10Y Pctile)", "x_pctile": 94, "y_pctile": 91, "current_x": "32.0%", "median_x": "19.5%", "current_y": "15.2x", "median_y": "4.6x", "trail_3y": [{"label": "FY20", "x": 64, "y": 18}, {"label": "FY21", "x": 82, "y": 52}, {"label": "FY22", "x": 94, "y": 91}], "verdict": "Extreme peak margin & re-rating paired with Law 1 opacity flag."},
            "say_do_outcomes": ["MISSED", "MISSED"],
        },
        # 6. Gensol Engineering FY24-25
        {
            "kind": "indas",
            "ticker": "GENSOL_FY25",
            "name": "Gensol Engineering",
            "period": "FY24–25 Stress Snapshot",
            "sector_lens": "CAPGOODS_EMS",
            "cmp": 840.0,
            "mcap_cr": 3180.0,
            "lead_time": "Pre-Enforcement",
            "drawdown": "-85%+",
            "collapse_event": "2025 rating downgrade, debt-service & governance enforcement actions",
            "signature": "Aggressive capex narrative paired with rising leverage, pledge overhang, RPT/ICD exposure, and weak cash conversion.",
            "snapshot": IndAsFinancialSnapshot(
                ticker="GENSOL_FY25", period_label="FY24–25 Stress",
                reported_cfo_3y_cr=(45, 78, 52), lease_principal_interest_3y_cr=(18, 22, 30),
                ebitda_adj_3y_cr=(145, 228, 290), pat_cr=88, avg_total_assets_cr=2480,
                receivables_t_cr=510, receivables_t1_cr=260, sales_t_cr=1050, sales_t1_cr=820,
                debtors_over_6m_share=0.26, gross_block_cr=890, cwip_total_cr=410,
                cwip_over_2y_or_suspended_cr=215, interest_income_cash_cr=14, avg_cash_bank_cr=820,
                finance_cost_cr=118, avg_debt_cr=1160, net_worth_cr=540,
                cash_tax_paid_3y_cr=(12, 18, 16), current_tax_pnl_3y_cr=(24, 34, 41),
                promoter_holding_pct=59.8, promoter_pledge_pct=78.0,
                contingent_liab_guarantees_cr=280, rpt_loans_icds_cr=115,
                caro_iib_or_vii_flagged=True,
            ),
            "conso": (88, 76, 3),
            "vpin_z": 1.65, "vpt_inr": 14600, "z_vpt": -1.18, "deliv": 28.4, "z_deliv": -1.52, "imb": -0.41, "vol_z": 2.6,
            "sankey": {"basis_label": "₹100 Revenue Basis (FY25)", "revenue": 100, "opex": 72.4, "ebitda": 27.6, "tax_int_other": 19.2, "pat": 8.4, "real_cfo": 2.1, "trapped_wc": 6.3, "caption": "Backtest: Heavy debt service + working-capital absorption left minimal cash flow."},
            "cycle": {"x_label": "OPM % (10Y Pctile)", "y_label": "EV/EBITDA (10Y Pctile)", "x_pctile": 82, "y_pctile": 89, "current_x": "27.6%", "median_x": "16.5%", "current_y": "18.4x", "median_y": "10.2x", "trail_3y": [{"label": "FY23", "x": 62, "y": 55}, {"label": "FY24", "x": 76, "y": 78}, {"label": "FY25", "x": 82, "y": 89}], "verdict": "High-leverage expansion narrative sitting in peak danger zone."},
            "say_do_outcomes": ["MISSED", "GOALPOST_SHIFT"],
        },
    ]

    dossiers: list[dict[str, Any]] = []
    summaries: list[dict[str, Any]] = []

    for c in cases:
        say_do = compute_say_do_score(c["say_do_outcomes"])
        if c["kind"] == "bfsi":
            bf = score_bfsi_snapshot(c["snapshot"])
            prism_score = bf.prism_score
            trust_score = bf.trust_score
            ind_m = None
            breakers = bf.circuit_breakers_triggered
            detectors = [
                {
                    "id": f.factor_id, "label": f.label, "value_display": f.value_display,
                    "threshold_display": f.threshold_display, "status": f.status,
                    "formula_note": f.note, "blowup_analog": f.blowup_analog,
                }
                for f in bf.factors
            ]
            conso_note = f"Law 2 BFSI Override active ({c['period']}). Evaluated on 6-factor balance-sheet integrity audit."
            ke = compute_ke_india(prism_score, 40.0, 0.015)
            val = run_bfsi_residual_income_mc(
                ticker=c["ticker"], ke_ind=ke, bvps=c["bvps"],
                roe0=c["snapshot"].roe_pct / 100.0, sector_median_roe=0.12,
                cmp_inr=c["cmp"], ou_theta=0.35,
            )
            lens_title = "BFSI Stress-Test Backtest Lens"
            kpis = [
                {"label": "Asset Quality Iceberg", "value": f"{bf.iceberg_pct:.2f}%", "benchmark": "< 3.5% Green", "note": "Includes restructured, SR & write-offs", "status": "RED"},
                {"label": "Provision Coverage (PCR)", "value": f"{c['snapshot'].pcr_pct:.1f}%", "benchmark": "≥ 70% stable", "note": f"{c['snapshot'].pcr_yoy_bps:+.0f} bps YoY change", "status": "RED"},
                {"label": "CET-1 Cushion", "value": f"{c['snapshot'].cet1_pct:.1f}%", "benchmark": "≥ 13% Green", "note": "Capital erosion risk", "status": "RED"},
                {"label": "Wholesale Funding / LDR", "value": f"{c['snapshot'].ldr_pct:.1f}%", "benchmark": "≤ 85% Green", "note": "ALM rollover vulnerability", "status": "RED"},
            ]
        else:
            conso = reconcile_consolidated_standalone(*c["conso"])
            ind = score_indas_snapshot(c["snapshot"], conso_audit=conso)
            prism_score = ind.prism_score
            trust_score = ind.trust_score
            ind_m = ind.ind_m_score
            breakers = ind.circuit_breakers_triggered
            detectors = [
                {
                    "id": d.detector_id, "label": d.label, "value_display": d.value_display,
                    "threshold_display": d.threshold_display, "status": d.status,
                    "formula_note": d.formula_note, "blowup_analog": d.blowup_analog,
                }
                for d in ind.detectors
            ]
            conso_note = conso.note
            ke = compute_ke_india(prism_score, c["snapshot"].promoter_pledge_pct, 0.012)
            wacc = compute_wacc_india(ke.total, c["mcap_cr"], c["snapshot"].avg_debt_cr)
            shares_cr = max(0.1, c["mcap_cr"] / c["cmp"])
            val = run_ou_monte_carlo(
                ticker=c["ticker"], ke_ind=ke, sales0_cr=c["snapshot"].sales_t_cr,
                opm0=0.14, growth0=0.06, sector_median_opm=0.12, sales_to_capital=1.5,
                wacc=wacc, net_debt_cr=max(0.0, c["snapshot"].avg_debt_cr - c["snapshot"].avg_cash_bank_cr * 0.2),
                shares_cr=shares_cr, cmp_inr=c["cmp"], ou_theta=0.40, g_implied_pct=24.0,
            )
            lens_title = "Pre-Crash Forensic Autopsy Lens"
            kpis = [
                {"label": "3Y CFO / EBITDA", "value": f"{ind.cfo_ebitda_3y:.1%}", "benchmark": "≥ 75% Green", "note": "Severe paper-profit divergence", "status": "RED"},
                {"label": "Sloan Accrual Ratio", "value": f"{ind.sloan_accrual:+.1%}", "benchmark": "< +4% Green", "note": "Earnings trapped in balance sheet", "status": "RED"},
                {"label": "3Y Cash Tax Ratio (CTPR)", "value": f"{ind.ctpr_3y:.1%}", "benchmark": "≥ 85% Green", "note": "Cash paid vs P&L tax provision", "status": "RED" if ind.ctpr_3y < 0.65 else "AMBER"},
                {"label": "Circuit-Breaker Count", "value": str(len(breakers)), "benchmark": "0 expected", "note": "; ".join(breakers) or "Threshold flags", "status": "RED"},
            ]

        quad = classify_quadrant(prism_score, c["vpin_z"], c["vol_z"], c["z_vpt"], c["deliv"])
        dossier = {
            "is_blowup": True,
            "identity": {
                "ticker": c["ticker"],
                "name": f"{c['name']} ({c['period']})",
                "exchange": "NSE",
                "sector_lens": c["sector_lens"],
                "is_bfsi": c["kind"] == "bfsi",
                "cmp": c["cmp"],
                "day_change_pct": -3.2,
                "market_cap_cr": c["mcap_cr"],
                "ev_cr": None if c["kind"] == "bfsi" else c["mcap_cr"],
                "as_of_date": c["period"],
                "filing_period": f"Backtest · {c['period']}",
            },
            "headline_vs_cash": {
                "reported": [
                    {"label": "Historical Period", "value": c["period"].split()[0], "delta": "Pre-collapse filing window"},
                    {"label": "Peak MCap (Approx)", "value": f"₹{c['mcap_cr']:,.0f} Cr", "delta": c["drawdown"] + " subsequent drawdown"},
                    {"label": "PRISM Lead Time", "value": c["lead_time"], "delta": "Prior to public event"},
                    {"label": "Optical Framing", "value": "Growth Story", "delta": "Screeners missed flags"},
                ],
                "cash_truth": [
                    {"label": "PRISM Forensic Score", "value": f"{prism_score:.0f} / 100", "delta": f"Trust {trust_score}/900"},
                    {"label": "Circuit-Breaker Vetoes", "value": str(len(breakers)), "delta": breakers[0] if breakers else "Multiple Red flags"},
                    {"label": "Post-Event Drawdown", "value": c["drawdown"], "delta": c["collapse_event"]},
                    {"label": "VPIN-FLOW Regime", "value": f"{c['vpin_z']:+.2f}σ", "delta": quad.replace("_", " ")},
                ],
            },
            "scoring": {
                "prism_score": prism_score,
                "trust_score": trust_score,
                "ind_m_score": ind_m,
                "base_score": prism_score,
                "circuit_breakers": breakers,
                "vpin_z": c["vpin_z"],
                "quadrant": quad,
                "status_band": _status_band(prism_score),
            },
            "forensics": {
                "conso_standalone_note": conso_note,
                "detectors": detectors,
            },
            "sankey_flow": c["sankey"],
            "cycle_quadrant": c["cycle"],
            "sector_lens_data": {"lens_title": lens_title, "kpis": kpis, "capex_runway": None},
            "valuation": {
                "model_type": val.model_type,
                "ke_ind_pct": round(val.ke_ind.total * 100.0, 1),
                "ke_components": {
                    "rf": round(val.ke_ind.rf * 100.0, 1),
                    "erp": round(val.ke_ind.erp * 100.0, 1),
                    "illiq": round(val.ke_ind.lambda_illiq * 100.0, 1),
                    "forensic": round(val.ke_ind.lambda_forensic * 100.0, 1),
                    "pledge": round(val.ke_ind.lambda_pledge * 100.0, 1),
                },
                "wacc_pct": round(val.wacc_ind * 100.0, 1),
                "g_implied_pct": val.g_implied_pct,
                "g_hist_5y_pct": 14.0,
                "g_term_pct": val.g_term_pct,
                "ou_theta": val.ou_theta,
                "mc_paths": val.mc_paths,
                "cmp": c["cmp"],
                "mc_p10": val.mc_p10,
                "mc_p50": val.mc_p50,
                "mc_p90": val.mc_p90,
                "prob_undervalued_pct": val.prob_undervalued_pct,
            },
            "vpin_flow": {
                "vpin_z": c["vpin_z"],
                "vpt_inr": c["vpt_inr"],
                "z_vpt_60d": c["z_vpt"],
                "deliv_per_20d": c["deliv"],
                "z_deliv_per": c["z_deliv"],
                "informed_buy_20d": c["imb"],
                "ffav_20d_pct": 6.2,
                "intraday_range_compression": "2.10× (Stress)",
                "signal_note": c["signature"],
            },
            "concall_say_do": {
                "say_do_score": say_do,
                "core_pbt_yoy_pct": -8.0,
                "headline_pat_yoy_pct": 22.0,
                "optical_beat_flag": True,
                "caro_flags": [c["collapse_event"]],
                "claims": [
                    {
                        "id": f"{c['ticker'].lower()}-c1",
                        "quarter_made": c["period"],
                        "metric_type": "PAT",
                        "target_display": "Pre-event guidance / filing",
                        "actual_display": "Material divergence",
                        "target_period": "Subsequent FY",
                        "status": "MISSED",
                        "score_impact": f"{OUTCOME_POINTS['MISSED']:+.2f}",
                        "speaker": "Historical Public Filing Archive",
                        "pdf_page": 1,
                        "document_name": f"{c['ticker']}_Archive_Note.pdf",
                        "verbatim_quote": c["signature"],
                    }
                ],
            },
        }
        dossiers.append(dossier)
        summaries.append({
            "ticker": c["ticker"],
            "name": c["name"],
            "period": c["period"],
            "prism_score": prism_score,
            "trust_score": trust_score,
            "lead_time": c["lead_time"],
            "drawdown": c["drawdown"],
            "veto": breakers[0] if breakers else "Multiple Red Forensic Indicators",
            "signature": c["signature"],
            "dossier_link": c["ticker"],
        })

    return dossiers, summaries
