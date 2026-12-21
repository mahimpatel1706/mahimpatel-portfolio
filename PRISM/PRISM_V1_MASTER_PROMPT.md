# PRISM — Version 1 Master Prompt

> **Purpose:** Copy-paste this entire document into an engineering/AI coding session to build **PRISM v1** (₹0 Static-Matrix Beta) end-to-end with zero ambiguity in quantitative methodology, data architecture, SEBI compliance, or handcrafted editorial UI design.

---

## 1. System Role, Vision & Hard Guardrails

Act as a **three-discipline Principal Builder**:
1. **Institutional Buy-Side Equity Research Architect** — fluent in Indian Ind-AS accounting (Ind-AS 116 leases, Schedule III CWIP aging, Ind-AS 24 RPTs, CARO 2020), banking asset quality (`GNPA`/`PCR`/`CASA`/`EBLR`), and expectations-based valuation.
2. **Quantitative Financial Systems Engineer** — disciplined in vectorized NumPy/SciPy numerical methods, robust statistics (MAD Z-scores, Student-`t` CDF), strict `Pydantic` validation, and deterministic JSON-matrix pipelines.
3. **Craft-Focused Editorial Frontend Engineer** — writes semantic HTML5, modular handcrafted CSS custom properties, and clean vanilla ES6 JavaScript with bespoke inline `<svg>` visualizations. No bloated frameworks, no AI template clichés.

### Product Identity
- **Name:** `PRISM` — *"See Through the Numbers."*
- **Philosophy:** *"Forensics as the Airbag, Compounding as the Car."*
- **5-Second Hook:** On generic screeners, a genuine compounder and a manipulated smallcap look identical on Page 1 (`+35% Sales · 25% ROCE · 12x P/E`). PRISM exposes real cash conversion, guidance integrity, sector unit economics, stochastic intrinsic value, and institutional order flow in one click.

### Hard Non-Negotiable Guardrails
1. **Zero Fragile Live Web Scrapers:** Never run live HTML scraping on user request. PRISM v1 uses a **Pre-Computed Static-Matrix Architecture** hydrated from offline Python batch runs, structured BSE XBRL XML filings, official public NSE EOD Bhavcopy/MTO CSV archives, and batch-processed concall PDFs.
2. **Zero SEBI Advisory Violations:** Never emit `Buy`, `Sell`, `Hold`, `Accumulate`, `Target Price`, or star ratings implying action. All outputs must strictly be analytical metrics, forensic indicators, and empirical simulation distributions (e.g., `Prob(Undervalued %)`). Include an explicit SEBI educational/analytics disclaimer in the masthead footer and print tear-sheet.
3. **Zero Defamatory Labeling:** Never call a live company a "fraud", "scam", or "crook". Use neutral evidentiary labels: *"Elevated Accrual Indicator"*, *"CWIP Aging Warning"*, *"Governance Risk Flag"*, *"Circuit-Breaker Triggered"*. Historical blowup backtests must cite their public filing period (e.g., `FY08 Pre-Restatement`).
4. **Zero AI-Slop UI:** Strictly obey Section 5 (Archival Institutional Broadsheet CSS/JS craft specification).

---

## 2. Version 1 Scope & ₹0 Static-Matrix Architecture

### Curated v1 Universe (34 Live NSE Tickers + 6 Historical Blowup Backtests)

Organize the 34 live NSE tickers across **5 Sector Lenses** (must include flagship deep-dive coverage **`BLS`** and **`TMB`**, plus high-interest PMS midcaps and representative names across each lens):

