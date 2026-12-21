/* ==========================================================================
   PRISM v1 — Specimen Schema-Preview Dataset
   SPECIMEN_SCHEMA_PREVIEW = true
   Illustrative values strictly match data/compiled/*.json schemas for UI craft
   review before Evening 1 NSE/XBRL Python engine hydration.
   ========================================================================== */

window.PRISM = window.PRISM || {};
window.PRISM.SPECIMEN_SCHEMA_PREVIEW = true;
window.PRISM.CONFIG = {
  waitlistEndpoint: "" // Leave blank in ₹0 mode to store requests in localStorage
};

window.PRISM.LENS_LABELS = {
  BFSI: "Banking & NBFC",
  CAPGOODS_EMS: "CapGoods / EMS",
  CHEMICALS_MFG: "Chemicals / Mfg",
  HOSPITALS: "Hospitals",
  CONSUMER_PLATFORMS: "Platform / Consumer"
};

window.PRISM.QUADRANT_META = {
  Q1_CONVICTION_ALPHA: { label: "Q1 Conviction Alpha", short: "Q1 ALPHA", tone: "green" },
  Q2_PATIENT_WATCHLIST: { label: "Q2 Patient Watchlist", short: "Q2 WATCH", tone: "navy" },
  Q3_OPERATOR_TRAP: { label: "Q3 Operator Trap", short: "Q3 TRAP", tone: "amber" },
  Q4_WEALTH_DESTROYER: { label: "Q4 Wealth Destroyer", short: "Q4 EXIT", tone: "red" },
  TRANSITION_NEUTRAL: { label: "Transition / Neutral", short: "NEUTRAL", tone: "navy" }
};

