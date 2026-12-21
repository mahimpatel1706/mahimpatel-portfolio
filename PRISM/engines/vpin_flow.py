"""Organ 4: NSE Cash-Equity Institutional Order-Flow Engine (VPIN-FLOW).

Fetches official public NSE EOD Equity Bhavcopy + MTO delivery archives
(`https://nsearchives.nseindia.com`), caches daily filtered extracts, and
computes:
- Split-invariant Rupee Value-Per-Trade (VPT = TtlTrfVal / TtlNbOfTxsExctd)
- 60-day MAD Robust Z-Score (1.4826 * MAD, outlier/block-deal resistant)
- Student-t (df=4) Bulk Volume Classification (BVC-VPIN) on delivery volume
- 20-day True Unpledged Free-Float Absorption Velocity (FFAV)
- 4-Quadrant Alpha Matrix classification
"""

from __future__ import annotations

import argparse
import io
import json
import zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Literal

import numpy as np
import pandas as pd
import requests
from scipy.stats import t as student_t

Quadrant = Literal[
    "Q1_CONVICTION_ALPHA",
    "Q2_PATIENT_WATCHLIST",
    "Q3_OPERATOR_TRAP",
    "Q4_WEALTH_DESTROYER",
    "TRANSITION_NEUTRAL",
]

MAD_NORMAL_CONSISTENCY: float = 1.4826
BVC_STUDENT_T_DF: int = 4

W_Z_VPT: float = 0.40
W_Z_INFORMED_BUY: float = 0.35
W_Z_DELIV_PER: float = 0.25

_NSE_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
    ),
    "Accept": "*/*",
}


@dataclass(frozen=True)
class VpinFlowSummary:
    """Compact daily microstructure output for radar and stock dossiers."""

    ticker: str
    trade_date: str
    cmp_inr: float
    day_change_pct: float
    vpt_inr: float
    z_vpt_60d: float
    deliv_per_20d: float
    z_deliv_per: float
    net_informed_buy_20d: float
    z_informed_buy: float
    ffav_20d_pct: float
    volume_z: float
    intraday_range_compression: float
    vpin_flow_z: float
    quadrant: Quadrant
    signal_note: str


def compute_rupee_vpt(tot_trd_val_inr: float, total_trades: int) -> float:
    """Compute split- and bonus-invariant Rupee Value-Per-Trade."""
    if total_trades <= 0:
        raise ValueError("total_trades must be positive")
    return tot_trd_val_inr / float(total_trades)


def robust_mad_zscore(series: np.ndarray, current_val: float) -> float:
    """Compute Median-Absolute-Deviation (MAD) Robust Z-score."""
    arr = np.asarray(series, dtype=float)
    arr = arr[np.isfinite(arr)]
    if arr.size < 5:
        return 0.0
    med = float(np.median(arr))
    mad = float(np.median(np.abs(arr - med)))
    scale = MAD_NORMAL_CONSISTENCY * mad
    if scale < 1e-9:
        return 0.0
    return float(np.clip((current_val - med) / scale, -4.0, 4.0))


def compute_composite_vpin_z(
    z_vpt: float, z_informed_buy: float, z_deliv_per: float
) -> float:
    """Weighted institutional accumulation composite Z-score."""
    return round(
        W_Z_VPT * z_vpt + W_Z_INFORMED_BUY * z_informed_buy + W_Z_DELIV_PER * z_deliv_per,
        2,
    )


def classify_quadrant(
    prism_score: float,
    vpin_flow_z: float,
    volume_z: float = 0.0,
    z_vpt: float = 0.0,
    deliv_per: float = 50.0,
) -> Quadrant:
    """Assign ticker to the PRISM x VPIN-FLOW 4-Quadrant Alpha Matrix."""
    if prism_score >= 72.0:
        if vpin_flow_z >= 1.5:
            return "Q1_CONVICTION_ALPHA"
        if vpin_flow_z > -1.0:
            return "Q2_PATIENT_WATCHLIST"
        return "TRANSITION_NEUTRAL"

    if prism_score < 55.0:
        if volume_z > 1.5 and (z_vpt < 0.0 or deliv_per < 35.0):
            return "Q3_OPERATOR_TRAP"
        if vpin_flow_z <= -1.0:
            return "Q4_WEALTH_DESTROYER"
        return "TRANSITION_NEUTRAL"

    return "TRANSITION_NEUTRAL"