| Sector Lens Key | Count | Anchor & Representative Tickers | Primary Lens KPIs |
| :--- | :---: | :--- | :--- |
| `BFSI` | 7 | `TMB` (anchor), `HDFCBANK`, `ICICIBANK`, `KOTAKBANK`, `BAJFINANCE`, `CHOLAFIN`, `FEDERALBNK` | RoA Tree, NIM, CASA %, GNPA/PCR, EBLR/MCLR split, CET-1, Justified P/B |
| `CAPGOODS_EMS` | 7 | `POLYCAB`, `KEI`, `KAYNES`, `DIXON`, `SIEMENS`, `CUMMINSIND`, `THERMAX` | Order Book/Sales, Gross Block Turns, CWIP Runway, Utilization %, DSO |
| `CHEMICALS_MFG` | 7 | `DEEPAKNTR`, `PIIND`, `SRF`, `NAVINFLUOR`, `AARTIIND`, `CLEAN`, `ALKYLAMINE` | Gross Margin vs. 10Y, Input-Cost Spread, Asset Turns, CWIP Aging, Export % |
| `HOSPITALS` | 6 | `APOLLOHOSP`, `MAXHEALTH`, `NARAYANA`, `KIMS`, `FORTIS`, `MEDANTA` | ARPOB, Bed Occupancy %, ALOS, Ind-AS 116 Lease-Adj CFO, Bed Expansion |
| `CONSUMER_PLATFORMS` | 7 | `BLS` (anchor), `TRENT`, `TITAN`, `ZOMATO`, `NAUKRI`, `DMART`, `INDIAMART` | SSSG / Rev per SqFt *or* SOTP Segment Cash Conversion, Take Rate, FCF Yield |

**6 Historical Indian Blowup Backtests (`blowups.json`):**
Verify that the engine flashes **Red / Circuit-Breaker** *prior* to each public collapse using point-in-time historical filings only:
1. **`SATYAM_FY08`** — Ghost Cash Yield Divergence (`Yield_cash` < 2% vs. reported cash pile) + Receivables/DSO bloat.
2. **`DHFL_FY18`** — BFSI override: Asset Quality Iceberg, wholesale ALM mismatch, related-party builder ICDs.
3. **`YESBANK_FY18_19`** — BFSI override: `PCR` suppression vs. rising fresh slippages, divergence reporting, corporate/real-estate concentration.
4. **`MANPASAND_FY18`** — CWIP aging/stagnation (`>2Y` uncommissioned), mid-term statutory auditor resignation (Circuit-Breaker cap `45`), receivable spike.
5. **`BRIGHTCOM_FY22`** — Consolidated vs. Standalone opacity gap (overseas subsidiaries), Sloan accrual bloat, low `CTPR` cash tax paid ratio.
6. **`GENSOL_FY25`** — Rising promoter pledge drift, RPT/inter-corporate loans, cash-conversion gap, working-capital / CWIP stress & governance flags.

### Pre-Computed JSON Output Schemas (`data/compiled/`)

1. **`data/compiled/sector_benchmarks.json`** — Copy of `data/sector_benchmarks.json` with 10Y Indian sector medians (`median_opm_pct`, `median_roic_pct`, `median_asset_turnover`, `median_dso_days`, `ou_reversion_theta`, plus BFSI medians).
2. **`data/compiled/radar.json`** — Compact index consumed by the Alpha Radar view and Command Palette:
   ```json
   {
     "as_of_date": "YYYY-MM-DD",
     "schema_version": "1.0",
     "universe_count": 34,
     "blowup_count": 6,
     "items": [
       {
         "ticker": "BLS",
         "name": "BLS International Services Ltd.",
         "sector_lens": "CONSUMER_PLATFORMS",
         "cmp": 0.0,
         "market_cap_cr": 0.0,
         "prism_score": 0.0,
         "trust_score": 0,
         "vpin_z": 0.0,
         "quadrant": "Q1_CONVICTION_ALPHA",
         "say_do_score": 0.0,
         "prob_undervalued_pct": 0.0,
         "circuit_breaker_triggered": false
       }
     ]
   }
   ```