window.PRISM.STOCKS = [
  {
    identity: {
      ticker: "BLS",
      name: "BLS International Services Ltd.",
      exchange: "NSE",
      sector_lens: "CONSUMER_PLATFORMS",
      is_bfsi: false,
      cmp: 382.0,
      day_change_pct: 1.4,
      market_cap_cr: 15720,
      ev_cr: 14980,
      as_of_date: "Specimen",
      filing_period: "FY26 Preview Schema"
    },
    headline_vs_cash: {
      reported: [
        { label: "Reported PAT (TTM)", value: "₹520 Cr", delta: "+38.2% YoY headline" },
        { label: "Optical P/E Multiple", value: "30.2x", delta: "On reported consolidated PAT" },
        { label: "Headline Promoter %", value: "70.4%", delta: "Reported shareholding filing" },
        { label: "Reported CWIP / Assets", value: "2.1%", delta: "Total uncommissioned balance" }
      ],
      cash_truth: [
        { label: "Lease-Adj Free Cash", value: "₹468 Cr", delta: "90% of headline PAT converted" },
        { label: "Real Cash P/E", value: "33.6x", delta: "+3.4x vs. optical multiple" },
        { label: "Unpledged Promoter Skin", value: "70.4%", delta: "0.0% pledged shares" },
        { label: "Aged CWIP (>2Y) / GB", value: "0.4%", delta: "Low stagnant capex indicator" }
      ]
    },
    scoring: {
      prism_score: 86,
      trust_score: 816,
      ind_m_score: -2.41,
      base_score: 86,
      circuit_breakers: [],
      vpin_z: 2.15,
      quadrant: "Q1_CONVICTION_ALPHA",
      status_band: "FORTRESS"
    },
    forensics: {
      conso_standalone_note: "Consolidated PAT exceeds standalone via overseas visa/consular entities; audited foreign subsidiary cash tax paid matches statutory jurisdictions (no opacity flag).",
      detectors: [
        { id: "cfo_ebitda", label: "3Y Lease-Adj CFO / EBITDA", value_display: "91.4%", threshold_display: "≥ 75% Green", status: "GREEN", formula_note: "3Y sum deducts Ind-AS 116 lease cash outflows", blowup_analog: "Cox & Kings" },
        { id: "sloan", label: "Sloan Operating Accrual", value_display: "+1.2%", threshold_display: "< +4% Green", status: "GREEN", formula_note: "(PAT - CFO_adj) / Avg Assets", blowup_analog: "Brightcom" },
        { id: "dsri", label: "Receivable Elasticity (DSRI)", value_display: "0.97x", threshold_display: "≤ 1.08x Green", status: "GREEN", formula_note: "AR/Sales ratio YoY + 3.8% aged >6M", blowup_analog: "Manpasand" },
        { id: "cwip", label: "CWIP Aged >2Y / Gross Block", value_display: "0.4%", threshold_display: "< 5% Green", status: "GREEN", formula_note: "Schedule III aging schedule check", blowup_analog: "Gensol" },
        { id: "ghost_cash", label: "Cash Yield vs. Cost of Debt", value_display: "6.4% / Net Cash", threshold_display: "≥ 4.5% or Low Debt", status: "GREEN", formula_note: "Treasury yield on cash balances", blowup_analog: "Satyam FY08" },
        { id: "ctpr", label: "3Y Cash Tax / P&L Tax (CTPR)", value_display: "94.2%", threshold_display: "≥ 85% Green", status: "GREEN", formula_note: "Cash flow tax vs P&L current tax", blowup_analog: "Brightcom" },
        { id: "gov", label: "Pledge / CL / RPT Matrix", value_display: "0% / 6% / 0.2%", threshold_display: "0% / <15% / 0%", status: "GREEN", formula_note: "Unpledged skin, CL/NW, RPT/NW", blowup_analog: "DHFL / ZEEL" }
      ]
    },
    sankey_flow: {
      basis_label: "₹100 Consolidated Revenue Basis",
      revenue: 100,
      opex: 72,
      ebitda: 28,
      tax_int_other: 8,
      pat: 20,
      real_cfo: 18.2,
      trapped_wc: 1.8,
      capex: 3.6,
      debt_div: 14.6,
      caption: "Of ₹20.0 reported profit per ₹100 revenue, ₹18.2 converts to lease-adjusted cash flow; ₹1.8 sits in working capital."
    },
    cycle_quadrant: {
      x_label: "OPM % (10Y Percentile)",
      y_label: "EV/EBITDA (10Y Percentile)",
      x_pctile: 78,
      y_pctile: 61,
      current_x: "28.0%",
      median_x: "17.4%",
      current_y: "21.8x",
      median_y: "19.5x",
      trail_3y: [
        { label: "FY24", x: 58, y: 49 },
        { label: "FY25", x: 71, y: 56 },
        { label: "FY26E", x: 78, y: 61 }
      ],
      verdict: "Upper-right drift driven by structural visa-tech mix shift rather than commodity peak pricing."
    },
    sector_lens_data: {
      lens_title: "Platform & SOTP Cash-Conversion Lens",
      kpis: [
        { label: "Visa & Consular Margin", value: "38.4%", benchmark: "Peer 22–28%", note: "High-margin asset-light anchor segment", status: "GREEN" },
        { label: "Digital Services Cash Conv.", value: "84.0%", benchmark: "Target ≥ 75%", note: "BC / e-governance fee model", status: "GREEN" },
        { label: "SOTP Net Cash Buffer", value: "₹740 Cr", benchmark: "Net Cash", note: "Acquisitions funded internally", status: "GREEN" },
        { label: "Working Capital Days", value: "14 days", benchmark: "Lens Med 28d", note: "Upfront citizen fee collection", status: "GREEN" },
        { label: "FCF Yield on EV", value: "3.1%", benchmark: "Med 2.2%", note: "Post-maintenance capex basis", status: "GREEN" }
      ],
      capex_runway: {
        gross_block_cr: 320,
        cwip_cr: 18,
        utilization_pct: 79,
        asset_turnover: 5.8,
        current_rev_cr: 1856,
        potential_rev_cr: 1960,
        commissioning_note: "Asset-light platform scaling via contract wins rather than heavy fixed-block CWIP."
      }
    },
    valuation: {
      model_type: "FCFF_OU_MC",
      ke_ind_pct: 12.6,
      ke_components: { rf: 6.8, erp: 5.5, illiq: 0.3, forensic: 0.0, pledge: 0.0 },
      wacc_pct: 12.4,
      g_implied_pct: 14.2,
      g_hist_5y_pct: 23.8,
      g_term_pct: 5.5,
      ou_theta: 0.20,
      mc_paths: 10000,
      cmp: 382,
      mc_p10: 308,
      mc_p50: 446,
      mc_p90: 618,
      prob_undervalued_pct: 71.4
    },
    vpin_flow: {
      vpin_z: 2.15,
      vpt_inr: 64800,
      z_vpt_60d: 2.34,
      deliv_per_20d: 64.2,
      z_deliv_per: 1.72,
      informed_buy_20d: 0.44,
      ffav_20d_pct: 5.6,
      intraday_range_compression: "0.78× (Compressed)",
      signal_note: "Large average ticket size with elevated delivery absorption and compressed intraday range suggests systematic institutional accumulation."
    },
    concall_say_do: {
      say_do_score: 88,
      core_pbt_yoy_pct: 31.4,
      headline_pat_yoy_pct: 38.2,
      optical_beat_flag: false,
      caro_flags: ["No material CARO 2020 (ii)(b), (vii), or (xviii) exceptions noted."],
      claims: [
        {
          id: "bls-c1",
          quarter_made: "Q1 FY25",
          metric_type: "EBITDA_MARGIN",
          target_display: "25% – 27% margin",
          actual_display: "28.0% delivered",
          target_period: "FY25",
          status: "BEAT",
          score_impact: "+1.00",
          speaker: "Joint Managing Director",
          pdf_page: 6,
          document_name: "BLS_Q1FY25_Earnings_Call_Specimen.pdf",
          verbatim_quote: "With self-managed centers replacing partner centers across key Schengen and LatAm corridors, we expect consolidated EBITDA margins to hold within the 25% to 27% band for the full fiscal year."
        },
        {
          id: "bls-c2",
          quarter_made: "Q2 FY25",
          metric_type: "REVENUE_GROWTH",
          target_display: "≥ 18% YoY growth",
          actual_display: "21.4% delivered",
          target_period: "FY25",
          status: "MET",
          score_impact: "+1.00",
          speaker: "Chief Financial Officer",
          pdf_page: 9,
          document_name: "BLS_Q2FY25_Earnings_Call_Specimen.pdf",
          verbatim_quote: "On a like-for-like basis including recently integrated digital operations, management remains comfortable guiding for at least 18% consolidated revenue growth in FY25."
        },
        {
          id: "bls-c3",
          quarter_made: "Q3 FY25",
          metric_type: "WORKING_CAPITAL_DAYS",
          target_display: "≤ 15 receivable days",
          actual_display: "18 days (partial)",
          target_period: "Q4 FY25",
          status: "PARTIAL",
          score_impact: "+0.50",
          speaker: "Chief Financial Officer",
          pdf_page: 14,
          document_name: "BLS_Q3FY25_Earnings_Call_Specimen.pdf",
          verbatim_quote: "We target bringing net working capital back within 15 days once state e-governance billing cycles normalize in Q4."
        }
      ]
    }
  },
  {
    identity: {
      ticker: "TMB",
      name: "Tamilnad Mercantile Bank Ltd.",
      exchange: "NSE",
      sector_lens: "BFSI",
      is_bfsi: true,
      cmp: 476.0,
      day_change_pct: 0.6,
      market_cap_cr: 7538,
      ev_cr: null,
      as_of_date: "Specimen",
      filing_period: "FY26 Preview Schema"
    },
    headline_vs_cash: {
      reported: [
        { label: "Headline RoA (TTM)", value: "1.82%", delta: "Top-quartile regional bank" },
        { label: "Reported P/B Multiple", value: "0.94x", delta: "Below 1.0x book value" },
        { label: "Headline GNPA %", value: "1.36%", delta: "Reported gross NPA ratio" },
        { label: "Headline CASA %", value: "28.4%", delta: "Granular Tamil Nadu franchise" }
      ],
      cash_truth: [
        { label: "Asset Quality Iceberg", value: "2.48%", delta: "GNPA + Restructured + SR + W/O" },
        { label: "Justified P/B (RI)", value: "1.42x", delta: "+51% spread vs. CMP P/B" },
        { label: "PCR Excl. Tech W/O", value: "74.6%", delta: "Adequate provision buffer" },
        { label: "Unsecured Loan Mix", value: "4.1%", delta: "95.9% collateral / gold backed" }
      ]
    },
    scoring: {
      prism_score: 84,
      trust_score: 804,
      ind_m_score: null,
      base_score: 84,
      circuit_breakers: [],
      vpin_z: 0.72,
      quadrant: "Q2_PATIENT_WATCHLIST",
      status_band: "FORTRESS"
    },
    forensics: {
      conso_standalone_note: "Law 2 Routing Active: TMB is a Scheduled Commercial Bank. EBITDA, Working Capital, Debt/Equity, and Beneish M-Score are disabled; evaluated strictly under the 6-Factor BFSI Balance-Sheet Audit.",
      detectors: [
        { id: "pcr_delta", label: "PCR vs. Slippage Delta", value_display: "74.6% / +12 bps", threshold_display: "≥ 70% stable", status: "GREEN", formula_note: "Provision cover vs fresh slippage trend", blowup_analog: "Yes Bank FY18" },
        { id: "iceberg", label: "Asset Quality Iceberg", value_display: "2.48%", threshold_display: "< 3.5% Green", status: "GREEN", formula_note: "(GNPA + Restruct + SR + 12M W/O) / Adv", blowup_analog: "DHFL FY18" },
        { id: "secured", label: "Unsecured Retail / MFI Mix", value_display: "4.1%", threshold_display: "< 15% Green", status: "GREEN", formula_note: "Gold, MSME & Agri collateral anchor", blowup_analog: "MFI Stress Cycles" },
        { id: "liability", label: "LDR & Retail Deposit Share", value_display: "82.1% / 86% TD", threshold_display: "LDR < 85% Green", status: "AMBER", formula_note: "Low bulk reliance; CASA needs lifting", blowup_analog: "DHFL Wholesale" },
        { id: "alm", label: "ALM / Repo-Cut NIM Impact", value_display: "-6.8 bps / -25bps", threshold_display: "Manageable spread", status: "GREEN", formula_note: "MCLR & Gold fixed-yield offset", blowup_analog: "Rate Cycle Trap" },
        { id: "cet1", label: "CET-1 & Self-Funding RoA", value_display: "24.8% / 1.82%", threshold_display: "≥ 13% / ≥ 1.4%", status: "GREEN", formula_note: "Zero dilutive QIP needed for 14% growth", blowup_analog: "PSU Dilution" }
      ]
    },
    sankey_flow: {
      basis_label: "₹100 Gross Interest & Fee Income (BFSI)",
      revenue: 100,
      opex: 58,
      ebitda: 42,
      tax_int_other: 14,
      pat: 28,
      real_cfo: 25.5,
      trapped_wc: 2.5,
      capex: 1.5,
      debt_div: 24.0,
      caption: "BFSI lens displays Interest/Fee Income → Deposit & Opex Outflow → Provisions/Tax (₹14) → Net Profit (₹28) vs. Slippage Drag (₹2.5)."
    },
    cycle_quadrant: {
      x_label: "RoA % (10Y Percentile)",
      y_label: "P/B Multiple (10Y Percentile)",
      x_pctile: 81,
      y_pctile: 18,
      current_x: "1.82%",
      median_x: "1.34%",
      current_y: "0.94x",
      median_y: "1.48x",
      trail_3y: [
        { label: "FY24", x: 74, y: 27 },
        { label: "FY25", x: 79, y: 21 },
        { label: "FY26E", x: 81, y: 18 }
      ],
      verdict: "Rare bottom-right decoupling only if market expects credit-cost spike; with 96% secured book, watches for institutional flow trigger."
    },
    sector_lens_data: {
      lens_title: "BFSI Unit-Economics & RoA Tree Lens",
      kpis: [
        { label: "Net Interest Margin (NIM)", value: "4.08%", benchmark: "Peer Med 3.80%", note: "High gold-loan & MSME yield mix", status: "GREEN" },
        { label: "Gold + Secured MSME Share", value: "74.2%", benchmark: "Low-LTV Core", note: "~53–58% portfolio LTV cushion", status: "GREEN" },
        { label: "CASA Ratio", value: "28.4%", benchmark: "Med 39.0%", note: "Key structural watch item", status: "AMBER" },
        { label: "EBLR / MCLR / Fixed Split", value: "31% / 44% / 25%", benchmark: "Balanced ALM", note: "Cushions -25bps RBI cut to -6.8bps", status: "GREEN" },
        { label: "CET-1 Capital Cushion", value: "24.8%", benchmark: "Reg Floor 8%", note: "Fortress capital avoids dilution", status: "GREEN" }
      ],
      capex_runway: null
    },
    valuation: {
      model_type: "RESIDUAL_INCOME_PB",
      ke_ind_pct: 13.1,
      ke_components: { rf: 6.8, erp: 5.5, illiq: 0.8, forensic: 0.0, pledge: 0.0 },
      wacc_pct: 13.1,
      g_implied_pct: 7.4,
      g_hist_5y_pct: 13.2,
      g_term_pct: 5.5,
      ou_theta: 0.25,
      mc_paths: 10000,
      cmp: 476,
      mc_p10: 448,
      mc_p50: 642,
      mc_p90: 840,
      prob_undervalued_pct: 82.6
    },
    vpin_flow: {
      vpin_z: 0.72,
      vpt_inr: 31400,
      z_vpt_60d: 0.88,
      deliv_per_20d: 58.6,
      z_deliv_per: 0.91,
      informed_buy_20d: 0.16,
      ffav_20d_pct: 1.9,
      intraday_range_compression: "0.94× (Neutral)",
      signal_note: "Clean balance sheet sitting in Patient Watchlist: awaits institutional ticket-size breakout above +1.5σ VPIN-FLOW."
    },
    concall_say_do: {
      say_do_score: 79,
      core_pbt_yoy_pct: 11.2,
      headline_pat_yoy_pct: 10.6,
      optical_beat_flag: false,
      caro_flags: ["Banking Regulation Act & LFAR audit scope applies (CARO exempt)."],
      claims: [
        {
          id: "tmb-c1",
          quarter_made: "Q1 FY25",
          metric_type: "EBITDA_MARGIN",
          target_display: "NIM ~4.00% band",
          actual_display: "4.08% delivered",
          target_period: "FY25",
          status: "MET",
          score_impact: "+1.00",
          speaker: "Managing Director & CEO",
          pdf_page: 5,
          document_name: "TMB_Q1FY25_Earnings_Call_Specimen.pdf",
          verbatim_quote: "We remain focused on defending net interest margins around the 4.00% level by prioritizing high-yield secured RAM advances over low-spread corporate lending."
        },
        {
          id: "tmb-c2",
          quarter_made: "Q2 FY25",
          metric_type: "REVENUE_GROWTH",
          target_display: "12–14% Advance growth",
          actual_display: "9.8% delivered",
          target_period: "FY25",
          status: "PARTIAL",
          score_impact: "+0.50",
          speaker: "Executive Director",
          pdf_page: 11,
          document_name: "TMB_Q2FY25_Earnings_Call_Specimen.pdf",
          verbatim_quote: "Credit growth is expected to pick up toward the 12% to 14% corridor during the second half as branch-level SME processing completes."
        }
      ]
    }
  },
  {
    identity: {
      ticker: "POLYCAB",
      name: "Polycab India Ltd.",
      exchange: "NSE",
      sector_lens: "CAPGOODS_EMS",
      is_bfsi: false,
      cmp: 6180.0,
      day_change_pct: 2.1,
      market_cap_cr: 92950,
      ev_cr: 90720,
      as_of_date: "Specimen",
      filing_period: "FY26 Preview Schema"
    },
    headline_vs_cash: {
      reported: [
        { label: "Reported PAT (TTM)", value: "₹2,040 Cr", delta: "+17.6% YoY headline" },
        { label: "Optical P/E Multiple", value: "45.6x", delta: "Premium capgoods multiple" },
        { label: "Headline Promoter %", value: "63.1%", delta: "Reported shareholding filing" },
        { label: "Reported CWIP / Assets", value: "9.4%", delta: "Active factory expansion" }
      ],
      cash_truth: [
        { label: "Lease-Adj Free Cash", value: "₹1,510 Cr", delta: "Growth capex deducted" },
        { label: "Real Cash P/E", value: "61.5x", delta: "Includes expansion capex drag" },
        { label: "Unpledged Promoter Skin", value: "63.1%", delta: "0.0% pledged shares" },
        { label: "Aged CWIP (>2Y) / GB", value: "1.6%", delta: "Healthy commissioning velocity" }
      ]
    },
    scoring: {
      prism_score: 79,
      trust_score: 774,
      ind_m_score: -2.08,
      base_score: 79,
      circuit_breakers: [],
      vpin_z: 1.68,
      quadrant: "Q1_CONVICTION_ALPHA",
      status_band: "CLEAN"
    },
    forensics: {
      conso_standalone_note: "Consolidated PAT tracks standalone closely (>97% domestic core operations). IND-M-Score keeps CWIP <2Y inside productive PP&E — avoiding the naive US Beneish false positive.",
      detectors: [
        { id: "cfo_ebitda", label: "3Y Lease-Adj CFO / EBITDA", value_display: "82.6%", threshold_display: "≥ 75% Green", status: "GREEN", formula_note: "Normalized across copper inventory cycles", blowup_analog: "Cox & Kings" },
        { id: "sloan", label: "Sloan Operating Accrual", value_display: "+2.4%", threshold_display: "< +4% Green", status: "GREEN", formula_note: "Working capital disciplined", blowup_analog: "Brightcom" },
        { id: "dsri", label: "Receivable Elasticity (DSRI)", value_display: "1.03x", threshold_display: "≤ 1.08x Green", status: "GREEN", formula_note: "Channel-finance dealer discipline", blowup_analog: "Manpasand" },
        { id: "cwip", label: "CWIP Aged >2Y / Gross Block", value_display: "1.6%", threshold_display: "< 5% Green", status: "GREEN", formula_note: "Active <18M plant CWIP excluded from penalty", blowup_analog: "Gensol" },
        { id: "ghost_cash", label: "Cash Yield vs. Cost of Debt", value_display: "6.8% / Net Cash", threshold_display: "≥ 4.5% or Low Debt", status: "GREEN", formula_note: "Liquid mutual fund treasury", blowup_analog: "Satyam FY08" },
        { id: "ctpr", label: "3Y Cash Tax / P&L Tax (CTPR)", value_display: "96.4%", threshold_display: "≥ 85% Green", status: "GREEN", formula_note: "Full statutory cash tax paid", blowup_analog: "Brightcom" },
        { id: "gov", label: "Pledge / CL / RPT Matrix", value_display: "0% / 14% / 0.8%", threshold_display: "0% / <15% / 0%", status: "AMBER", formula_note: "Monitor historical tax-matter contingencies", blowup_analog: "DHFL / ZEEL" }
      ]
    },
    sankey_flow: {
      basis_label: "₹100 Consolidated Revenue Basis",
      revenue: 100,
      opex: 86.2,
      ebitda: 13.8,
      tax_int_other: 4.5,
      pat: 9.3,
      real_cfo: 8.1,
      trapped_wc: 1.2,
      capex: 3.4,
      debt_div: 4.7,
      caption: "Healthy wires/cables working-capital velocity turns ₹8.1 of ₹9.3 profit into operating cash before ₹3.4 growth capex."
    },
    cycle_quadrant: {
      x_label: "OPM % (10Y Percentile)",
      y_label: "EV/EBITDA (10Y Percentile)",
      x_pctile: 84,
      y_pctile: 79,
      current_x: "13.8%",
      median_x: "11.6%",
      current_y: "30.1x",
      median_y: "19.8x",
      trail_3y: [
        { label: "FY24", x: 76, y: 69 },
        { label: "FY25", x: 81, y: 74 },
        { label: "FY26E", x: 84, y: 79 }
      ],
      verdict: "Near upper-right valuation band; compounding requires sustained export & EHV cable execution."
    },
    sector_lens_data: {
      lens_title: "Capital Goods & Capex Runway Lens",
      kpis: [
        { label: "Gross Block Turnover", value: "4.2x", benchmark: "Lens Med 2.4x", note: "Strong factory sweat ratio", status: "GREEN" },
        { label: "Capacity Utilization", value: "81%", benchmark: ">80% Op Leverage", note: "Triggers expansion runway", status: "GREEN" },
        { label: "Order Book / TTM Sales", value: "0.9x", benchmark: "Export + EPC", note: "High short-cycle wires turnover", status: "GREEN" },
        { label: "Receivable Days (DSO)", value: "42 days", benchmark: "Lens Med 68d", note: "Tight distributor terms", status: "GREEN" },
        { label: "Copper Pass-Through Lag", value: "~15 days", benchmark: "Low spread risk", note: "Price list indexed to LME", status: "GREEN" }
      ],
      capex_runway: {
        gross_block_cr: 4850,
        cwip_cr: 1120,
        utilization_pct: 81,
        asset_turnover: 4.2,
        current_rev_cr: 20370,
        potential_rev_cr: 25074,
        commissioning_note: "₹1,120 Cr active CWIP (<18M aging) adds ~₹4,700 Cr peak revenue capacity at 4.2x turns."
      }
    },
    valuation: {
      model_type: "FCFF_OU_MC",
      ke_ind_pct: 12.3,
      ke_components: { rf: 6.8, erp: 5.5, illiq: 0.0, forensic: 0.0, pledge: 0.0 },
      wacc_pct: 12.3,
      g_implied_pct: 17.6,
      g_hist_5y_pct: 18.4,
      g_term_pct: 5.5,
      ou_theta: 0.28,
      mc_paths: 10000,
      cmp: 6180,
      mc_p10: 4120,
      mc_p50: 5790,
      mc_p90: 7840,
      prob_undervalued_pct: 41.8
    },
    vpin_flow: {
      vpin_z: 1.68,
      vpt_inr: 112400,
      z_vpt_60d: 1.85,
      deliv_per_20d: 61.8,
      z_deliv_per: 1.49,
      informed_buy_20d: 0.31,
      ffav_20d_pct: 4.1,
      intraday_range_compression: "0.84× (Mild)",
      signal_note: "Large institutional lot sizes remain active despite premium valuation multiple."
    },
    concall_say_do: {
      say_do_score: 83,
      core_pbt_yoy_pct: 18.1,
      headline_pat_yoy_pct: 17.6,
      optical_beat_flag: false,
      caro_flags: ["Clean audit opinion; track ongoing tax-proceeding disclosures in Notes."],
      claims: [
        {
          id: "poly-c1",
          quarter_made: "Q1 FY25",
          metric_type: "EBITDA_MARGIN",
          target_display: "12.0% – 14.0% OPM",
          actual_display: "13.8% delivered",
          target_period: "FY25",
          status: "MET",
          score_impact: "+1.00",
          speaker: "Chief Financial Officer",
          pdf_page: 7,
          document_name: "POLYCAB_Q1FY25_Earnings_Call_Specimen.pdf",
          verbatim_quote: "We maintain our medium-term margin guidance of 12% to 14% EBITDA as domestic cables demand stays resilient and export mix recovers."
        }
      ]
    }
  },
  {
    identity: {
      ticker: "DEEPAKNTR",
      name: "Deepak Nitrite Ltd.",
      exchange: "NSE",
      sector_lens: "CHEMICALS_MFG",
      is_bfsi: false,
      cmp: 2140.0,
      day_change_pct: -0.9,
      market_cap_cr: 29190,
      ev_cr: 29410,
      as_of_date: "Specimen",
      filing_period: "FY26 Preview Schema"
    },
    headline_vs_cash: {
      reported: [
        { label: "Reported PAT (TTM)", value: "₹785 Cr", delta: "-8.4% YoY cyclical" },
        { label: "Optical P/E Multiple", value: "37.2x", delta: "Elevated on trough earnings" },
        { label: "Headline Promoter %", value: "49.1%", delta: "Reported shareholding filing" },
        { label: "Reported CWIP / Assets", value: "16.8%", delta: "Major downstream capex" }
      ],
      cash_truth: [
        { label: "Lease-Adj Free Cash", value: "₹340 Cr", delta: "Capex cycle absorbs cash" },
        { label: "Real Cash P/E", value: "85.9x", delta: "Depressed during build-out" },
        { label: "Unpledged Promoter Skin", value: "49.1%", delta: "0.0% pledged shares" },
        { label: "Aged CWIP (>2Y) / GB", value: "3.9%", delta: "Commissioning watch active" }
      ]
    },
    scoring: {
      prism_score: 68,
      trust_score: 708,
      ind_m_score: -1.91,
      base_score: 68,
      circuit_breakers: [],
      vpin_z: -0.34,
      quadrant: "TRANSITION_NEUTRAL",
      status_band: "MONITOR"
    },
    forensics: {
      conso_standalone_note: "Domestic phenolic subsidiary drives majority of consolidated profit with full Indian corporate tax payments verified.",
      detectors: [
        { id: "cfo_ebitda", label: "3Y Lease-Adj CFO / EBITDA", value_display: "76.1%", threshold_display: "≥ 75% Green", status: "GREEN", formula_note: "Strong cycle-average conversion", blowup_analog: "Cox & Kings" },
        { id: "sloan", label: "Sloan Operating Accrual", value_display: "+4.6%", threshold_display: "< +4% Green", status: "AMBER", formula_note: "Elevated inventory during ramp", blowup_analog: "Brightcom" },
        { id: "dsri", label: "Receivable Elasticity (DSRI)", value_display: "1.11x", threshold_display: "≤ 1.08x Green", status: "AMBER", formula_note: "Mild stretch amid pricing pressure", blowup_analog: "Manpasand" },
        { id: "cwip", label: "CWIP Aged >2Y / Gross Block", value_display: "3.9%", threshold_display: "< 5% Green", status: "GREEN", formula_note: "Active downstream capex <2Y", blowup_analog: "Gensol" },
        { id: "ghost_cash", label: "Cash Yield vs. Cost of Debt", value_display: "5.9% / D/E 0.1x", threshold_display: "≥ 4.5% or Low Debt", status: "GREEN", formula_note: "Minimal leverage balance sheet", blowup_analog: "Satyam FY08" },
        { id: "ctpr", label: "3Y Cash Tax / P&L Tax (CTPR)", value_display: "92.8%", threshold_display: "≥ 85% Green", status: "GREEN", formula_note: "Consistent statutory cash tax", blowup_analog: "Brightcom" },
        { id: "gov", label: "Pledge / CL / RPT Matrix", value_display: "0% / 9% / 1.4%", threshold_display: "0% / <15% / 0%", status: "GREEN", formula_note: "Clean promoter alignment", blowup_analog: "DHFL / ZEEL" }
      ]
    },
    sankey_flow: {
      basis_label: "₹100 Consolidated Revenue Basis",
      revenue: 100,
      opex: 84.5,
      ebitda: 15.5,
      tax_int_other: 5.5,
      pat: 10.0,
      real_cfo: 7.4,
      trapped_wc: 2.6,
      capex: 5.8,
      debt_div: 1.6,
      caption: "Cyclical margin trough + heavy reinvestment leaves ₹1.6 residual free cash per ₹100 sales until new capacity ramps."
    },
    cycle_quadrant: {
      x_label: "OPM % (10Y Percentile)",
      y_label: "EV/EBITDA (10Y Percentile)",
      x_pctile: 29,
      y_pctile: 68,
      current_x: "15.5%",
      median_x: "18.8%",
      current_y: "24.1x",
      median_y: "18.5x",
      trail_3y: [
        { label: "FY24", x: 54, y: 58 },
        { label: "FY25", x: 37, y: 63 },
        { label: "FY26E", x: 29, y: 68 }
      ],
      verdict: "Upper-left optical-illusion band: trough cyclical margins make optical multiples look rich while capex awaits ramp."
    },
    sector_lens_data: {
      lens_title: "Specialty Chemicals & Spread Lens",
      kpis: [
        { label: "Gross Margin vs. 10Y", value: "31.2% (-340 bps)", benchmark: "10Y Med 34.6%", note: "China supply pressure on spreads", status: "AMBER" },
        { label: "OU Reversion Speed (θ)", value: "0.45 / yr", benchmark: "Cyclical Regime", note: "Fast mean-reversion toward sector median", status: "NAVY" },
        { label: "Fixed Asset Turnover", value: "1.9x", benchmark: "Lens Med 1.5x", note: "Phenolics plant efficiency", status: "GREEN" },
        { label: "CWIP Aged >2Y", value: "3.9%", benchmark: "< 5% Green", note: "Track polycarbonate schedule", status: "GREEN" },
        { label: "Export Revenue Share", value: "21%", benchmark: "Domestic Anchor", note: "Lower tariff exposure than agrochem", status: "GREEN" }
      ],
      capex_runway: {
        gross_block_cr: 4120,
        cwip_cr: 1480,
        utilization_pct: 84,
        asset_turnover: 1.9,
        current_rev_cr: 7828,
        potential_rev_cr: 10640,
        commissioning_note: "Downstream chemical CWIP unlocks ~₹2,800 Cr potential sales if spreads revert to 10Y norms."
      }
    },
    valuation: {
      model_type: "FCFF_OU_MC",
      ke_ind_pct: 12.6,
      ke_components: { rf: 6.8, erp: 5.5, illiq: 0.0, forensic: 0.3, pledge: 0.0 },
      wacc_pct: 12.5,
      g_implied_pct: 15.1,
      g_hist_5y_pct: 14.2,
      g_term_pct: 5.5,
      ou_theta: 0.45,
      mc_paths: 10000,
      cmp: 2140,
      mc_p10: 1420,
      mc_p50: 1995,
      mc_p90: 2780,
      prob_undervalued_pct: 39.2
    },
    vpin_flow: {
      vpin_z: -0.34,
      vpt_inr: 41200,
      z_vpt_60d: -0.28,
      deliv_per_20d: 48.2,
      z_deliv_per: -0.44,
      informed_buy_20d: -0.09,
      ffav_20d_pct: 2.1,
      intraday_range_compression: "1.08× (Normal)",
      signal_note: "Neutral-to-soft institutional flow awaiting chemical spread inflection."
    },
    concall_say_do: {
      say_do_score: 64,
      core_pbt_yoy_pct: -10.8,
      headline_pat_yoy_pct: -8.4,
      optical_beat_flag: false,
      caro_flags: ["Clean opinion; capex capitalization timing tracked quarter-on-quarter."],
      claims: [
        {
          id: "dn-c1",
          quarter_made: "Q4 FY24",
          metric_type: "CAPEX_COMMISSION",
          target_display: "Fluorination Q3 FY25",
          actual_display: "Slipped to Q1 FY26",
          target_period: "Q3 FY25",
          status: "GOALPOST_SHIFT",
          score_impact: "-0.25",
          speaker: "Chief Operating Officer",
          pdf_page: 12,
          document_name: "DEEPAKNTR_Q4FY24_Earnings_Call_Specimen.pdf",
          verbatim_quote: "Initial commercial batches from the fluorination complex are scheduled to commence during Q3 FY25 subject to final customer validation."
        }
      ]
    }
  },
  {
    identity: {
      ticker: "APOLLOHOSP",
      name: "Apollo Hospitals Enterprise Ltd.",
      exchange: "NSE",
      sector_lens: "HOSPITALS",
      is_bfsi: false,
      cmp: 6840.0,
      day_change_pct: 0.9,
      market_cap_cr: 98350,
      ev_cr: 101120,
      as_of_date: "Specimen",
      filing_period: "FY26 Preview Schema"
    },
    headline_vs_cash: {
      reported: [
        { label: "Reported PAT (TTM)", value: "₹1,390 Cr", delta: "+24.6% YoY headline" },
        { label: "Optical P/E Multiple", value: "70.8x", delta: "Includes digital drag" },
        { label: "Headline Promoter %", value: "29.3%", delta: "Reported shareholding filing" },
        { label: "Reported EBITDA Margin", value: "14.1%", delta: "Pre-lease-deduction headline" }
      ],
      cash_truth: [
        { label: "Ind-AS 116 Adj CFO", value: "₹2,040 Cr", delta: "Lease outflows deducted" },
        { label: "Real Cash EV/CFO", value: "49.6x", delta: "Post-lease reality check" },
        { label: "Unpledged Promoter Skin", value: "25.2%", delta: "14.0% promoter pledge" },
        { label: "Aged CWIP (>2Y) / GB", value: "2.2%", delta: "Brownfield bed ramp active" }
      ]
    },
    scoring: {
      prism_score: 77,
      trust_score: 762,
      ind_m_score: -2.02,
      base_score: 77,
      circuit_breakers: [],
      vpin_z: 1.18,
      quadrant: "Q2_PATIENT_WATCHLIST",
      status_band: "CLEAN"
    },
    forensics: {
      conso_standalone_note: "Ind-AS 116 adjustment deducts hospital/pharmacy lease outflows before computing CFO/EBITDA so asset-leased chains receive zero artificial cash-conversion credit.",
      detectors: [
        { id: "cfo_ebitda", label: "3Y Lease-Adj CFO / EBITDA", value_display: "78.4%", threshold_display: "≥ 75% Green", status: "GREEN", formula_note: "Excludes Ind-AS 116 lease shift", blowup_analog: "Cox & Kings" },
        { id: "sloan", label: "Sloan Operating Accrual", value_display: "+2.1%", threshold_display: "< +4% Green", status: "GREEN", formula_note: "Strong cash collections", blowup_analog: "Brightcom" },
        { id: "dsri", label: "Receivable Elasticity (DSRI)", value_display: "1.02x", threshold_display: "≤ 1.08x Green", status: "GREEN", formula_note: "Healthy payer mix discipline", blowup_analog: "Manpasand" },
        { id: "cwip", label: "CWIP Aged >2Y / Gross Block", value_display: "2.2%", threshold_display: "< 5% Green", status: "GREEN", formula_note: "Active new bed commissioning", blowup_analog: "Gensol" },
        { id: "ghost_cash", label: "Cash Yield vs. Cost of Debt", value_display: "6.1% / D/E 0.4x", threshold_display: "≥ 4.5% or Low Debt", status: "GREEN", formula_note: "Moderate leverage, clean treasury", blowup_analog: "Satyam FY08" },
        { id: "ctpr", label: "3Y Cash Tax / P&L Tax (CTPR)", value_display: "88.9%", threshold_display: "≥ 85% Green", status: "GREEN", formula_note: "Consistent statutory tax paid", blowup_analog: "Brightcom" },
        { id: "gov", label: "Pledge / CL / RPT Matrix", value_display: "14% / 11% / 0.9%", threshold_display: "0% / <15% / 0%", status: "AMBER", formula_note: "Monitor promoter pledge overhang", blowup_analog: "DHFL / ZEEL" }
      ]
    },
    sankey_flow: {
      basis_label: "₹100 Consolidated Revenue Basis",
      revenue: 100,
      opex: 85.9,
      ebitda: 14.1,
      tax_int_other: 7.4,
      pat: 6.7,
      real_cfo: 5.7,
      trapped_wc: 1.0,
      capex: 3.1,
      debt_div: 2.6,
      caption: "Hospital core generates strong cash realization; pharmacy & 24/7 digital scale lowers consolidated headline margin."
    },
    cycle_quadrant: {
      x_label: "OPM % (10Y Percentile)",
      y_label: "EV/EBITDA (10Y Percentile)",
      x_pctile: 66,
      y_pctile: 73,
      current_x: "14.1%",
      median_x: "12.2%",
      current_y: "33.4x",
      median_y: "24.8x",
      trail_3y: [
        { label: "FY24", x: 52, y: 64 },
        { label: "FY25", x: 60, y: 69 },
        { label: "FY26E", x: 66, y: 73 }
      ],
      verdict: "Upper-right compounding profile supported by mature-hospital ARPOB expansion and bed ramp-up."
    },
    sector_lens_data: {
      lens_title: "Hospitals & Healthcare Unit-Economics Lens",
      kpis: [
        { label: "ARPOB (per occupied bed-day)", value: "₹59,200", benchmark: "Peer ₹48k–₹56k", note: "Quaternary & oncology case mix uplift", status: "GREEN" },
        { label: "Bed Occupancy Rate", value: "68.5%", benchmark: "Target ≥ 65%", note: "Headroom in newer census beds", status: "GREEN" },
        { label: "Average Length of Stay (ALOS)", value: "3.3 days", benchmark: "Lens Med 3.8d", note: "Faster bed turnover efficiency", status: "GREEN" },
        { label: "Ind-AS 116 Adj CFO / EBITDA", value: "78.4%", benchmark: "≥ 75% Green", note: "Deducts store & hospital lease outflow", status: "GREEN" },
        { label: "3Y Bed Addition Pipeline", value: "+3,500 beds", benchmark: "Brownfield bias", note: "Phased commissioning across metros", status: "NAVY" }
      ],
      capex_runway: {
        gross_block_cr: 9400,
        cwip_cr: 1620,
        utilization_pct: 69,
        asset_turnover: 2.2,
        current_rev_cr: 20680,
        potential_rev_cr: 24244,
        commissioning_note: "Phased metro bed additions expand capacity headroom without distorting CWIP aging."
      }
    },
    valuation: {
      model_type: "FCFF_OU_MC",
      ke_ind_pct: 12.8,
      ke_components: { rf: 6.8, erp: 5.5, illiq: 0.0, forensic: 0.0, pledge: 0.5 },
      wacc_pct: 12.1,
      g_implied_pct: 16.4,
      g_hist_5y_pct: 17.8,
      g_term_pct: 5.5,
      ou_theta: 0.22,
      mc_paths: 10000,
      cmp: 6840,
      mc_p10: 4860,
      mc_p50: 6620,
      mc_p90: 8740,
      prob_undervalued_pct: 46.5
    },
    vpin_flow: {
      vpin_z: 1.18,
      vpt_inr: 124500,
      z_vpt_60d: 1.32,
      deliv_per_20d: 62.4,
      z_deliv_per: 1.24,
      informed_buy_20d: 0.22,
      ffav_20d_pct: 3.4,
      intraday_range_compression: "0.89× (Constructive)",
      signal_note: "Steady institutional delivery interest; sits just below the +1.5σ Q1 Alpha breakout threshold."
    },
    concall_say_do: {
      say_do_score: 81,
      core_pbt_yoy_pct: 22.4,
      headline_pat_yoy_pct: 24.6,
      optical_beat_flag: false,
      caro_flags: ["Clean audit opinion; track promoter pledge reduction trend quarterly."],
      claims: [
        {
          id: "ah-c1",
          quarter_made: "Q1 FY25",
          metric_type: "EBITDA_MARGIN",
          target_display: "HealthCo breakeven",
          actual_display: "Achieved in FY25",
          target_period: "FY25",
          status: "MET",
          score_impact: "+1.00",
          speaker: "Managing Director",
          pdf_page: 8,
          document_name: "APOLLOHOSP_Q1FY25_Earnings_Call_Specimen.pdf",
          verbatim_quote: "We remain on track to achieve operational EBITDA breakeven across the digital HealthCo segment exiting the current fiscal year."
        }
      ]
    }
  },
  {
    identity: {
      ticker: "BRIGHTCOM_FY22",
      name: "Brightcom Group (FY22 Pre-Order Backtest)",
      exchange: "NSE",
      sector_lens: "CONSUMER_PLATFORMS",
      is_bfsi: false,
      cmp: 112.0,
      day_change_pct: -4.9,
      market_cap_cr: 22600,
      ev_cr: 20400,
      as_of_date: "Backtest FY22",
      filing_period: "Historical Pre-Order Filing"
    },
    headline_vs_cash: {
      reported: [
        { label: "Reported PAT (Headline)", value: "₹912 Cr", delta: "Optical rapid expansion" },
        { label: "Optical P/E Multiple", value: "24.8x", delta: "Appeared cheap on screeners" },
        { label: "Headline Promoter %", value: "18.5%", delta: "Low institutional anchor" },
        { label: "Reported Cash Balance", value: "₹2,200 Cr", delta: "Mostly overseas subsidiaries" }
      ],
      cash_truth: [
        { label: "Subsidiary Opacity Gap", value: "82% Foreign", delta: "Law 1 Opacity Flag triggered" },
        { label: "Sloan Accrual Ratio", value: "+16.4%", delta: "Red threshold > +10%" },
        { label: "3Y Cash Tax Ratio", value: "38.2%", delta: "Severe CTPR divergence" },
        { label: "Auditor / Governance", value: "Capped 40", delta: "Circuit-Breaker Veto active" }
      ]
    },
    scoring: {
      prism_score: 34,
      trust_score: 504,
      ind_m_score: 1.42,
      base_score: 43,
      circuit_breakers: ["CARO 2020 / Subsidiary opacity & low CTPR veto triggered (capped at 35–40 band)"],
      vpin_z: 1.92,
      quadrant: "Q3_OPERATOR_TRAP",
      status_band: "HIGH RISK"
    },
    forensics: {
      conso_standalone_note: "LAW 1 CRITICAL FLAG: >80% of consolidated profits resided in overseas subsidiaries with disproportionate receivable/intangible build-up and weak cash-tax confirmation.",
      detectors: [
        { id: "cfo_ebitda", label: "3Y Lease-Adj CFO / EBITDA", value_display: "36.8%", threshold_display: "≥ 75% Green", status: "RED", formula_note: "Heavy paper-profit divergence", blowup_analog: "Brightcom" },
        { id: "sloan", label: "Sloan Operating Accrual", value_display: "+16.4%", threshold_display: "< +4% Green", status: "RED", formula_note: "Well above +10% red cutoff", blowup_analog: "Brightcom" },
        { id: "dsri", label: "Receivable Elasticity (DSRI)", value_display: "1.34x", threshold_display: "≤ 1.08x Green", status: "RED", formula_note: "Receivables outgrew revenue", blowup_analog: "Manpasand" },
        { id: "cwip", label: "Capitalized Intangibles / Assets", value_display: "24.2%", threshold_display: "< 5% Green", status: "RED", formula_note: "Impairment / capitalization stress", blowup_analog: "Eros Int'l" },
        { id: "ghost_cash", label: "Cash Yield vs. Cost of Debt", value_display: "1.1% Implied", threshold_display: "≥ 4.5% or Low Debt", status: "RED", formula_note: "Low yield on reported balances", blowup_analog: "Satyam FY08" },
        { id: "ctpr", label: "3Y Cash Tax / P&L Tax (CTPR)", value_display: "38.2%", threshold_display: "≥ 85% Green", status: "RED", formula_note: "Large P&L tax vs cash tax gap", blowup_analog: "Brightcom" },
        { id: "gov", label: "Pledge / Governance / CARO", value_display: "Low Prom / Flag", threshold_display: "Clean audit", status: "RED", formula_note: "Overseas audit verification flags", blowup_analog: "DHFL / ZEEL" }
      ]
    },
    sankey_flow: {
      basis_label: "₹100 Consolidated Revenue Basis (Backtest)",
      revenue: 100,
      opex: 68,
      ebitda: 32,
      tax_int_other: 12,
      pat: 20,
      real_cfo: 7.4,
      trapped_wc: 12.6,
      capex: 5.2,
      debt_div: 2.2,
      caption: "Backtest illustration: ₹12.6 of every ₹20.0 reported profit stayed trapped in accruals/working capital."
    },
    cycle_quadrant: {
      x_label: "OPM % (10Y Percentile)",
      y_label: "EV/EBITDA (10Y Percentile)",
      x_pctile: 94,
      y_pctile: 91,
      current_x: "32.0%",
      median_x: "19.5%",
      current_y: "15.2x",
      median_y: "4.6x",
      trail_3y: [
        { label: "FY20", x: 64, y: 18 },
        { label: "FY21", x: 82, y: 52 },
        { label: "FY22", x: 94, y: 91 }
      ],
      verdict: "Maximum danger zone: extreme peak margin + re-rating simultaneous with severe accrual expansion."
    },
    sector_lens_data: {
      lens_title: "Platform Opacity & Cash-Truth Lens (Backtest)",
      kpis: [
        { label: "Overseas Sub. PAT Share", value: "82%", benchmark: "Flag > 40%", note: "Triggers Law 1 Opacity Gate", status: "RED" },
        { label: "Cash Tax Confirmation", value: "38.2%", benchmark: "≥ 85% Green", note: "Cash paid lags accounting tax", status: "RED" },
        { label: "Average Ticket Size (VPT)", value: "Tiny Retail", benchmark: "Institutional > +1.5σ", note: "High churn, low lot size", status: "RED" },
        { label: "Delivery % (20D)", value: "24.8%", benchmark: "> 55% Healthy", note: "Speculative turnover pattern", status: "RED" }
      ],
      capex_runway: null
    },
    valuation: {
      model_type: "FCFF_OU_MC",
      ke_ind_pct: 18.2,
      ke_components: { rf: 6.8, erp: 5.5, illiq: 1.4, forensic: 3.5, pledge: 1.0 },
      wacc_pct: 18.2,
      g_implied_pct: 28.4,
      g_hist_5y_pct: 12.1,
      g_term_pct: 5.5,
      ou_theta: 0.45,
      mc_paths: 10000,
      cmp: 112,
      mc_p10: 14,
      mc_p50: 36,
      mc_p90: 78,
      prob_undervalued_pct: 6.4
    },
    vpin_flow: {
      vpin_z: 1.92,
      vpt_inr: 7800,
      z_vpt_60d: -1.42,
      deliv_per_20d: 24.8,
      z_deliv_per: -1.96,
      informed_buy_20d: -0.38,
      ffav_20d_pct: 9.8,
      intraday_range_compression: "2.31× (Volatile Churn)",
      signal_note: "Textbook Q3 Operator Trap: soaring volume & hype alongside falling ticket size (Z_VPT < 0) and low Demat delivery."
    },
    concall_say_do: {
      say_do_score: 28,
      core_pbt_yoy_pct: 9.1,
      headline_pat_yoy_pct: 88.0,
      optical_beat_flag: true,
      caro_flags: ["Public SEBI interim order later cited asset impairment & accounting irregularities."],
      claims: [
        {
          id: "bcg-c1",
          quarter_made: "FY22 Backtest",
          metric_type: "DEBT_REDUCTION",
          target_display: "Standalone forensic audit",
          actual_display: "Delayed / unresolved",
          target_period: "FY22–FY23",
          status: "MISSED",
          score_impact: "0.00",
          speaker: "Management Disclosure (Archive)",
          pdf_page: 1,
          document_name: "Backtest_Archival_Disclosure_Note.pdf",
          verbatim_quote: "Archival placeholder: Replace with exact BSE filing quotation during Evening 1 historical backtest ingestion."
        }
      ]
    }
  },
  {
    identity: {
      ticker: "SATYAM_FY08",
      name: "Satyam Computer (FY08 Pre-Confession)",
      exchange: "NSE",
      sector_lens: "CONSUMER_PLATFORMS",
      is_bfsi: false,
      cmp: 398.0,
      day_change_pct: -2.4,
      market_cap_cr: 26800,
      ev_cr: 22200,
      as_of_date: "Backtest FY08",
      filing_period: "Historical Pre-Jan 2009 Filing"
    },
    headline_vs_cash: {
      reported: [
        { label: "Reported Cash Balance", value: "₹5,040 Cr", delta: "Claimed on Balance Sheet" },
        { label: "Optical P/E Multiple", value: "15.8x", delta: "Looked cheap vs IT peers" },
        { label: "Headline Operating Margin", value: "22.4%", delta: "Reported P&L figure" },
        { label: "Headline Promoter %", value: "8.6%", delta: "Substantial pledge overhang" }
      ],
      cash_truth: [
        { label: "Implied Cash Yield", value: "1.4%", delta: "Ghost Cash flag (<2.0%)" },
        { label: "Interest Cost on Debt", value: "10.6%", delta: "920 bps negative carry!" },
        { label: "Circuit-Breaker Cap", value: "35 / 100", delta: "Ghost Cash + weak CFO veto" },
        { label: "Promoter Unpledged Skin", value: "0.9%", delta: "Severe pledge overhang" }
      ]
    },
    scoring: {
      prism_score: 26,
      trust_score: 456,
      ind_m_score: 0.94,
      base_score: 36,
      circuit_breakers: ["Ghost Cash Yield Divergence + low CFO/EBITDA veto (capped at 35)"],
      vpin_z: -1.65,
      quadrant: "Q4_WEALTH_DESTROYER",
      status_band: "HIGH RISK"
    },
    forensics: {
      conso_standalone_note: "Classic Indian Ghost Cash signature: simultaneous high-cost borrowing alongside massive reported low-yield bank deposits.",
      detectors: [
        { id: "cfo_ebitda", label: "3Y Lease-Adj CFO / EBITDA", value_display: "38.4%", threshold_display: "≥ 75% Green", status: "RED", formula_note: "Profit failed to materialize as cash", blowup_analog: "Satyam FY08" },
        { id: "sloan", label: "Sloan Operating Accrual", value_display: "+11.8%", threshold_display: "< +4% Green", status: "RED", formula_note: "Exceeds +10% red cutoff", blowup_analog: "Brightcom" },
        { id: "dsri", label: "Receivable Elasticity (DSRI)", value_display: "1.29x", threshold_display: "≤ 1.08x Green", status: "RED", formula_note: "Inflated fictitious billing", blowup_analog: "Manpasand" },
        { id: "cwip", label: "CWIP Aged >2Y / Gross Block", value_display: "6.4%", threshold_display: "< 5% Green", status: "AMBER", formula_note: "Elevated uncommissioned assets", blowup_analog: "Gensol" },
        { id: "ghost_cash", label: "Ghost Cash Yield Divergence", value_display: "1.4% vs 10.6% Kd", threshold_display: "≥ 4.5% or Low Debt", status: "RED", formula_note: "Classic Satyam filter trigger", blowup_analog: "Satyam FY08" },
        { id: "ctpr", label: "3Y Cash Tax / P&L Tax (CTPR)", value_display: "62.4%", threshold_display: "≥ 85% Green", status: "RED", formula_note: "Tax divergence flag", blowup_analog: "Brightcom" },
        { id: "gov", label: "Pledge / Unpledged Skin", value_display: "High Pledge", threshold_display: "0% Pledge", status: "RED", formula_note: "Dec 2008 Maytas RPT shock", blowup_analog: "DHFL / ZEEL" }
      ]
    },
    sankey_flow: {
      basis_label: "₹100 Revenue Basis (FY08 Backtest)",
      revenue: 100,
      opex: 77.6,
      ebitda: 22.4,
      tax_int_other: 5.4,
      pat: 17.0,
      real_cfo: 8.6,
      trapped_wc: 8.4,
      capex: 6.2,
      debt_div: 2.4,
      caption: "Backtest illustration: ₹8.4 per ₹17.0 reported earnings diverted into receivables and non-verifiable cash balances."
    },
    cycle_quadrant: {
      x_label: "OPM % (10Y Percentile)",
      y_label: "EV/EBITDA (10Y Percentile)",
      x_pctile: 72,
      y_pctile: 22,
      current_x: "22.4%",
      median_x: "21.0%",
      current_y: "10.8x",
      median_y: "15.4x",
      trail_3y: [
        { label: "FY06", x: 68, y: 51 },
        { label: "FY07", x: 70, y: 39 },
        { label: "FY08", x: 72, y: 22 }
      ],
      verdict: "Optical value trap: low P/E masked a Ghost Cash & institutional distribution breakdown."
    },
    sector_lens_data: {
      lens_title: "Ghost Cash & Governance Backtest Lens",
      kpis: [
        { label: "Implied Cash Yield", value: "1.4%", benchmark: "Peer 6.5–7.5%", note: "Irreconcilable with FD balances", status: "RED" },
        { label: "Borrowing Cost (Kd)", value: "10.6%", benchmark: "No Debt Expected", note: "Borrowing expensive cash while 'cash rich'", status: "RED" },
        { label: "Promoter Pledge Overhang", value: "Extreme", benchmark: "0% Green", note: "Forced-liquidation tail risk", status: "RED" },
        { label: "RPT Trigger (Dec 2008)", value: "Maytas Bid", benchmark: "0% RPT", note: "Attempted cash-deployment into promoter firm", status: "RED" }
      ],
      capex_runway: null
    },
    valuation: {
      model_type: "FCFF_OU_MC",
      ke_ind_pct: 18.3,
      ke_components: { rf: 6.8, erp: 5.5, illiq: 0.0, forensic: 3.5, pledge: 2.5 },
      wacc_pct: 18.1,
      g_implied_pct: 2.1,
      g_hist_5y_pct: 19.0,
      g_term_pct: 5.5,
      ou_theta: 0.25,
      mc_paths: 10000,
      cmp: 398,
      mc_p10: 62,
      mc_p50: 148,
      mc_p90: 256,
      prob_undervalued_pct: 4.1
    },
    vpin_flow: {
      vpin_z: -1.65,
      vpt_inr: 92400,
      z_vpt_60d: -1.84,
      deliv_per_20d: 41.2,
      z_deliv_per: -1.12,
      informed_buy_20d: -0.52,
      ffav_20d_pct: 6.4,
      intraday_range_compression: "1.92× (Distribution)",
      signal_note: "Heavy institutional distribution into retail dip-buying triggered Q4 Wealth Destroyer."
    },
    concall_say_do: {
      say_do_score: 22,
      core_pbt_yoy_pct: 12.0,
      headline_pat_yoy_pct: 19.5,
      optical_beat_flag: false,
      caro_flags: ["Subsequent Jan 2009 confession revealed overstated cash and bank balances."],
      claims: [
        {
          id: "sat-c1",
          quarter_made: "FY08 Backtest",
          metric_type: "PAT",
          target_display: "Reported ₹5,040 Cr cash",
          actual_display: "Fictitious balances",
          target_period: "Jan 2009",
          status: "MISSED",
          score_impact: "0.00",
          speaker: "Historical Archival Filing",
          pdf_page: 1,
          document_name: "Satyam_FY08_Backtest_Note.pdf",
          verbatim_quote: "Archival placeholder: Replace with exact FY08 annual report cash-balance note during Evening 1 historical backtest hydration."
        }
      ]
    }
  }
];

