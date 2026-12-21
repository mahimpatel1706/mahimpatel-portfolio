"""Organ 3: Expectations-Implied Reverse-DCF & Ornstein-Uhlenbeck Monte Carlo.

Replaces broken low-float NSE CAPM Beta with bottom-up Indian Cost of Equity
(Ke_IND), solves 10-year implied operating growth via Brent's root-finding, and
simulates 10,000 mean-reverting valuation paths outputting empirical
Prob(Undervalued %) instead of illegal single-point target prices.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

import numpy as np
from scipy.optimize import brentq

RF_INDIA_10Y_GSEC: float = 0.068
ERP_INDIA: float = 0.055
TERMINAL_GROWTH_NOMINAL_GDP: float = 0.055
EFFECTIVE_TAX_RATE: float = 0.252

DEFAULT_MC_PATHS: int = 10_000
DEFAULT_HORIZON_YEARS: int = 10
DEFAULT_CORR_RHO: float = 0.40
OU_THETA_MOAT: float = 0.20
OU_THETA_CYCLICAL: float = 0.45

ValuationModelType = Literal["FCFF_OU_MC", "RESIDUAL_INCOME_PB"]


@dataclass(frozen=True)
class KeComponents:
    """Bottom-up India Cost of Equity breakdown."""

    rf: float
    erp: float
    lambda_illiq: float
    lambda_forensic: float
    lambda_pledge: float

    @property
    def total(self) -> float:
        return self.rf + self.erp + self.lambda_illiq + self.lambda_forensic + self.lambda_pledge


@dataclass(frozen=True)
class StochasticValuationResult:
    """Complete Organ 3 empirical valuation output."""

    ticker: str
    model_type: ValuationModelType
    ke_ind: KeComponents
    wacc_ind: float
    g_implied_pct: float
    g_term_pct: float
    mc_p10: float
    mc_p50: float
    mc_p90: float
    prob_undervalued_pct: float
    ou_theta: float
    mc_paths: int


def compute_ke_india(
    prism_score: float,
    promoter_pledge_pct: float,
    amihud_illiquidity_penalty: float = 0.0,
) -> KeComponents:
    """Compute governance- and illiquidity-adjusted Indian Cost of Equity."""
    illiq = max(0.0, min(0.030, amihud_illiquidity_penalty))
    if prism_score >= 75.0:
        forensic = 0.0
    else:
        forensic = min(0.035, max(0.0, (75.0 - prism_score) / 35.0 * 0.035))
    pledge = min(0.025, max(0.0, (promoter_pledge_pct / 10.0) * 0.005))
    return KeComponents(
        rf=RF_INDIA_10Y_GSEC,
        erp=ERP_INDIA,
        lambda_illiq=round(illiq, 4),
        lambda_forensic=round(forensic, 4),
        lambda_pledge=round(pledge, 4),
    )


def compute_wacc_india(
    ke_total: float,
    market_cap_cr: float,
    total_debt_cr: float,
    cost_of_debt: float = 0.085,
    tax_rate: float = EFFECTIVE_TAX_RATE,
) -> float:
    """Compute market-value weighted WACC using bottom-up Ke_IND."""
    e = max(1.0, market_cap_cr)
    d = max(0.0, total_debt_cr)
    tot = e + d
    kd_after_tax = max(0.04, min(0.16, cost_of_debt)) * (1.0 - tax_rate)
    wacc = ke_total * (e / tot) + kd_after_tax * (d / tot)
    return round(max(0.085, min(0.24, wacc)), 4)


def _pv_fcff(
    g: float,
    fcff0_cr: float,
    wacc: float,
    g_term: float,
    horizon_years: int,
) -> float:
    years = np.arange(1, horizon_years + 1, dtype=float)
    cf = fcff0_cr * ((1.0 + g) ** years)
    disc = (1.0 + wacc) ** years
    tv = cf[-1] * (1.0 + g_term) / max(0.01, wacc - g_term)
    return float(np.sum(cf / disc) + tv / disc[-1])


def solve_reverse_dcf_growth(
    ev_current_cr: float,
    fcff0_cr: float,
    wacc: float,
    g_term: float = TERMINAL_GROWTH_NOMINAL_GDP,
    horizon_years: int = DEFAULT_HORIZON_YEARS,
    fallback_nopat_cr: float | None = None,
    sector_roic: float = 0.18,
) -> float:
    """Solve 10Y implied FCFF CAGR via ``scipy.optimize.brentq``.

    Includes negative-FCFF normalization fallback using 5Y median NOPAT minus
    maintenance reinvestment (`g_maint / sector_roic`).
    """
    eff_ev = max(1.0, ev_current_cr)
    eff_fcff0 = fcff0_cr
    if eff_fcff0 <= 0.0:
        nopat_base = fallback_nopat_cr if (fallback_nopat_cr and fallback_nopat_cr > 0) else eff_ev * 0.03
        reinv_rate = min(0.65, g_term / max(0.08, sector_roic))
        eff_fcff0 = max(1.0, nopat_base * (1.0 - reinv_rate))

    lo, hi = -0.25, 0.60
    f_lo = _pv_fcff(lo, eff_fcff0, wacc, g_term, horizon_years) - eff_ev
    f_hi = _pv_fcff(hi, eff_fcff0, wacc, g_term, horizon_years) - eff_ev

    if f_lo >= 0.0:
        return round(lo * 100.0, 1)
    if f_hi <= 0.0:
        return round(hi * 100.0, 1)

    g_star = brentq(
        lambda g: _pv_fcff(g, eff_fcff0, wacc, g_term, horizon_years) - eff_ev,
        lo,
        hi,
        xtol=1e-5,
    )
    return round(float(g_star) * 100.0, 1)


def run_ou_monte_carlo(
    ticker: str,
    ke_ind: KeComponents,
    sales0_cr: float,
    opm0: float,
    growth0: float,
    sector_median_opm: float,
    sales_to_capital: float,
    wacc: float,
    net_debt_cr: float,
    shares_cr: float,
    cmp_inr: float,
    ou_theta: float = OU_THETA_MOAT,
    g_implied_pct: float = 12.0,
    n_paths: int = DEFAULT_MC_PATHS,
    horizon_years: int = DEFAULT_HORIZON_YEARS,
    rho: float = DEFAULT_CORR_RHO,
    seed: int = 42,
) -> StochasticValuationResult:
    """Vectorized 10,000-path correlated Ornstein-Uhlenbeck Monte Carlo DCF."""
    rng = np.random.default_rng(seed)
    s0 = max(1.0, sales0_cr)
    sh = max(1e-4, shares_cr)
    stc = max(0.6, sales_to_capital)
    margin_base = max(0.02, min(0.55, opm0))
    mu_opm = max(0.04, min(0.45, sector_median_opm))
    g0 = max(-0.05, min(0.32, growth0))
    g_gdp = 0.095  # Long-run Indian nominal GDP anchor during explicit period
    g_term = TERMINAL_GROWTH_NOMINAL_GDP

    theta_g = 0.24
    sigma_opm = 0.018 + 0.03 * ou_theta
    sigma_g = 0.035

    # Cholesky factor for correlated margin/growth shocks
    chol_21 = rho
    chol_22 = float(np.sqrt(max(0.0, 1.0 - rho * rho)))

    sales = np.full(n_paths, s0, dtype=float)
    opm = np.full(n_paths, margin_base, dtype=float)
    g = np.full(n_paths, g0, dtype=float)
    pv_sum = np.zeros(n_paths, dtype=float)

    disc_factor = 1.0
    for _ in range(horizon_years):
        z1 = rng.standard_normal(n_paths)
        z2_ind = rng.standard_normal(n_paths)
        eps_m = z1
        eps_g = chol_21 * z1 + chol_22 * z2_ind

        opm = np.clip(opm + ou_theta * (mu_opm - opm) + sigma_opm * eps_m, 0.01, 0.55)
        g = np.clip(g + theta_g * (g_gdp - g) + sigma_g * eps_g, -0.15, 0.40)

        prev_sales = sales
        sales = prev_sales * (1.0 + g)
        nopat = sales * opm * (1.0 - EFFECTIVE_TAX_RATE)
        reinv = np.maximum(0.0, (sales - prev_sales) / stc)
        fcff = nopat - reinv

        disc_factor *= 1.0 + wacc
        pv_sum += fcff / disc_factor

    # Terminal value disciplined by sustainable ROIC/Reinvestment
    term_fcff = sales * np.clip(opm, 0.02, 0.45) * (1.0 - EFFECTIVE_TAX_RATE) * (1.0 + g_term)
    term_reinv_rate = min(0.55, g_term / 0.16)
    tv = term_fcff * (1.0 - term_reinv_rate) / max(0.025, wacc - g_term)
    ev_paths = pv_sum + tv / disc_factor
    eq_paths = np.maximum(0.0, ev_paths - net_debt_cr)
    per_share = eq_paths / sh

    p10, p50, p90 = np.percentile(per_share, [10, 50, 90])
    prob_uv = float(np.mean(per_share > cmp_inr) * 100.0)

    return StochasticValuationResult(
        ticker=ticker,
        model_type="FCFF_OU_MC",
        ke_ind=ke_ind,
        wacc_ind=wacc,
        g_implied_pct=round(g_implied_pct, 1),
        g_term_pct=round(g_term * 100.0, 1),
        mc_p10=round(float(p10), 0),
        mc_p50=round(float(p50), 0),
        mc_p90=round(float(p90), 0),
        prob_undervalued_pct=round(prob_uv, 1),
        ou_theta=ou_theta,
        mc_paths=n_paths,
    )


def run_bfsi_residual_income_mc(
    ticker: str,
    ke_ind: KeComponents,
    bvps: float,
    roe0: float,
    sector_median_roe: float,
    cmp_inr: float,
    ou_theta: float = 0.25,
    n_paths: int = DEFAULT_MC_PATHS,
    horizon_years: int = DEFAULT_HORIZON_YEARS,
    seed: int = 42,
) -> StochasticValuationResult:
    """10,000-path Residual Income / Excess-ROE Monte Carlo strictly for BFSI."""
    ke = ke_ind.total
    rng = np.random.default_rng(seed)
    b0 = max(1.0, bvps)
    r0 = max(0.02, min(0.32, roe0))
    mu_r = max(0.06, min(0.24, sector_median_roe))
    g_term = TERMINAL_GROWTH_NOMINAL_GDP

    # Reverse-implied sustainable ROE/growth approximation
    def _ri_price(g_val: float) -> float:
        b = b0
        pv = b0
        d = 1.0
        for _ in range(horizon_years):
            ri = b * (r0 - ke)
            d *= 1.0 + ke
            pv += ri / d
            b *= 1.0 + g_val
        tv_ri = b * (r0 - ke) * (1.0 + g_term) / max(0.02, ke - g_term)
        return float(pv + tv_ri / d)

    try:
        if _ri_price(-0.05) >= cmp_inr:
            g_imp = -5.0
        elif _ri_price(0.35) <= cmp_inr:
            g_imp = 35.0
        else:
            g_imp = float(brentq(lambda g: _ri_price(g) - cmp_inr, -0.05, 0.35)) * 100.0
    except ValueError:
        g_imp = 9.0

    # Vectorized OU ROE paths
    bv = np.full(n_paths, b0, dtype=float)
    roe = np.full(n_paths, r0, dtype=float)
    pv_ri = np.zeros(n_paths, dtype=float)
    payout = 0.22
    disc = 1.0
    for _ in range(horizon_years):
        eps = rng.standard_normal(n_paths)
        roe = np.clip(roe + ou_theta * (mu_r - roe) + 0.018 * eps, 0.02, 0.34)
        ri = bv * (roe - ke)
        disc *= 1.0 + ke
        pv_ri += ri / disc
        bv = bv * (1.0 + np.clip(roe * (1.0 - payout), 0.03, 0.22))

    tv_ri = bv * (roe - ke) * (1.0 + g_term) / max(0.025, ke - g_term)
    per_share = np.maximum(0.0, b0 + pv_ri + tv_ri / disc)

    p10, p50, p90 = np.percentile(per_share, [10, 50, 90])
    prob_uv = float(np.mean(per_share > cmp_inr) * 100.0)

    return StochasticValuationResult(
        ticker=ticker,
        model_type="RESIDUAL_INCOME_PB",
        ke_ind=ke_ind,
        wacc_ind=round(ke, 4),
        g_implied_pct=round(g_imp, 1),
        g_term_pct=round(g_term * 100.0, 1),
        mc_p10=round(float(p10), 0),
        mc_p50=round(float(p50), 0),
        mc_p90=round(float(p90), 0),
        prob_undervalued_pct=round(prob_uv, 1),
        ou_theta=ou_theta,
        mc_paths=n_paths,
    )