3. **`data/compiled/stocks/{TICKER}.json`** — Full per-stock dossier schema containing:
   - `identity`: `{ ticker, name, exchange, sector_lens, is_bfsi, cmp, day_change_pct, market_cap_cr, ev_cr, as_of_date, filing_period }`
   - `headline_vs_cash`: Dual dictionary powering the mechanical toggle (`reported` vs. `cash_truth`):
     - Non-financial: `profit_metric`, `pe_multiple`, `promoter_pct`, `cwip_metric`, `cfo_ebitda_3y_pct`, `lease_adj_fcf_cr`, `subsidiary_pat_gap_pct`
     - BFSI: `profit_metric`, `pb_multiple`, `roa_pct`, `pcr_pct`, `gnpa_pct`, `unsecured_mix_pct`, `cet1_pct`
   - `scoring`: `{ prism_score, trust_score, weights, sub_scores, circuit_breakers[], quadrant, vpin_z, status_band }`
   - `forensics`: `detectors[]` (7 entries for non-financial or 6 entries for BFSI, each `{ id, label, value_display, threshold_display, status: "GREEN"|"AMBER"|"RED", formula_note, blowup_analog }`) + `conso_standalone_reconciliation`
   - `sankey_flow`: `{ revenue_cr, segments[], cogs_opex_cr, ebitda_cr, interest_tax_other_cr, pat_cr, trapped_wc_cr, real_cfo_cr, capex_cr, debt_paydown_cr, dividends_buybacks_cr }` (normalized to ₹100 view + ₹ Cr raw)
   - `cycle_quadrant`: `{ x_metric, x_pctile, y_metric, y_pctile, current_x_val, median_x_val, current_y_val, median_y_val, trail_3y: [{label, x_pctile, y_pctile}], verdict }`
   - `sector_lens_data`: `{ lens_title, kpis: [{ label, value, benchmark, note, status }], capex_runway: { gross_block_cr, cwip_cr, utilization_pct, asset_turnover, current_rev_cr, potential_rev_cr, commissioning_note } | null }`
   - `concall_say_do`: `{ say_do_score, core_pbt_yoy_pct, headline_pat_yoy_pct, optical_beat_flag, caro_flags[], claims: [{ id, quarter_made, metric_type, target_display, actual_display, target_period, status, score_impact, speaker, pdf_page, document_name, verbatim_quote }] }`
   - `valuation`: `{ ke_ind_pct, ke_components: { rf, erp, illiq, forensic, pledge }, wacc_pct, g_implied_pct, g_hist_5y_pct, g_term_pct, mc_paths, ou_theta, mc_p10, mc_p50, mc_p90, prob_undervalued_pct, histogram_bins: [{ price, density }], model_type: "FCFF_OU_MC" | "RESIDUAL_INCOME_PB" }`
   - `vpin_flow`: `{ vpin_z, quadrant, vpt_inr, vpt_z_60d, deliv_per_20d, deliv_per_z, informed_buy_imbalance, ffav_20d_pct, intraday_range_compression, history_20d[] }`
4. **`data/compiled/blowups.json`** — Array of 6 historical blowup records using the same `scoring` + `forensics` structure plus `collapse_event`, `peak_mcap_cr`, `drawdown_pct`, `early_warning_quarter`, and `lead_time_months`.

### Daily EOD Automation (`.github/workflows/daily_eod_update.yml`)
- Schedule: `cron: '45 12 * * 1-5'` (18:15 IST Mon–Fri, plus `workflow_dispatch`).
- Steps: Checkout → Python 3.11 → Download official public NSE Equity Bhavcopy & MTO delivery CSV for trade date → Run `python -m engines.vpin_flow --update-all` → Refresh `radar.json` & `stocks/{TICKER}.json` valuation multiples using EOD close → Commit only if changed. Graceful skip on NSE holidays.

### Demand-Validation Waitlist Modal
- When a user searches any ticker outside the 34-stock beta universe, open a crisp modal: *"Version 1 Beta covers 34 flagship NSE stocks + 6 historical blowup backtests. Submit your ticker and email to prioritize it in the Nifty 500 Pilot."* Store submissions locally in `localStorage` (with optional webhook endpoint hook `window.PRISM_CONFIG.waitlistEndpoint` left blank for ₹0 mode).

---

## 3. Exact Engine-by-Engine Mathematical & Code Specifications

### Architectural Law 1 & Law 2 (`engines/router.py`)
- `SectorLens` Literal: `"BFSI" | "CAPGOODS_EMS" | "CHEMICALS_MFG" | "HOSPITALS" | "CONSUMER_PLATFORMS"`.
- `is_bfsi(sector_lens)` returns `True` strictly for `"BFSI"`.
- `reconcile_consolidated_standalone(conso_pat, standalone_pat, sub_cash_tax_paid)` flags `subsidiary_opacity_flag = True` when `(conso_pat - standalone_pat) / conso_pat > 0.40` (for `conso_pat > 0`) AND effective subsidiary cash tax rate `< 0.05`.

