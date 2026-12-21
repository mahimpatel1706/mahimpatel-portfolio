"""PRISM v1 Curated Universe (34 Live NSE EQ Tickers across 5 Sector Lenses).

Every symbol is verified active in the official NSE CM Equity BhavCopy (`EQ` series).
Supplemental governance / regulatory fields (e.g., promoter pledge, BFSI PCR/CASA/
CET-1/EBLR mix, sector unit-economics baselines) are explicitly labelled as
baseline filing references because Yahoo Finance does not carry Indian XBRL
Schedule III / RBI Pillar-3 disclosures.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from .router import SectorLens


@dataclass(frozen=True)
class TickerMeta:
    ticker: str
    name: str
    sector_lens: SectorLens
    promoter_pct: float
    pledge_pct: float = 0.0
    locked_fdi_govt_pct: float = 0.0
    ou_theta: float = 0.25
    sales_to_capital: float = 2.2
    debtors_over_6m_share: float = 0.04
    cwip_over_2y_share: float = 0.01
    contingent_liab_nw_pct: float = 0.08
    rpt_loans_nw_pct: float = 0.005
    utilization_pct: float = 78.0
    note: str = ""
    bfsi_ref: dict[str, Any] = field(default_factory=dict)
    lens_highlights: list[dict[str, str]] = field(default_factory=list)
    claims: list[dict[str, Any]] = field(default_factory=list)
    caro_flags: list[str] = field(default_factory=list)


UNIVERSE: list[TickerMeta] = [
    # ------------------------------------------------------------------
    # 1. BFSI (7) — Hard-routed to Organ 1B (forensics_bfsi) + RI/P-B
    # ------------------------------------------------------------------
    TickerMeta(
        ticker="TMB",
        name="Tamilnad Mercantile Bank Ltd.",
        sector_lens="BFSI",
        promoter_pct=0.0,
        ou_theta=0.25,
        bfsi_ref={
            "gnpa_pct": 1.36, "restructured_pct": 0.62, "sr_pct": 0.12, "writeoffs_12m_pct": 0.38,
            "pcr_pct": 74.6, "pcr_yoy_bps": 110, "fresh_slippage_pct": 0.92, "slippage_yoy_bps": -14,
            "unsecured_share_pct": 4.1, "casa_pct": 28.4, "retail_td_share_pct": 86.0, "ldr_pct": 82.1,
            "eblr_share_pct": 31.0, "mclr_share_pct": 44.0, "fixed_rate_share_pct": 25.0,
            "cet1_pct": 24.8, "roa_pct": 1.82, "roe_pct": 13.8, "nim_pct": 4.08, "dilutive_qips_3y": 0,
        },
        claims=[
            {"quarter_made": "Q1 FY25", "metric_type": "EBITDA_MARGIN", "target_display": "NIM ~4.00% band", "actual_display": "4.08% delivered", "target_period": "FY25", "status": "MET", "speaker": "Managing Director & CEO", "pdf_page": 5, "document_name": "TMB_Q1FY25_Concall_Ref.pdf", "verbatim_quote": "Focus remains on defending net interest margins around 4.00% through secured RAM and gold-backed advances."},
            {"quarter_made": "Q2 FY25", "metric_type": "REVENUE_GROWTH", "target_display": "12–14% Loan growth", "actual_display": "9.8% delivered", "target_period": "FY25", "status": "PARTIAL", "speaker": "Executive Director", "pdf_page": 11, "document_name": "TMB_Q2FY25_Concall_Ref.pdf", "verbatim_quote": "Advance growth expected to accelerate into the 12%–14% band as SME branch processing ramps up."},
        ],
    ),
    TickerMeta(
        ticker="HDFCBANK",
        name="HDFC Bank Ltd.",
        sector_lens="BFSI",
        promoter_pct=0.0,
        ou_theta=0.20,
        bfsi_ref={
            "gnpa_pct": 1.38, "restructured_pct": 0.45, "sr_pct": 0.08, "writeoffs_12m_pct": 0.42,
            "pcr_pct": 71.2, "pcr_yoy_bps": 40, "fresh_slippage_pct": 1.18, "slippage_yoy_bps": 6,
            "unsecured_share_pct": 14.2, "casa_pct": 35.3, "retail_td_share_pct": 83.0, "ldr_pct": 98.2,
            "eblr_share_pct": 47.0, "mclr_share_pct": 21.0, "fixed_rate_share_pct": 32.0,
            "cet1_pct": 17.3, "roa_pct": 1.91, "roe_pct": 14.6, "nim_pct": 3.46, "dilutive_qips_3y": 0,
        },
        claims=[
            {"quarter_made": "Q1 FY25", "metric_type": "DEBT_REDUCTION", "target_display": "Gradual LDR normalization", "actual_display": "LDR eased YoY", "target_period": "FY25–FY26", "status": "MET", "speaker": "Chief Financial Officer", "pdf_page": 7, "document_name": "HDFCBANK_Q1FY25_Concall_Ref.pdf", "verbatim_quote": "Post-merger balance sheet strategy prioritizes retail deposit mobilization to steadily glide LDR downward."},
        ],
    ),
    TickerMeta(
        ticker="ICICIBANK",
        name="ICICI Bank Ltd.",
        sector_lens="BFSI",
        promoter_pct=0.0,
        ou_theta=0.20,
        bfsi_ref={
            "gnpa_pct": 1.97, "restructured_pct": 0.24, "sr_pct": 0.05, "writeoffs_12m_pct": 0.35,
            "pcr_pct": 78.5, "pcr_yoy_bps": 80, "fresh_slippage_pct": 1.48, "slippage_yoy_bps": -8,
            "unsecured_share_pct": 13.8, "casa_pct": 40.6, "retail_td_share_pct": 85.0, "ldr_pct": 84.8,
            "eblr_share_pct": 52.0, "mclr_share_pct": 16.0, "fixed_rate_share_pct": 32.0,
            "cet1_pct": 15.9, "roa_pct": 2.36, "roe_pct": 17.9, "nim_pct": 4.27, "dilutive_qips_3y": 0,
        },
        claims=[
            {"quarter_made": "Q1 FY25", "metric_type": "EBITDA_MARGIN", "target_display": "NIM ~4.2–4.3%", "actual_display": "4.27% delivered", "target_period": "FY25", "status": "MET", "speaker": "Executive Director", "pdf_page": 6, "document_name": "ICICIBANK_Q1FY25_Concall_Ref.pdf", "verbatim_quote": "Barring sharp policy rate shifts, net interest margin is expected to remain range-bound near 4.2% to 4.3%."},
        ],
    ),
    TickerMeta(
        ticker="KOTAKBANK",
        name="Kotak Mahindra Bank Ltd.",
        sector_lens="BFSI",
        promoter_pct=25.9,
        ou_theta=0.22,
        bfsi_ref={
            "gnpa_pct": 1.49, "restructured_pct": 0.14, "sr_pct": 0.06, "writeoffs_12m_pct": 0.44,
            "pcr_pct": 73.2, "pcr_yoy_bps": -20, "fresh_slippage_pct": 1.56, "slippage_yoy_bps": 12,
            "unsecured_share_pct": 11.6, "casa_pct": 43.6, "retail_td_share_pct": 81.0, "ldr_pct": 85.4,
            "eblr_share_pct": 60.0, "mclr_share_pct": 12.0, "fixed_rate_share_pct": 28.0,
            "cet1_pct": 21.6, "roa_pct": 2.25, "roe_pct": 14.2, "nim_pct": 4.91, "dilutive_qips_3y": 0,
        },
    ),
    TickerMeta(
        ticker="BAJFINANCE",
        name="Bajaj Finance Ltd.",
        sector_lens="BFSI",
        promoter_pct=54.7,
        ou_theta=0.22,
        bfsi_ref={
            "gnpa_pct": 1.06, "restructured_pct": 0.18, "sr_pct": 0.04, "writeoffs_12m_pct": 1.12,
            "pcr_pct": 59.0, "pcr_yoy_bps": -120, "fresh_slippage_pct": 2.02, "slippage_yoy_bps": 28,
            "unsecured_share_pct": 33.4, "casa_pct": 0.0, "retail_td_share_pct": 68.0, "ldr_pct": 84.0,
            "eblr_share_pct": 20.0, "mclr_share_pct": 15.0, "fixed_rate_share_pct": 65.0,
            "cet1_pct": 20.8, "roa_pct": 4.10, "roe_pct": 19.6, "nim_pct": 9.65, "dilutive_qips_3y": 1,
        },
    ),
    TickerMeta(
        ticker="CHOLAFIN",
        name="Cholamandalam Investment & Finance",
        sector_lens="BFSI",
        promoter_pct=49.9,
        ou_theta=0.25,
        bfsi_ref={
            "gnpa_pct": 2.83, "restructured_pct": 0.32, "sr_pct": 0.08, "writeoffs_12m_pct": 0.68,
            "pcr_pct": 45.2, "pcr_yoy_bps": -40, "fresh_slippage_pct": 1.85, "slippage_yoy_bps": 14,
            "unsecured_share_pct": 9.8, "casa_pct": 0.0, "retail_td_share_pct": 52.0, "ldr_pct": 84.5,
            "eblr_share_pct": 18.0, "mclr_share_pct": 22.0, "fixed_rate_share_pct": 60.0,
            "cet1_pct": 15.1, "roa_pct": 2.45, "roe_pct": 19.4, "nim_pct": 7.50, "dilutive_qips_3y": 1,
        },
    ),
    TickerMeta(
        ticker="FEDERALBNK",
        name="The Federal Bank Ltd.",
        sector_lens="BFSI",
        promoter_pct=0.0,
        ou_theta=0.24,
        bfsi_ref={
            "gnpa_pct": 2.09, "restructured_pct": 0.68, "sr_pct": 0.14, "writeoffs_12m_pct": 0.28,
            "pcr_pct": 71.8, "pcr_yoy_bps": 45, "fresh_slippage_pct": 0.88, "slippage_yoy_bps": -6,
            "unsecured_share_pct": 7.9, "casa_pct": 30.1, "retail_td_share_pct": 84.0, "ldr_pct": 85.2,
            "eblr_share_pct": 49.0, "mclr_share_pct": 15.0, "fixed_rate_share_pct": 36.0,
            "cet1_pct": 14.2, "roa_pct": 1.24, "roe_pct": 13.4, "nim_pct": 3.12, "dilutive_qips_3y": 1,
        },
    ),

    # ------------------------------------------------------------------
    # 2. CAPGOODS_EMS (7)
    # ------------------------------------------------------------------
    TickerMeta("POLYCAB", "Polycab India Ltd.", "CAPGOODS_EMS", 63.1, 0.0, 0.0, 0.28, 3.8, 0.04, 0.016, 0.13, 0.008, 81.0,
               claims=[{"quarter_made": "Q1 FY25", "metric_type": "EBITDA_MARGIN", "target_display": "12–14% OPM band", "actual_display": "13.3% delivered", "target_period": "FY25", "status": "MET", "speaker": "Chief Financial Officer", "pdf_page": 7, "document_name": "POLYCAB_Q1FY25_Concall_Ref.pdf", "verbatim_quote": "We maintain our medium-term margin guidance of 12% to 14% EBITDA across cables and wires."}]),
    TickerMeta("KEI", "KEI Industries Ltd.", "CAPGOODS_EMS", 35.1, 0.0, 0.0, 0.28, 3.4, 0.06, 0.018, 0.11, 0.004, 83.0),
    TickerMeta("KAYNES", "Kaynes Technology India Ltd.", "CAPGOODS_EMS", 57.8, 0.0, 0.0, 0.28, 2.2, 0.09, 0.022, 0.09, 0.006, 76.0),
    TickerMeta("DIXON", "Dixon Technologies (India) Ltd.", "CAPGOODS_EMS", 32.4, 0.0, 0.0, 0.25, 5.2, 0.04, 0.012, 0.08, 0.002, 85.0),
    TickerMeta("SIEMENS", "Siemens Ltd.", "CAPGOODS_EMS", 75.0, 0.0, 0.0, 0.22, 2.8, 0.05, 0.011, 0.16, 0.012, 80.0),
    TickerMeta("CUMMINSIND", "Cummins India Ltd.", "CAPGOODS_EMS", 51.0, 0.0, 0.0, 0.24, 3.1, 0.04, 0.010, 0.12, 0.010, 79.0),
    TickerMeta("THERMAX", "Thermax Ltd.", "CAPGOODS_EMS", 62.0, 0.0, 0.0, 0.28, 2.6, 0.08, 0.024, 0.18, 0.008, 74.0),

    # ------------------------------------------------------------------
    # 3. CHEMICALS_MFG (7)
    # ------------------------------------------------------------------
    TickerMeta("DEEPAKNTR", "Deepak Nitrite Ltd.", "CHEMICALS_MFG", 49.1, 0.0, 0.0, 0.45, 1.9, 0.05, 0.039, 0.09, 0.014, 84.0,
               claims=[{"quarter_made": "Q4 FY24", "metric_type": "CAPEX_COMMISSION", "target_display": "Fluorination Q3 FY25", "actual_display": "Phased delay", "target_period": "Q3 FY25", "status": "GOALPOST_SHIFT", "speaker": "Chief Operating Officer", "pdf_page": 12, "document_name": "DEEPAKNTR_Q4FY24_Concall_Ref.pdf", "verbatim_quote": "Commercial batches from downstream expansion are targeted subject to customer validation milestones."}]),
    TickerMeta("PIIND", "PI Industries Ltd.", "CHEMICALS_MFG", 46.1, 0.0, 0.0, 0.30, 1.8, 0.04, 0.019, 0.07, 0.003, 77.0),
    TickerMeta("SRF", "SRF Ltd.", "CHEMICALS_MFG", 50.3, 0.0, 0.0, 0.42, 1.3, 0.05, 0.031, 0.11, 0.005, 76.0),
    TickerMeta("NAVINFLUOR", "Navin Fluorine International Ltd.", "CHEMICALS_MFG", 28.4, 0.0, 0.0, 0.42, 1.2, 0.06, 0.042, 0.10, 0.006, 73.0),
    TickerMeta("AARTIIND", "Aarti Industries Ltd.", "CHEMICALS_MFG", 42.3, 0.0, 0.0, 0.45, 1.2, 0.07, 0.048, 0.14, 0.011, 72.0),
    TickerMeta("CLEAN", "Clean Science and Technology Ltd.", "CHEMICALS_MFG", 74.9, 0.0, 0.0, 0.32, 1.8, 0.03, 0.014, 0.04, 0.001, 78.0),
    TickerMeta("ALKYLAMINE", "Alkyl Amines Chemicals Ltd.", "CHEMICALS_MFG", 71.9, 0.0, 0.0, 0.45, 1.5, 0.04, 0.025, 0.06, 0.004, 70.0),

    # ------------------------------------------------------------------
    # 4. HOSPITALS (6)
    # ------------------------------------------------------------------
    TickerMeta("APOLLOHOSP", "Apollo Hospitals Enterprise Ltd.", "HOSPITALS", 29.3, 14.0, 0.0, 0.22, 2.2, 0.05, 0.022, 0.11, 0.009, 69.0,
               claims=[{"quarter_made": "Q1 FY25", "metric_type": "EBITDA_MARGIN", "target_display": "HealthCo breakeven", "actual_display": "On track / achieved", "target_period": "FY25", "status": "MET", "speaker": "Managing Director", "pdf_page": 8, "document_name": "APOLLOHOSP_Q1FY25_Concall_Ref.pdf", "verbatim_quote": "Digital HealthCo segment remains on course to reach operating breakeven exiting the fiscal year."}]),
    TickerMeta("MAXHEALTH", "Max Healthcare Institute Ltd.", "HOSPITALS", 23.7, 0.0, 0.0, 0.22, 1.2, 0.04, 0.019, 0.08, 0.004, 75.0),
    TickerMeta("NH", "Narayana Hrudayalaya Ltd.", "HOSPITALS", 63.9, 0.0, 0.0, 0.22, 1.5, 0.05, 0.021, 0.07, 0.003, 71.0),
    TickerMeta("KIMS", "Krishna Institute of Medical Sciences", "HOSPITALS", 34.1, 0.0, 0.0, 0.22, 1.3, 0.05, 0.024, 0.06, 0.004, 72.0),
    TickerMeta("FORTIS", "Fortis Healthcare Ltd.", "HOSPITALS", 31.2, 0.0, 0.0, 0.24, 1.2, 0.07, 0.029, 0.13, 0.009, 67.0),
    TickerMeta("MEDANTA", "Global Health Ltd. (Medanta)", "HOSPITALS", 33.0, 0.0, 0.0, 0.22, 1.2, 0.04, 0.018, 0.06, 0.003, 64.0),

    # ------------------------------------------------------------------
    # 5. CONSUMER_PLATFORMS (7)
    # ------------------------------------------------------------------
    TickerMeta("BLS", "BLS International Services Ltd.", "CONSUMER_PLATFORMS", 70.4, 0.0, 0.0, 0.20, 4.6, 0.04, 0.004, 0.06, 0.002, 79.0,
               claims=[
                   {"quarter_made": "Q1 FY25", "metric_type": "EBITDA_MARGIN", "target_display": "25–27% EBITDA margin", "actual_display": "Delivered above band", "target_period": "FY25", "status": "BEAT", "speaker": "Joint Managing Director", "pdf_page": 6, "document_name": "BLS_Q1FY25_Concall_Ref.pdf", "verbatim_quote": "With self-managed visa centers scaling across key corridors, consolidated margins are guided to hold in the 25% to 27% corridor."},
                   {"quarter_made": "Q2 FY25", "metric_type": "REVENUE_GROWTH", "target_display": "≥ 18% YoY growth", "actual_display": "Exceeded target", "target_period": "FY25", "status": "MET", "speaker": "Chief Financial Officer", "pdf_page": 9, "document_name": "BLS_Q2FY25_Concall_Ref.pdf", "verbatim_quote": "Management remains comfortable delivering at least 18% consolidated revenue growth for the fiscal year."},
               ]),
    TickerMeta("TRENT", "Trent Ltd.", "CONSUMER_PLATFORMS", 37.0, 0.0, 0.0, 0.20, 3.6, 0.02, 0.010, 0.05, 0.002, 86.0),
    TickerMeta("TITAN", "Titan Company Ltd.", "CONSUMER_PLATFORMS", 52.9, 0.0, 0.0, 0.20, 4.2, 0.02, 0.009, 0.08, 0.003, 84.0),
    TickerMeta("ETERNAL", "Eternal Ltd. (formerly Zomato)", "CONSUMER_PLATFORMS", 0.0, 0.0, 0.0, 0.24, 3.0, 0.03, 0.012, 0.04, 0.001, 74.0),
    TickerMeta("NAUKRI", "Info Edge (India) Ltd.", "CONSUMER_PLATFORMS", 37.8, 0.0, 0.0, 0.20, 3.2, 0.02, 0.008, 0.04, 0.002, 80.0),
    TickerMeta("DMART", "Avenue Supermarts Ltd.", "CONSUMER_PLATFORMS", 74.6, 0.0, 0.0, 0.20, 3.4, 0.01, 0.015, 0.04, 0.001, 83.0),
    TickerMeta("INDIAMART", "IndiaMART InterMESH Ltd.", "CONSUMER_PLATFORMS", 49.2, 0.0, 0.0, 0.20, 3.8, 0.02, 0.005, 0.03, 0.001, 78.0),
]

UNIVERSE_BY_TICKER: dict[str, TickerMeta] = {m.ticker: m for m in UNIVERSE}
LIVE_TICKERS: list[str] = [m.ticker for m in UNIVERSE]