def _fetch_single_nse_day(
    trade_dt: date,
    ticker_set: set[str],
    cache_dir: Path,
) -> pd.DataFrame | None:
    """Download (or load cached) merged BhavCopy + MTO extract for one trade date."""
    ymd = trade_dt.strftime("%Y%m%d")
    dmy = trade_dt.strftime("%d%m%Y")
    cache_file = cache_dir / f"nse_{ymd}.csv"
    if cache_file.exists():
        df_c = pd.read_csv(cache_file)
        return df_c if len(df_c) else None

    bhav_url = f"https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_{ymd}_F_0000.csv.zip"
    mto_url = f"https://nsearchives.nseindia.com/archives/equities/mto/MTO_{dmy}.DAT"

    try:
        r_bhav = requests.get(bhav_url, headers=_NSE_HEADERS, timeout=10)
        if r_bhav.status_code != 200 or len(r_bhav.content) < 1000:
            return None
        with zipfile.ZipFile(io.BytesIO(r_bhav.content)) as zf:
            bhav = pd.read_csv(zf.open(zf.namelist()[0]))
        bhav = bhav[(bhav["SctySrs"] == "EQ") & (bhav["TckrSymb"].isin(ticker_set))].copy()
        if bhav.empty:
            return None

        deliv_map: dict[str, tuple[float, float]] = {}
        r_mto = requests.get(mto_url, headers=_NSE_HEADERS, timeout=10)
        if r_mto.status_code == 200:
            for line in r_mto.text.splitlines():
                if not line.startswith("20,"):
                    continue
                parts = line.split(",")
                if len(parts) >= 7 and parts[3].strip() == "EQ":
                    sym = parts[2].strip()
                    if sym in ticker_set:
                        try:
                            deliv_map[sym] = (float(parts[5]), float(parts[6]))
                        except ValueError:
                            continue

        rows = []
        for _, row in bhav.iterrows():
            sym = str(row["TckrSymb"])
            qty = float(row["TtlTradgVol"])
            d_qty, d_per = deliv_map.get(sym, (qty * 0.50, 50.0))
            rows.append(
                {
                    "trade_date": trade_dt.isoformat(),
                    "ticker": sym,
                    "open": float(row["OpnPric"]),
                    "high": float(row["HghPric"]),
                    "low": float(row["LwPric"]),
                    "close": float(row["ClsPric"]),
                    "prev_close": float(row["PrvsClsgPric"]),
                    "volume": qty,
                    "turnover": float(row["TtlTrfVal"]),
                    "trades": max(1, int(row["TtlNbOfTxsExctd"])),
                    "deliv_qty": d_qty,
                    "deliv_per": d_per,
                }
            )
        out = pd.DataFrame(rows)
        cache_dir.mkdir(parents=True, exist_ok=True)
        out.to_csv(cache_file, index=False)
        return out
    except Exception:
        return None


def fetch_nse_eod_history(
    tickers: list[str],
    n_sessions: int = 65,
    cache_dir: Path | None = None,
    end_date: date | None = None,
    max_workers: int = 8,
) -> pd.DataFrame:
    """Fetch last ~n_sessions trading days of official NSE BhavCopy + MTO data."""
    cdir = cache_dir or (Path(__file__).resolve().parent.parent / "data" / "raw" / "nse_cache")
    cdir.mkdir(parents=True, exist_ok=True)
    ticker_set = set(tickers)
    ref_end = end_date or date.today()

    candidate_days: list[date] = []
    cur = ref_end
    while len(candidate_days) < int(n_sessions * 1.48):
        if cur.weekday() < 5:  # Mon-Fri
            candidate_days.append(cur)
        cur -= timedelta(days=1)

    frames: list[pd.DataFrame] = []
    with ThreadPoolExecutor(max_workers=max_workers) as pool:
        futs = {pool.submit(_fetch_single_nse_day, d, ticker_set, cdir): d for d in candidate_days}
        for fut in as_completed(futs):
            res = fut.result()
            if res is not None and not res.empty:
                frames.append(res)

    if not frames:
        return pd.DataFrame()
    full = pd.concat(frames, ignore_index=True)
    full = full.sort_values(["ticker", "trade_date"]).reset_index(drop=True)
    # Trim to latest n_sessions unique trading dates
    dates = sorted(full["trade_date"].unique())[-n_sessions:]
    return full[full["trade_date"].isin(dates)].reset_index(drop=True)