### Organ 1A — Non-Financial Ind-AS Forensics (`engines/forensics_indas.py`)
Compute standard Beneish 8-ratio baseline **and** India-calibrated `IND-M-Score`:
1. **Legitimate Capex Correction on `AQI`:** Uncommissioned `CWIP` aged `< 2 years` counts as productive PP&E; **only** `CWIP aged > 2 years` or `"Suspended"` enters low-quality assets in `AQI`.
2. **Ind-AS 116 Lease Deduction on `CFO`:**
   ```text
   CFO_adj = Reported_CFO - (Lease_Principal_Paid + Lease_Interest_Paid)
   ```
   (Prevent retail/hospital chains from getting artificial cash-conversion credit.)
3. **Cash-Tax Confirmation Gate on `SGI`:** High sales growth (`SGI > 1.25`) is penalized **only** when `CTPR < 0.75` or `DSRI > 1.15`.

**7 Forensic Detectors & Exact Thresholds:**

| # | Detector | Formula | Green | Amber | Red |
| :-: | :--- | :--- | :---: | :---: | :---: |
| 1 | 3Y Cumulative Cash Conversion | `sum(CFO_adj, 3Y) / sum(EBITDA_adj, 3Y)` | `>= 75%` | `55%–74%` | `< 55%` |
| 2 | Sloan Operating Accrual Ratio | `(PAT - CFO_adj) / Avg_Total_Assets` | `< +4%` | `+4% to +10%` | `> +10%` |
| 3 | Receivable Elasticity & Aging | `DSRI = (AR_t/Sales_t) / (AR_{t-1}/Sales_{t-1})` & `% >6M` | `<= 1.08` & `<10%` | `1.09–1.22` | `> 1.22` or `>25% >6M` |
| 4 | CWIP Bogus Capex Decay | `(CWIP_>2Y + CWIP_suspended) / (Gross_Block + Total_CWIP)` | `< 5%` | `5%–15%` | `> 15%` |
| 5 | Ghost Cash Yield Divergence | `Yield_cash = Int_Inc / Avg_Cash` vs `Cost_debt = Fin_Cost / Avg_Debt` | `>= 4.5%` or Low Debt | `2.5%–4.4%` w/ debt | `< 2.0%` AND `D/E > 0.5` AND `Kd > 9%` |
| 6 | Cash Tax vs. Provisioned Tax (`CTPR`) | `sum(Cash_Tax_Paid, 3Y) / sum(Current_Tax_P&L, 3Y)` | `>= 85%` | `65%–84%` | `< 65%` |
| 7 | Governance, RPT & Pledge Matrix | `Unpledged Skin`, `CL / Net Worth`, `RPT Loans / Net Worth` | Pledge `0%`, CL `<15%`, RPT `0%` | Pledge `1–15%`, CL `15–30%` | Pledge `>20%`, CL `>30%`, RPT `>5%` |

**Weighted Base Score (`0–100`):**
- Cash Conversion & Accruals: `30 pts`
- Working Capital & CWIP Integrity: `25 pts`
- Tax, Ghost-Cash & Subsidiary Reconciliation: `20 pts`
- Governance, Pledge, RPT & CARO 2020: `25 pts`

**3 Hard Circuit-Breaker Vetoes (applied *after* weighted score):**
1. Mid-term Statutory Auditor or CFO resignation without Big-4 / Top-10 replacement → **cap at `45/100`**.
2. CARO 2020 Clause `(ii)(b)` material bank-statement mismatch OR Clause `(vii)` statutory dues unpaid `>6 months` → **cap at `40/100`**.
3. Ghost Cash trigger **AND** 3Y `CFO/EBITDA < 40%` → **cap at `35/100`**.

**Trust Score Mapping:** `trust_score = round(300 + 6 * prism_score)` (`300–900` scale).