/* 6 Historical Blowup Backtests Summary Suite */
window.PRISM.BLOWUPS = [
  {
    ticker: "SATYAM_FY08",
    name: "Satyam Computer Services",
    period: "FY08 Pre-Confession",
    prism_score: 26,
    lead_time: "9 months",
    drawdown: "-91%",
    veto: "Ghost Cash + CFO/EBITDA <40% (cap 35)",
    signature: "Implied cash yield ~1.4% alongside high-cost borrowing and extreme promoter pledging.",
    dossier_link: "SATYAM_FY08"
  },
  {
    ticker: "DHFL_FY18",
    name: "Dewan Housing Finance (DHFL)",
    period: "FY18 Pre-IL&FS Crisis",
    prism_score: 31,
    lead_time: "11 months",
    drawdown: "-98%",
    veto: "BFSI ALM + Related-Party ICD Flag",
    signature: "Wholesale short-term borrowing mismatch funding lumpy builder/promoter-linked developer loans.",
    dossier_link: null
  },
  {
    ticker: "YESBANK_FY18_19",
    name: "Yes Bank",
    period: "FY18–19 Pre-Moratorium",
    prism_score: 34,
    lead_time: "16 months",
    drawdown: "-92%",
    veto: "BFSI PCR Suppression vs. Slippage Delta",
    signature: "Headline profits propped up by declining Provision Coverage Ratio alongside RBI divergence reports and stressed corporate books.",
    dossier_link: null
  },
  {
    ticker: "MANPASAND_FY18",
    name: "Manpasand Beverages",
    period: "FY18 Pre-Resignation",
    prism_score: 29,
    lead_time: "6 months",
    drawdown: "-94%",
    veto: "Mid-term Auditor Resignation (cap 45)",
    signature: "Rapid reported revenue growth alongside stagnant uncommissioned CWIP, receivable stretch, and mid-term statutory auditor exit.",
    dossier_link: null
  },
  {
    ticker: "BRIGHTCOM_FY22",
    name: "Brightcom Group",
    period: "FY22 Pre-SEBI Order",
    prism_score: 34,
    lead_time: "12 months",
    drawdown: "-89%",
    veto: "Law 1 Subsidiary Opacity & Low CTPR (cap 40)",
    signature: ">80% profit parked in foreign subsidiaries, +16.4% Sloan accrual ratio, weak cash tax confirmation, and retail churn.",
    dossier_link: "BRIGHTCOM_FY22"
  },
  {
    ticker: "GENSOL_FY25",
    name: "Gensol Engineering",
    period: "FY24–25 Stress Snapshot",
    prism_score: 38,
    lead_time: "Pre-Enforcement",
    drawdown: "-85%+",
    veto: "Pledge Drift + RPT / Cash-Conversion Flag",
    signature: "Aggressive capex narrative paired with rising leverage, pledge overhang, working-capital drag, and governance disclosures.",
    dossier_link: null
  }
];
