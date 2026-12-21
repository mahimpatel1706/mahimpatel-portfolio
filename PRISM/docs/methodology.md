# PRISM Methodology, CIO Defenses & Compliance Handbook

This document records the core architectural laws, domain-expert answers to tough institutional buy-side questions, and the SEBI / defamation safeguards governing **PRISM v1**.

---

## 1. Two Non-Negotiable Architectural Laws

### Law 1 — Consolidated vs. Standalone Reconciliation
Always compute headline forensic checks on **Consolidated** statements, **while simultaneously comparing Consolidated vs. Standalone**.
- **Why:** Historical Indian blowups (e.g., Brightcom Group, Cox & Kings) showed modest standalone Indian operations while the bulk of disputed profits and cash balances sat inside unaudited overseas subsidiaries.
- **Trigger:** When `(Consolidated PAT − Standalone PAT) / Consolidated PAT > 40%` (with positive Consolidated PAT) **and** subsidiary cash taxes paid are near zero (`< 5%`), PRISM flags a **Subsidiary Opacity Warning**.

### Law 2 — Hard Sector Routing (`engines/router.py`)
Never run `EBITDA`, `Working Capital`, `Debt/Equity`, or `Beneish M-Score` on Banks or NBFCs (`TMB`, `HDFCBANK`, `BAJFINANCE`, etc.).
- **Why:** For lenders, deposits and borrowings are raw material—not corporate leverage.
- **Trigger:** `Sector ∈ {BFSI}` routes exclusively to `forensics_bfsi.py` (6-Factor Balance-Sheet Audit) and the **Residual Income / Justified P/B** valuation branch in `valuation_stoch.py`.

---

## 2. The 6 Tough CIO Interrogation Questions & Exact Defenses

Use these six answers when demoing PRISM to a PMS/AIF CIO, Research Head, or institutional allocator:

### Q1. *"A fast-growing B2B EPC or Defense company naturally has 140 receivable days and negative FCF during growth. Won't PRISM wrongly penalize it?"*
> **Defense:** No. PRISM never penalizes absolute high debtor days in isolation. It tracks **Receivable Elasticity (`DSRI`, ΔDSO relative to Sales Growth)**, **Debtor Aging > 6 months**, and **3-Year Cumulative `CFO/EBITDA` normalized against sector medians**. If a defense supplier historically runs 130 debtor days with PSU counterparties and holds at 132 days while paying full Cash Taxes (`CTPR ≥ 0.9`), it stays clean. Red flags fire only when debtor days expand *faster* than revenue alongside weak cash tax confirmation.

### Q2. *"Ind-AS 116 made every retail and hospital chain's CFO and EBITDA jump artificially after FY20. Did you account for that?"*
> **Defense:** Yes. Under Ind-AS 116, store and hospital lease rentals shifted out of Opex into Financing Cash Outflows (*Payment of Lease Liabilities*). In `forensics_indas.py`, we compute **Lease-Adjusted CFO** by deducting principal and interest lease payments from reported CFO before calculating `CFO/EBITDA` and `FCFF`, ensuring asset-lease-heavy retailers and hospitals receive zero artificial cash-conversion credit.

### Q3. *"Why use Ornstein-Uhlenbeck mean reversion in your Monte Carlo DCF instead of a standard random-walk growth simulation?"*
> **Defense:** Geometric Brownian Motion lets operating margins drift unchecked to 60% or −20%. In competitive capitalism, operating margins and `ROIC` experience gravity toward the sector median (`μ_sector`). Ornstein-Uhlenbeck adds the explicit mean-reverting drift term `θ(μ − M_t)` (`θ = 0.20` for moats, `0.45` for cyclicals), preventing PRISM from overvaluing chemical or commodity names at cyclical peak margins.

### Q4. *"Can't a stock split or bonus issue break your NSE Ticket-Size Tomography?"*
> **Defense:** Raw `Quantity-Per-Trade` (`Shares / Trades`) breaks on splits and share-price rallies. PRISM uses **Rupee Value-Per-Trade (`VPT = TOTTRDVAL / TOTALTRADES`)**, which is mathematically invariant to stock splits and bonus issues, then standardizes it via a **60-day Median-Absolute-Deviation (MAD) Robust Z-Score** so isolated block deals cannot distort the rolling baseline.

### Q5. *"What if an LLM hallucinates a management guidance number from an earnings concall?"*
> **Defense:** The LLM **never** scores management and **never** writes free-form verdicts. It populates a strict `Pydantic` `GuidanceClaim` JSON schema requiring the **exact verbatim quote and PDF page number**. Deterministic Python code compares the extracted numeric range against actual reported financial tables. Any analyst can click a row in the `"Say-Do"` ledger to open the Citation Drawer and verify the exact sentence in two seconds.

### Q6. *"Why didn't you use textbook CAPM Beta for Cost of Equity?"*
> **Defense:** On the NSE, illiquid operator-cornered smallcaps with 75% promoter holding often display lower statistical covariance with Nifty 50 (`β ≈ 0.4`) than HDFC Bank—which ironically rewards risky illiquid names with a *lower* discount rate. PRISM replaces CAPM Beta with a bottom-up Indian hurdle rate (`Ke_IND`) combining the 10Y G-Sec yield (`6.8%`), India ERP (`5.5%`), Amihud illiquidity premium, forensic accrual penalty, and promoter pledge penalty.

---

## 3. SEBI Compliance & Defamation Checklist

- [ ] **Classification:** Strictly framed as a *Financial Data, Ratio, and Corporate Filing Analytics Tool* (no SEBI RA registration triggered in data-tool mode).
- [ ] **Prohibited Terms:** Zero `Buy`, `Sell`, `Hold`, `Accumulate`, `Strong Buy`, or single-point `Target Price` outputs.
- [ ] **Valuation Framing:** Output empirical distribution bands (`P10 / P50 / P90`) and `Probability of Undervaluation (%)` under stated `WACC_IND` and `OU` assumptions.
- [ ] **Evidentiary Neutrality:** Every red/amber badge reports a transparent mathematical condition alongside its threshold and filing source—never accuses management or auditors of fraud.
- [ ] **Data Provenance:** Only public statutory disclosures (BSE XBRL, Annual Reports, Concall transcripts) and public NSE EOD archives are used in v1; no commercial vendor redistribution until an authorized license is signed (Accord / Dion / Capitaline).
- [ ] **Disclaimer Visibility:** Displayed persistently in the web footer and printed on every A4 IC Tear-Sheet PDF.

---

## 4. Stage Roadmap Beyond v1

| Stage | Target Scope | Data & Infra Posture |
| :--- | :--- | :--- |
| **v1.0 (Current)** | 34 live NSE stocks + 6 blowup backtests + daily EOD `VPIN-FLOW` | ₹0 static JSON + GitHub Actions cron + schema preview UI |
| **v1.5 (Pilot)** | Nifty 200–500 automated XBRL + batch concall PDF extraction | Paid Gemini Batch API + EODHD Fundamentals + VPS/Supabase (~₹7k–₹9.5k/mo) |
| **v2.0 (Commercial)** | Full Indian universe, Portfolio Alerts, B2B PMS/RIA Desk Seats | Authorized redistributor feed + Pvt. Ltd. + IIMA Ventures / IFSCA PoC grant |