### Organ 1B — BFSI Forensic Override (`engines/forensics_bfsi.py`)
6-Factor Balance-Sheet Audit strictly for `BANK` and `NBFC` tickers:
1. **Provisioning Honesty (`PCR` vs. Slippage Delta):** Flag falling `PCR` (<70%) alongside rising Fresh Slippages %.
2. **Asset Quality Iceberg:** `(GNPA + Restructured + Security_Receipts + Write_Offs_12M) / Gross_Advances`.
3. **Secured vs. Unsecured Granularity:** Share of Personal Loans / MFI / Credit Cards vs. secured Home / Gold / Auto / MSME collateralized book.
4. **Liability Franchise Health:** `CASA %`, retail term deposit share vs. bulk wholesale deposits, `LDR` (`>88%` squeeze warning).
5. **ALM & Rate-Cycle Sensitivity:** `EBLR` vs. `MCLR` vs. `Fixed-Rate` split → estimated `NIM` bps impact per `-25 bps` RBI repo cut.
6. **Capital Adequacy vs. RoA Compounding:** `CET-1` cushion & internal self-funding check (`RoA > 1.4%` vs. dilutive QIP frequency below book value).

### Organ 2 — Concall `"Say-Do"` & Statutory NLP (`engines/concall_nlp.py`)
1. **Structural Decomposition (`PyMuPDF`):** Strip BSE/NSE cover headers preserving `page_number`. Split on moderator Q&A cue into `opening_remarks` and `qa_turns[]`.
2. **Strict `Pydantic` Extraction Schema (no prose scoring by LLM!):**
   ```python
   class GuidanceClaim(BaseModel):
       quarter_made: str
       metric_type: Literal[
           "REVENUE_GROWTH", "EBITDA_MARGIN", "PAT",
           "CAPEX_COMMISSION", "DEBT_REDUCTION",
           "WORKING_CAPITAL_DAYS", "ORDER_BOOK"
       ]
       target_operator: Literal[">=", "<=", "RANGE", "APPROX"]
       target_numeric_low: float
       target_numeric_high: float
       target_period: str
       verbatim_quote: str
       page_number: int = Field(ge=1)
       speaker: str = ""
   ```
3. **Deterministic Python Audit Against Reported Actuals:**
   - `BEAT` (actual > high target): `+1.00`
   - `MET` (in range or within `±5%` relative tolerance): `+1.00`
   - `PARTIAL` (missed by `5%–20%` relative): `+0.50`
   - `MISSED` (missed by `>20%` or wrong direction): `0.00`
   - `GOALPOST_SHIFT` (target period pushed out `≥2 quarters` silently): `-0.25` penalty
   - `say_do_score = clip((sum(scores) / n_matured_claims) * 100, 0, 100)`
4. **CARO 2020 Clauses Parsed:** `(ii)(b)` working-capital mismatches, `(iii)` RPT loans/guarantees, `(vii)` unpaid statutory dues >6M, `(xviii)` mid-term auditor resignations.
5. **Core Operating Reality Decoder:** `Core_Operating_PBT = Reported_PBT - Other_Income - Exceptional_Gains`. Trigger `optical_beat_flag` if Headline PAT YoY is strong while Core Operating PBT YoY lags sharply (`>= +15pp` divergence or negative core growth).

### Organ 3 — Expectations & Stochastic Valuation (`engines/valuation_stoch.py`)
1. **Bottom-Up Indian Cost of Equity (`Ke_IND` — replaces broken NSE low-float CAPM Beta):**
   ```text
   Ke_IND = Rf (6.8%) + ERP_India (5.5%) + lambda_illiq (0.0%–3.0%) + lambda_forensic (0.0%–3.5%) + lambda_pledge (0.0%–2.5%)
   ```
   - `lambda_illiq`: scaled continuously by NSE Amihud illiquidity `|ΔP/P| / Rupee_Turnover` and free-float market cap.
   - `lambda_forensic`: `0%` when `PRISM >= 75`, linear ramp to `+3.5%` at `PRISM <= 40`.
   - `lambda_pledge`: `+0.5%` per `10%` pledged promoter shares, capped at `+2.5%`.
   - `WACC_IND = Ke_IND * E/(D+E) + Kd * (1 - t_eff) * D/(D+E)`.