def compute_vpin_flow_for_series(
    df_ticker: pd.DataFrame,
    ticker: str,
    total_shares: float,
    promoter_pct: float,
    locked_pct: float,
    prism_score: float,
) -> VpinFlowSummary:
    """Compute Rupee VPT, BVC-VPIN, FFAV, and quadrant for one NSE equity."""
    df = df_ticker.sort_values("trade_date").reset_index(drop=True)
    if df.empty:
        raise ValueError(f"Empty NSE EOD series for {ticker}")

    vpt_arr = df["turnover"].to_numpy(dtype=float) / np.maximum(1.0, df["trades"].to_numpy(dtype=float))
    deliv_per_arr = df["deliv_per"].to_numpy(dtype=float)
    deliv_qty_arr = df["deliv_qty"].to_numpy(dtype=float)
    vol_arr = df["volume"].to_numpy(dtype=float)
    close_arr = df["close"].to_numpy(dtype=float)
    prev_arr = df["prev_close"].to_numpy(dtype=float)
    dp_arr = close_arr - prev_arr

    # Student-t (df=4) Bulk Volume Classification on delivery volume
    roll_sigma = pd.Series(dp_arr).rolling(20, min_periods=5).std().fillna(np.std(dp_arr) + 1e-6).to_numpy()
    norm_dp = dp_arr / np.maximum(1e-6, roll_sigma)
    buy_prob = student_t.cdf(norm_dp, df=BVC_STUDENT_T_DF)
    v_buy = deliv_qty_arr * buy_prob
    v_sell = deliv_qty_arr - v_buy
    imb_daily = np.where(deliv_qty_arr > 0, (v_buy - v_sell) / deliv_qty_arr, 0.0)

    # 20D trailing windows
    imb_20d_series = (
        pd.Series(v_buy - v_sell).rolling(20, min_periods=5).sum()
        / pd.Series(deliv_qty_arr).rolling(20, min_periods=5).sum().replace(0, np.nan)
    ).fillna(0.0).to_numpy()

    last_vpt = float(np.mean(vpt_arr[-5:])) if len(vpt_arr) >= 5 else float(vpt_arr[-1])
    last_deliv_per_20d = float(np.mean(deliv_per_arr[-20:])) if len(deliv_per_arr) >= 20 else float(np.mean(deliv_per_arr))
    last_imb_20d = float(imb_20d_series[-1])

    z_vpt = robust_mad_zscore(vpt_arr[-60:], last_vpt)
    z_deliv = robust_mad_zscore(deliv_per_arr[-60:], last_deliv_per_20d)
    z_imb = robust_mad_zscore(imb_daily[-60:], last_imb_20d)
    vol_z = robust_mad_zscore(vol_arr[-60:], float(np.mean(vol_arr[-5:])))

    vpin_z = compute_composite_vpin_z(z_vpt, z_imb, z_deliv)

    # True unpledged non-promoter free float absorption velocity (20D)
    float_frac = max(0.08, 1.0 - (promoter_pct + locked_pct) / 100.0)
    true_float_shares = max(1.0, total_shares * float_frac)
    ffav_20d = float(np.sum(deliv_qty_arr[-20:]) / true_float_shares * 100.0)

    # Intraday range compression (latest 5D mean range / 60D median range)
    ranges = (df["high"].to_numpy(dtype=float) - df["low"].to_numpy(dtype=float)) / np.maximum(1.0, close_arr)
    med_rng = max(1e-4, float(np.median(ranges[-60:])))
    compression = float(np.mean(ranges[-5:]) / med_rng)

    quad = classify_quadrant(
        prism_score=prism_score,
        vpin_flow_z=vpin_z,
        volume_z=vol_z,
        z_vpt=z_vpt,
        deliv_per=last_deliv_per_20d,
    )

    last_row = df.iloc[-1]
    day_chg = (float(last_row["close"]) - float(last_row["prev_close"])) / max(1e-6, float(last_row["prev_close"])) * 100.0

    if quad == "Q1_CONVICTION_ALPHA":
        note = "High forensic integrity paired with elevated Rupee VPT and institutional delivery absorption."
    elif quad == "Q2_PATIENT_WATCHLIST":
        note = "Clean balance sheet; institutional ticket-size flow remains neutral below the +1.5σ trigger."
    elif quad == "Q3_OPERATOR_TRAP":
        note = "Weak forensic score coupled with speculative churn / low ticket size."
    elif quad == "Q4_WEALTH_DESTROYER":
        note = "Deteriorating fundamentals accompanied by negative institutional delivery imbalance."
    elif vpin_z >= 1.5:
        note = "Active institutional delivery flow detected; monitor forensic items before conviction."
    elif vpin_z <= -1.0:
        note = "Negative 20D informed delivery imbalance; neutral forensic band."
    else:
        note = "Balanced delivery & ticket-size flow in neutral transition band."

    return VpinFlowSummary(
        ticker=ticker,
        trade_date=str(last_row["trade_date"]),
        cmp_inr=round(float(last_row["close"]), 2),
        day_change_pct=round(day_chg, 2),
        vpt_inr=round(last_vpt, 0),
        z_vpt_60d=round(z_vpt, 2),
        deliv_per_20d=round(last_deliv_per_20d, 1),
        z_deliv_per=round(z_deliv, 2),
        net_informed_buy_20d=round(last_imb_20d, 2),
        z_informed_buy=round(z_imb, 2),
        ffav_20d_pct=round(ffav_20d, 2),
        volume_z=round(vol_z, 2),
        intraday_range_compression=round(compression, 2),
        vpin_flow_z=vpin_z,
        quadrant=quad,
        signal_note=note,
    )


