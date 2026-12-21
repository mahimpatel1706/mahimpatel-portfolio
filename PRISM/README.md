# PRISM — See Through the Numbers

**Consumer Brand:** `PRISM` (`Prism Equity` / `Prism Research` · proposed future entity: *Prism Equity Analytics Pvt. Ltd.*)  
**Product Philosophy:** *"Forensics as the Airbag, Compounding as the Car."*  
**Version:** `v1.0` — ₹0 Static-Matrix Beta & Architectural Blueprint

---

## 1. What PRISM Is

Just as an optical prism splits uniform white light into its true spectrum, **PRISM** splits a listed Indian company's headline numbers into five verifiable dimensions:

1. **Real Cash vs. Paper Profit** (Ind-AS adjusted cash conversion & forensic integrity)
2. **Management Guidance vs. Actual Delivery** (Citation-backed concall `"Say-Do"` ledger)
3. **Sector-Specific Unit Economics** (Dynamic KPI lenses instead of one generic spreadsheet)
4. **Stochastic Intrinsic Value Distribution** (Expectations-implied Reverse-DCF + 10,000-path Ornstein-Uhlenbeck Monte Carlo)
5. **Institutional Accumulation vs. Operator Churn** (Split-invariant NSE EOD ticket-size & delivery tomography)

### The 5-Second Hook
On generic screeners (Screener.in, Moneycontrol, Tickertape), a genuine long-term compounder and an earnings-manipulating smallcap look **identical on Page 1**: both can display `+35% Sales Growth · 25% ROCE · 12x P/E` while unpaid receivables, aged CWIP, or related-party loans sit buried on Page 185 of the Annual Report. **PRISM puts the cash-flow truth one toggle away.**

### Dual Strategic Purpose
- **Buy-Side Research Flagship:** Pairs with `Sundial` (NSE derivatives microstructure) on `mahimpatel.com` to generate crisp, 1-page A4 Institutional IC Tear-Sheets for cold outreach to PMS, AIF, and family-office CIOs.
- **Scalable FinTech Prototype (₹0 Validation):** Built on a pre-computed static-matrix architecture with zero fragile live web scrapers so real investor demand (ticker requests, CSV portfolio X-rays, B2B design-partner calls) can be validated before paying for commercial vendor feeds.

---

## 2. Two Non-Negotiable Architectural Laws

1. **Law 1 — Consolidated vs. Standalone Reconciliation:**  
   Primary forensics run on **Consolidated** statements while simultaneously computing `Consolidated - Standalone`. When `(Consolidated PAT - Standalone PAT) > 40% of PAT` alongside near-zero subsidiary cash tax paid, PRISM raises a **Subsidiary Opacity Flag** (catching offshore/unlisted profit parking).
2. **Law 2 — Hard Sector Routing (`engines/router.py`):**  
   `EBITDA`, `Working Capital`, `Debt/Equity`, and `Beneish M-Score` are **never** computed on Banks or NBFCs. `router.py` detects `Sector ∈ {BANK, NBFC}` and routes directly to `forensics_bfsi.py` and the **Residual Income / Justified P/B** valuation branch.

---

## 3. The 4 Quantitative-Fundamental Engines

| Engine | Module | Core Responsibility | Key Output |
| :--- | :--- | :--- | :--- |
| **Organ 1A** | [forensics_indas.py](engines/forensics_indas.py) | Non-financial Ind-AS forensic suite: `IND-M-Score` (CWIP `<2Y` capex adjustment, Ind-AS 116 lease deduction from CFO, CTPR gate on SGI), 7 detectors, weighted base (`30/25/20/25`), and 3 hard circuit-breaker vetoes | `0–100` PRISM Score (`Trust Score = 300 + 6 × PRISM`) |
| **Organ 1B** | [forensics_bfsi.py](engines/forensics_bfsi.py) | Dedicated 6-factor Bank & NBFC balance-sheet audit: `PCR` vs. slippage delta, Asset Quality Iceberg, secured vs. unsecured mix, CASA/LDR health, `EBLR/MCLR/Fixed` ALM sensitivity, and CET-1 / RoA compounding | `0–100` BFSI Integrity Score & Rate-Cut NIM impact |
| **Organ 2** | [concall_nlp.py](engines/concall_nlp.py) | `PyMuPDF` transcript split (opening remarks vs. Q&A), strict `Pydantic` `GuidanceClaim` schema requiring exact `verbatim_quote` + `page_number`, deterministic `Say-Do` scoring, CARO 2020 parser, and Core Operating PBT decoder | `0–100` Say-Do Score, Citation Ledger, CARO flags |
| **Organ 3** | [valuation_stoch.py](engines/valuation_stoch.py) | Bottom-up `Ke_IND` (replacing broken low-float NSE CAPM Beta), `scipy.optimize.brentq` Reverse-DCF (with negative-FCFF normalization & BFSI Residual Income override), and 10,000-path Ornstein-Uhlenbeck Monte Carlo DCF | `g_implied`, `P10 / P50 / P90`, `Prob(Undervalued %)` |
| **Organ 4** | [vpin_flow.py](engines/vpin_flow.py) | Split-invariant Rupee `VPT = TOTTRDVAL / TOTALTRADES` 60D MAD Robust Z-Score, Student-`t` (`ν=4`) BVC-VPIN delivery imbalance, 20D Free-Float Absorption Velocity (`FFAV`), and 4-Quadrant Alpha Matrix | `Q1 Conviction`, `Q2 Watchlist`, `Q3 Operator Trap`, `Q4 Destroyer` |

---

## 4. Version 1 Scope (₹0 Static-Matrix Beta)