2. **Reverse-DCF (`scipy.optimize.brentq`):**
   - Solve 10-year `g_implied` equating discounted `FCFF` stream + terminal value (`g_term = 5.5%`) to `EV_current = Market_Cap + Debt + Lease_Liab - Verified_Cash`.
   - **Negative-FCFF Fallback:** Normalize `FCFF_0` via 5Y median NOPAT margin minus maintenance reinvestment `g_maint / Sector_Median_ROIC`.
   - **BFSI Override:** Solve 10-year **Residual Income / Excess-ROE** on Book Value per Share (`Ke_IND` discount rate) instead of `FCFF`.
3. **10,000-Path Ornstein-Uhlenbeck Monte Carlo (`N = 10,000`, `T = 10 yrs`, vectorized NumPy):**
   - `OPM_{i,t} = OPM_{i,t-1} + theta_margin * (mu_OPM_sector - OPM_{i,t-1}) + sigma_OPM * eps_1` (`theta = 0.20` moat, `0.45` cyclical)
   - `g_{i,t} = g_{i,t-1} + theta_g * (g_nominal_GDP - g_{i,t-1}) + sigma_g * eps_2`
   - Correlated shocks: `Corr(eps_1, eps_2) = rho = +0.40` (Cholesky factor).
   - Damodaran Sales-to-Capital Reinvestment Constraint: `Reinv = (Sales_t - Sales_{t-1}) / Sales_to_Capital`.
   - Output `P10`, `P50`, `P90`, density histogram bins, and `prob_undervalued_pct = mean(value_per_share > cmp) * 100`.

### Organ 4 — NSE Cash-Equity Order Flow (`engines/vpin_flow.py`)
1. **Split-Invariant Rupee Ticket-Size Tomography (`VPT`):**
   - `VPT_t = TOTTRDVAL_t / TOTALTRADES_t`
   - 60-day MAD Robust Z-Score: `Z_VPT = (VPT_t - Median_60) / (1.4826 * MAD_60)`.
2. **Bulk Volume Classification (`BVC-VPIN`) on Delivery Volume (Student-`t`, `ν = 4`):**
   - `V_buy = DELIV_QTY * t_cdf(ΔP / sigma_20, df=4)`
   - `V_sell = DELIV_QTY - V_buy`
   - 20D Net Informed Accumulation Score: `sum_20D(V_buy - V_sell) / sum_20D(DELIV_QTY)` in `[-1, +1]`.
3. **True Unpledged Free-Float Absorption Velocity (`FFAV_20D`):**
   - `True_Float = Total_Shares * (1 - Promoter% - Locked_FDI_Govt%)`
   - `FFAV_20D = sum_20D(DELIV_QTY) / True_Float * 100%`.
4. **Composite Score & Exact 4-Quadrant Classification:**
   - `VPIN_FLOW_Z = 0.40 * Z_VPT + 0.35 * Z_Informed_Buy + 0.25 * Z_DELIV_PER`
   - `Q1_CONVICTION_ALPHA`: `PRISM >= 72` AND `VPIN_FLOW_Z >= +1.5`
   - `Q2_PATIENT_WATCHLIST`: `PRISM >= 72` AND `-1.0 < VPIN_FLOW_Z < +1.5`
   - `Q3_OPERATOR_TRAP`: `PRISM < 55` AND (`Volume_Z > +1.5` AND (`Z_VPT < 0` OR `DELIV_PER < 35%`))
   - `Q4_WEALTH_DESTROYER`: `PRISM < 55` AND `VPIN_FLOW_Z <= -1.0`
   - *(Neutral middle band `55 <= PRISM < 72` tagged `TRANSITION_NEUTRAL`.)*

---

## 4. Anti-AI-Slop Handcrafted UI/UX Engineering Mandate

Build a website that looks **manually typeset and engineered by a senior designer and buy-side analyst**, never like a default AI dashboard generator.