def update_all_from_nse_eod(n_sessions: int = 65) -> None:
    """Refresh daily VPIN-FLOW metrics across all compiled v1 live stocks."""
    from .universe import UNIVERSE

    root = Path(__file__).resolve().parent.parent
    stocks_dir = root / "data" / "compiled" / "stocks"
    radar_path = root / "data" / "compiled" / "radar.json"
    if not radar_path.exists():
        raise FileNotFoundError("Run `python3 -m engines.build_v1` first to initialize compiled JSON matrices.")

    tickers = [m.ticker for m in UNIVERSE]
    eod_df = fetch_nse_eod_history(tickers, n_sessions=n_sessions)
    if eod_df.empty:
        print("No NSE EOD sessions fetched (holiday or offline). Skipping update.")
        return

    radar = json.loads(radar_path.read_text())
    latest_dt = str(eod_df["trade_date"].max())
    updated = 0

    for meta in UNIVERSE:
        p = stocks_dir / f"{meta.ticker}.json"
        if not p.exists():
            continue
        sub = eod_df[eod_df["ticker"] == meta.ticker]
        if sub.empty:
            continue
        rec = json.loads(p.read_text())
        mcap_cr = float(rec["identity"]["market_cap_cr"])
        last_close = float(sub.sort_values("trade_date").iloc[-1]["close"])
        total_shares = max(1.0, (mcap_cr * 1e7) / max(1.0, last_close))
        vf = compute_vpin_flow_for_series(
            sub, meta.ticker, total_shares, meta.promoter_pct, meta.locked_fdi_govt_pct, float(rec["scoring"]["prism_score"])
        )
        rec["identity"]["cmp"] = vf.cmp_inr
        rec["identity"]["day_change_pct"] = vf.day_change_pct
        rec["identity"]["as_of_date"] = vf.trade_date
        rec["scoring"]["vpin_z"] = vf.vpin_flow_z
        rec["scoring"]["quadrant"] = vf.quadrant
        rec["vpin_flow"] = {
            "vpin_z": vf.vpin_flow_z,
            "vpt_inr": vf.vpt_inr,
            "z_vpt_60d": vf.z_vpt_60d,
            "deliv_per_20d": vf.deliv_per_20d,
            "z_deliv_per": vf.z_deliv_per,
            "informed_buy_20d": vf.net_informed_buy_20d,
            "ffav_20d_pct": vf.ffav_20d_pct,
            "intraday_range_compression": f"{vf.intraday_range_compression:.2f}×",
            "signal_note": vf.signal_note,
        }
        p.write_text(json.dumps(rec, indent=2))
        for item in radar["items"]:
            if item["ticker"] == meta.ticker:
                item["cmp"] = vf.cmp_inr
                item["vpin_z"] = vf.vpin_flow_z
                item["quadrant"] = vf.quadrant
                break
        updated += 1

    radar["as_of_date"] = latest_dt
    radar_path.write_text(json.dumps(radar, indent=2))
    print(f"Updated VPIN-FLOW for {updated} tickers (as_of={latest_dt}).")

    # Rebuild browser bundle so static web/index.html stays synced
    from .build_v1 import write_browser_bundle

    write_browser_bundle(root)


def main() -> None:
    parser = argparse.ArgumentParser(description="PRISM NSE EOD VPIN-FLOW updater")
    parser.add_argument("--update-all", action="store_true", help="Refresh all 34 live stocks from NSE EOD archives")
    parser.add_argument("--sessions", type=int, default=65, help="Trailing trading sessions to inspect")
    args = parser.parse_args()
    if args.update_all:
        update_all_from_nse_eod(n_sessions=args.sessions)


if __name__ == "__main__":
    main()