- **34 Curated NSE Stocks across 5 Sector Lenses:**
  1. `BFSI` (Banks & NBFCs — e.g., `TMB`, plus quality/high-beta peers)
  2. `CAPGOODS_EMS` (Capital Goods, Cables, Defense & EMS)
  3. `CHEMICALS_MFG` (Specialty Chemicals & Manufacturing)
  4. `HOSPITALS` (Hospitals & Healthcare Providers)
  5. `CONSUMER_PLATFORMS` (Consumer Retail, QSR & Digital Platforms — e.g., `BLS`)
- **6 Historical Indian Blowup Backtests:** Pre-crash forensic snapshots verifying early Red-flag detection on **Satyam (FY08)**, **DHFL (FY18)**, **Yes Bank (FY18–19)**, **Manpasand Beverages (FY17–18)**, **Brightcom Group (FY22)**, and **Gensol (FY24–25)**.
- **Daily EOD Automation:** GitHub Actions cron at `6:15 PM IST` fetching official public NSE Equity Bhavcopy & MTO delivery archives to refresh `vpin_flow` matrices and `radar.json` at ₹0 server cost.
- **Demand Validation Hook:** Searching any ticker outside the 34-stock beta universe opens a clean waitlist/ticker-request modal to capture real investor demand prior to Nifty 500 expansion.

---

## 5. Folder Structure

```text
PRISM/
├── README.md                     # Project overview and quickstart
├── PRISM_V1_MASTER_PROMPT.md     # Complete copy-paste Version 1 build prompt
├── docs/
│   └── methodology.md            # Architectural laws, 6 CIO defenses, SEBI checklist
├── data/
│   ├── raw/                      # Local dropzone for NSE CSVs, XBRL XMLs, concall PDFs
│   ├── compiled/stocks/          # Pre-computed fast JSON matrices (radar.json, {TICKER}.json)
│   └── sector_benchmarks.json    # Initial 10Y Indian sector median calibration baselines
├── engines/
│   ├── __init__.py
│   ├── router.py                 # Law 2: BFSI vs. Non-Financial routing
│   ├── forensics_indas.py        # Organ 1A: IND-M-Score & 7 detectors + veto caps
│   ├── forensics_bfsi.py         # Organ 1B: 6-factor Bank & NBFC audit
│   ├── concall_nlp.py            # Organ 2: Verbatim Say-Do, CARO 2020 & Core PBT
│   ├── valuation_stoch.py        # Organ 3: Ke_IND, brentq Reverse-DCF & OU Monte Carlo
│   └── vpin_flow.py              # Organ 4: Rupee VPT, BVC-VPIN, FFAV & 4-Quadrant Radar
├── web/
│   ├── index.html                # Handcrafted editorial institutional shell (zero frameworks)
│   ├── assets/
│   │   ├── prism-logo.svg        # Minimalist vector optical prism emblem & favicon
│   │   └── prism-logo.png        # High-res Swiss-editorial PRISM brand mark
│   ├── css/
│   │   ├── tokens.css            # Archival Ivory & Obsidian Desk design tokens
│   │   ├── layout.css            # Asymmetric broadsheet grid & @media print A4 IC sheet
│   │   └── components.css        # Toggle, KPI stacks, ledgers, SVG frames, drawers & modals
│   └── js/
│       ├── specimen-data.js      # Explicitly flagged 7-record preview across all 5 sector lenses
│       ├── charts.js             # Bespoke inline SVG renderers (anti-collision geometry)
│       └── app.js                # State, keyboard hotkeys, CSV X-Ray, Print & Citation drawer
└── .github/
    └── workflows/                # Future 6:15 PM IST NSE Bhavcopy/MTO cron workflow
```

---

## 6. Regulatory & Defamation Safeguards

- **Not Investment Advice:** Strictly positioned as a **Financial Data, Ratio, and Corporate Filing Analytics Tool** under SEBI (Research Analysts) Regulations, 2014 — **zero** `Buy`, `Sell`, `Hold`, `Accumulate`, or single Target Price outputs anywhere in the API or UI. Valuation outputs strictly express empirical probabilities (`Prob(Undervalued %)`).
- **Neutral Forensic Language:** Outputs describe mathematical disclosures (*"Elevated Accrual Indicator"*, *"Receivable Elasticity Exceeds Threshold"*), never accusations of fraud.
- **No Fragile Scraping:** Runs on deterministic static CSVs (NSE Bhavcopy/MTO), structured BSE XBRL XML filings, and user/batch-supplied PDFs.

---

## 7. Running PRISM v1.0 Locally (Live Hydrated Matrix)

**Live Status:** Hydrated across **34 live NSE `EQ` tickers** (65 trailing official NSE BhavCopy/MTO sessions + consolidated financials) and **6 historical Indian blowup backtests**, compiled into `data/compiled/` and `web/js/compiled-data.js`.

### Preview the Web Terminal
The [web/index.html](web/index.html) interface uses pure semantic HTML5, handcrafted CSS, and classic deferred ES6 JavaScript (zero build step, works via both `file://` double-click and `http://localhost`):

```bash
python3 -m http.server 8080 --directory "/Users/mahim/Downloads/Portfolio Website/PRISM/web"
```

Open `http://localhost:8080`.  
**Shortcuts:** `/` opens Ticker Command Palette · `T` flips `[What Management Reports] ↔ [The Real Cash Truth]` · `Esc` closes drawers/modals.

### Rebuild Data Matrices, Refresh Daily EOD & Run Tests

```bash
cd "/Users/mahim/Downloads/Portfolio Website/PRISM"
python3 -m engines.build_v1                 # Full 34-stock + 6-blowup compile
python3 -m engines.vpin_flow --update-all   # Refresh latest NSE EOD BhavCopy/MTO flow
pytest -v tests                             # Run full quantitative & SEBI compliance suite
```