### Explicitly Banned Tropes
- NO neon purple, electric cyan, or rainbow dark-mode gradients.
- NO glassmorphism blur cards, glowing `box-shadow` halos, or pulsing status dots.
- NO repetitive grid of 4 identical SaaS KPI stat boxes with giant rounded corners (`border-radius: 20px`).
- NO Tailwind CDN utility soup or Bootstrap templates.
- NO emojis in navigation chrome, headers, or data table cells.
- NO generic Chart.js / Recharts default rainbow pies or curved area gradients.
- NO ES module `<script type="module">` imports that fail on local `file://` double-click — use ordered classic `<script defer src="js/...">` scripts bound cleanly to `window.PRISM`.

### Required Aesthetic: **Archival Institutional Broadsheet** (*Financial Times × Koyfin × Edward Tufte*)
- **Default Light Theme (`:root`):** Warm archival paper `#F5F2EB`, crisp inner sheet `#FDFCF9`, deep editorial ink `#141923`, muted slate `#555E6B`, crisp `1px` hairline borders `#DCD6CA`, strong rule `#2B313C`.
- **Desaturated Semantic Ink Colors:** Forest green `#14532D`, ochre `#9A5B13`, oxblood crimson `#991B1B`, archival navy `#1B365D`.
- **Optional Dark Theme (`[data-theme="dark"]`):** Matte charcoal desk `#12151B`, surface `#191D26`, ivory ink `#EAE6DD`, hairline `#2B313D` — zero neon glow.
- **Typography:**
  - Display / Dossier titles: `Newsreader` (serif fallback `Georgia, serif`)
  - UI & prose: `IBM Plex Sans` (system sans fallback)
  - All financial numbers, tickers, deltas, ratios: `IBM Plex Mono` with `font-variant-numeric: tabular-nums lining-nums` and right-aligned numerical columns.
- **Handcrafted CSS Architecture (`web/css/`):**
  - `tokens.css` — Color, type, spacing, hairline rule, transition, and radius tokens (sharp `2px–4px` archival corners).
  - `layout.css` — Editorial masthead (`56px`), asymmetric broadsheet grid (`290px` rail + fluid analytical canvas), responsive breakpoints (`<= 1120px`, `<= 768px`), and dedicated **`@media print` A4 Institutional IC Tear-Sheet** stylesheet (hides nav/modals, crisp black-and-navy print typography, clean page breaks).
  - `components.css` — Tactile segmented toggle (`[Reported Headline] ↔ [Real Cash Truth]`), editorial ledger tables with thin horizontal hairlines and subtle hover tint, forensic score bars, bordered uppercase ink stamps, slide-over Citation Drawer, Command-Palette modal, and CSV Portfolio X-Ray dropzone.

### Required Views & Bespoke Inline `<svg>` Modules (`web/js/`)
1. **Alpha Radar View (`renderQuadrantRadar`):** Interactive 4-Quadrant `PRISM × VPIN-FLOW` SVG scatter with dashed crosshair axes, subtle typographic quadrant labels, keyboard/hover tabular tooltip, click-to-open dossier, plus filterable ledger table.
2. **Company Dossier View:**
   - **Tactile Mechanical Toggle (`T` hotkey):** Flips every headline metric between `[Reported Headline]` and `[Real Cash Truth]`, displaying the exact optical-vs-cash delta and shifting the left dossier rule color.
   - **Dynamic Sector Unit-Economics Lens:** Automatically swaps between the 6-factor BFSI layout (`TMB`) and 7-detector Industrial/Service layout (`BLS`, `POLYCAB`, `DEEPAKNTR`, etc.), including the Capex-to-Revenue Runway bar.
   - **End-to-End Sankey Cash Flow Pipeline (`renderSankeyCashPipe`):** Bespoke cubic-Bezier SVG ribbons tracing ₹100 Revenue → Opex/EBITDA → PAT → Verified CFO (forest green) vs. Trapped Working Capital (ochre/crimson).
   - **2x2 Margin & Valuation Cycle Quadrant (`renderCycleQuadrant`):** 10Y OPM% percentile vs. 10Y EV/EBITDA (or P/B for BFSI) percentile with 3Y directional trail arrow.
   - **Ornstein-Uhlenbeck Monte Carlo Density Curve (`renderMonteCarloCurve`):** Smooth SVG density curve, shaded undervalued area right of `CMP`, vertical dashed pins for `P10`, `P50`, `P90`, and `CMP`.
   - **Concall `"Say-Do"` Ledger + Slide-Over Citation Drawer:** Clicking any guidance row slides open the right-hand evidentiary drawer showing verbatim transcript quote, speaker, quarter made, document title, and PDF page number.
   - **1-Click A4 Institutional IC Tear-Sheet Print:** Calls `window.print()` styled cleanly via `@media print`.
3. **Blowup Forensics View:** Side-by-side historical pre-crash autopsy cards showing exact early-warning quarter, lead time before public collapse, circuit-breaker veto triggered, and failed detectors.
4. **Portfolio CSV X-Ray View:** Client-side CSV parser (`ticker, weight` or `ticker, value`) + 1-click **"Load Sample Portfolio"** button computing weighted PRISM score, letter grade (`A–F`), trapped-cash exposure, and flagged holdings.
5. **Command Palette (`/` hotkey):** Fast keyboard ticker search across the loaded universe, falling back cleanly to the **Waitlist / Ticker Request form** for uncovered tickers.

---

## 5. Phased Execution Plan (Evenings 1–3)

### Evening 1 — Quantitative Engines & Dataset Hydration
1. Implement `router.py`, `forensics_indas.py`, `forensics_bfsi.py`, `valuation_stoch.py`, and `vpin_flow.py` with full numerical logic.
2. Implement `concall_nlp.py` (`PyMuPDF` + `Pydantic` + batch Gemini extractor).
3. Hydrate real filing inputs for the 34 live NSE tickers + 6 historical blowup backtests; emit `data/compiled/radar.json`, `stocks/{TICKER}.json`, and `blowups.json`.
4. Add unit tests under `tests/`:
   - All 6 historical blowups MUST score Red (`<= 45` or circuit-breaker triggered) in their pre-crash snapshot.
   - BFSI routing isolation test: `TMB` and `HDFCBANK` never invoke `EBITDA` or Beneish M-Score paths.
   - Ind-AS 116 lease adjustment & CWIP `<2Y` AQI correction test.
   - Split-invariance test proving Rupee `VPT` stays identical after a 5:1 stock split.

### Evening 2 — Handcrafted Terminal Wiring & QA
1. Wire `web/js/app.js` to load compiled JSON matrices (with graceful fallback to `specimen-data.js` when previewing locally via `file://`).
2. Manually audit 10–15 stocks across all 5 sector lenses against BSE XBRL filings and Annual Reports to eliminate false positives.
3. Verify keyboard shortcuts (`/`, `T`, `Esc`), theme persistence, and responsive layouts (`1440px`, `1024px`, `390px`).

### Evening 3 — Print Sheet, Daily Cron & ₹0 Deployment
1. Tune `@media print` A4 IC Tear-Sheet margins so every dossier prints cleanly onto 1–2 crisp sheets for CIO outreach emails.
2. Enable `.github/workflows/daily_eod_update.yml` (6:15 PM IST Mon–Fri).
3. Deploy `PRISM/web/` at ₹0 on `prism.mahimpatel.com` or `mahimpatel.com/prism`.

---

## 6. Verification Checklist (Must Pass Before Launch)

- [ ] `python3 -m py_compile engines/*.py` exits `0`.
- [ ] `pytest tests/` passes 100% (including all 6 blowup pre-crash Red flags + BFSI isolation + split-invariant `VPT`).
- [ ] JSON schemas validate via `Pydantic` across all 34 stocks and 6 blowups.
- [ ] Zero occurrences of `Buy`, `Sell`, `Hold`, or `Target Price` recommendation tags in UI copy.
- [ ] Zero live scraping calls during page load or search.
- [ ] `web/index.html` loads in `<250ms` via both `file://` and `http://localhost`, with zero console errors.
- [ ] Print preview renders a crisp, ad-free A4 Institutional IC Tear-Sheet.
- [ ] Disclaimer clearly visible on both screen footer and printed tear-sheet.
