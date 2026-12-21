/* ==========================================================================
   PRISM v1 — Handcrafted Application Controller
   Classic deferred ES6 script bound cleanly to window.PRISM (file:// safe)
   ========================================================================== */

(function () {
  "use strict";

  const PRISM = window.PRISM;
  const ALL_STOCKS = PRISM.STOCKS || [];
  const LIVE_STOCKS = PRISM.LIVE_STOCKS || ALL_STOCKS.filter((s) => !s.is_blowup);
  const BLOWUPS = PRISM.BLOWUPS || [];

  const state = {
    view: "radar",
    activeTicker: (LIVE_STOCKS.find((s) => s.identity.ticker === "BLS") || LIVE_STOCKS[0] || ALL_STOCKS[0]).identity.ticker,
    truthMode: "reported", // "reported" | "cash_truth"
    lensFilter: "ALL",
    theme: localStorage.getItem("prism_theme") || "light"
  };

  function byTicker(ticker) {
    return ALL_STOCKS.find((s) => s.identity.ticker === ticker) || LIVE_STOCKS[0] || ALL_STOCKS[0];
  }

  function filteredLiveStocks() {
    return state.lensFilter === "ALL"
      ? LIVE_STOCKS
      : LIVE_STOCKS.filter((s) => s.identity.sector_lens === state.lensFilter);
  }

  function syncLensChips() {
    document.querySelectorAll("#rail-lens-filters .chip-btn, #radar-lens-filters .chip-btn").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.lens === state.lensFilter ? "true" : "false");
    });
  }

  function scoreTone(score) {
    if (score >= 72) return "green";
    if (score >= 55) return "amber";
    return "red";
  }

  function statusTone(st) {
    if (st === "GREEN" || st === "BEAT" || st === "MET") return "green";
    if (st === "AMBER" || st === "PARTIAL") return "amber";
    if (st === "NAVY") return "navy";
    return "red";
  }

  /* ------------------------------------------------------------------------
     Theme & View Switching
     ------------------------------------------------------------------------ */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const btn = document.getElementById("btn-theme-toggle");
    if (btn) btn.textContent = state.theme === "dark" ? "Paper Theme" : "Ink Theme";
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    localStorage.setItem("prism_theme", state.theme);
    applyTheme();
  }

  function setView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.setAttribute("aria-selected", btn.dataset.view === viewName ? "true" : "false");
    });
    document.querySelectorAll(".view-panel").forEach((sec) => {
      sec.classList.toggle("is-active", sec.id === "view-" + viewName);
    });
    if (viewName === "radar") renderRadarView();
    if (viewName === "dossier") renderDossier();
    if (viewName === "blowups") renderBlowups();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function setTruthMode(mode) {
    state.truthMode = mode;
    document.body.setAttribute("data-truth-mode", mode);
    if (state.view === "dossier") renderDossier();
  }

  function toggleTruthMode() {
    setTruthMode(state.truthMode === "reported" ? "cash_truth" : "reported");
  }

  function selectTicker(ticker, switchToDossier) {
    state.activeTicker = ticker;
    renderRail();
    if (switchToDossier) {
      setView("dossier");
    } else if (state.view === "dossier") {
      renderDossier();
    } else if (state.view === "radar") {
      renderRadarView();
    }
  }

  /* ------------------------------------------------------------------------
     Left Coverage Index Rail
     ------------------------------------------------------------------------ */
  function renderRail() {
    const filtered = filteredLiveStocks();

    const list = document.getElementById("rail-list");
    const count = document.getElementById("rail-count");
    count.textContent = `${filtered.length} ${filtered.length === 1 ? "name" : "names"}`;

    list.innerHTML = filtered.map((s) => {
      const tone = scoreTone(s.scoring.prism_score);
      const qm = PRISM.QUADRANT_META[s.scoring.quadrant] || { short: "NEUTRAL" };
      const isActive = s.identity.ticker === state.activeTicker;
      return `
        <li class="rail-item">
          <button class="rail-btn" type="button" data-ticker="${s.identity.ticker}" aria-current="${isActive}">
            <span class="rail-ticker">${s.identity.ticker}</span>
            <span class="rail-score tone-${tone}">${s.scoring.prism_score}</span>
            <span class="rail-name">${s.identity.name}</span>
            <span class="rail-quad">${qm.short}</span>
          </button>
        </li>
      `;
    }).join("");

    list.querySelectorAll(".rail-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectTicker(btn.dataset.ticker, true));
    });
  }

  /* ------------------------------------------------------------------------
     View 1: Alpha Radar
     ------------------------------------------------------------------------ */
  function renderRadarView() {
    const universe = filteredLiveStocks();
    const mount = document.getElementById("radar-chart-mount");
    PRISM.charts.renderQuadrantRadar(mount, universe, state.activeTicker, (t) => selectTicker(t, true));

    const sorted = [...universe].sort((a, b) => b.scoring.prism_score - a.scoring.prism_score);
    const metaEl = document.getElementById("radar-table-meta");
    if (metaEl) metaEl.textContent = `${sorted.length} NSE live stocks · Sorted by PRISM Score`;
    const tbody = document.getElementById("radar-ledger-body");
    tbody.innerHTML = sorted.map((s) => {
      const qm = PRISM.QUADRANT_META[s.scoring.quadrant] || { label: s.scoring.quadrant, short: "NEUTRAL", tone: "navy" };
      const sTone = scoreTone(s.scoring.prism_score);
      const lens = PRISM.LENS_LABELS[s.identity.sector_lens] || s.identity.sector_lens;
      return `
        <tr class="is-clickable" data-ticker="${s.identity.ticker}">
          <td>
            <strong class="mono">${s.identity.ticker}</strong>
            <span class="row-sub">${s.identity.name}</span>
          </td>
          <td>${lens}</td>
          <td class="num">${s.identity.cmp.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
          <td class="num">
            <div class="mini-bar-wrap">
              <div class="mini-bar"><span style="width:${s.scoring.prism_score}%; background:var(--ink-${sTone === "amber" ? "ochre" : sTone === "red" ? "crimson" : sTone});"></span></div>
              <strong class="tone-${sTone}">${s.scoring.prism_score}</strong>
            </div>
          </td>
          <td class="num">${s.scoring.trust_score}</td>
          <td class="num ${s.scoring.vpin_z >= 1.5 ? "tone-green" : s.scoring.vpin_z <= -1 ? "tone-red" : ""}">${s.scoring.vpin_z > 0 ? "+" : ""}${s.scoring.vpin_z.toFixed(2)}σ</td>
          <td class="num">${s.concall_say_do.say_do_score}</td>
          <td class="num">${s.valuation.prob_undervalued_pct.toFixed(1)}%</td>
          <td><span class="stamp ${qm.tone}">${qm.short}</span></td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll("tr").forEach((tr) => {
      tr.addEventListener("click", () => selectTicker(tr.dataset.ticker, true));
    });
  }

  /* ------------------------------------------------------------------------
     View 2: Company Dossier
     ------------------------------------------------------------------------ */
  function renderDossier() {
    const s = byTicker(state.activeTicker);
    const id = s.identity;
    const sc = s.scoring;
    const qm = PRISM.QUADRANT_META[sc.quadrant] || { label: sc.quadrant, short: "NEUTRAL", tone: "navy" };
    const sTone = scoreTone(sc.prism_score);
    const isCash = state.truthMode === "cash_truth";
    const metrics = isCash ? s.headline_vs_cash.cash_truth : s.headline_vs_cash.reported;

    // Print meta
    const printMeta = document.getElementById("print-meta");
    if (printMeta) {
      printMeta.textContent = `${id.ticker} · ${id.filing_period} · ${isCash ? "REAL CASH TRUTH" : "REPORTED HEADLINE"} · ANALYTICS ONLY`;
    }

    // Header Card
    const headerCard = document.getElementById("dossier-header-card");
    const vetoHtml = sc.circuit_breakers.length
      ? `<div class="veto-banner"><strong>Circuit-Breaker Veto</strong> ${sc.circuit_breakers.join(" · ")}</div>`
      : "";

    headerCard.innerHTML = `
      <div class="dossier-head">
        <div>
          <div class="dossier-title-row">
            <span class="dossier-ticker">${id.exchange}: ${id.ticker}</span>
            <h1 class="dossier-name">${id.name}</h1>
          </div>
          <div class="dossier-meta">
            <span>Lens: <strong>${PRISM.LENS_LABELS[id.sector_lens] || id.sector_lens}</strong></span>
            <span>CMP: <strong class="mono">₹${id.cmp.toLocaleString("en-IN")}</strong> (${id.day_change_pct >= 0 ? "+" : ""}${id.day_change_pct.toFixed(1)}%)</span>
            <span>MCap: <strong class="mono">₹${id.market_cap_cr.toLocaleString("en-IN")} Cr</strong></span>
            <span>Filing: <strong class="mono">${id.filing_period}</strong></span>
            <span class="stamp ${qm.tone}">${qm.label}</span>
          </div>
        </div>
        <div class="score-rack" aria-label="Composite scores">
          <div class="score-cell">
            <span class="sc-label">PRISM Score</span>
            <span class="sc-val tone-${sTone}">${sc.prism_score}</span>
            <span class="sc-sub">Trust ${sc.trust_score}/900</span>
          </div>
          <div class="score-cell">
            <span class="sc-label">VPIN-FLOW</span>
            <span class="sc-val ${sc.vpin_z >= 1.5 ? "tone-green" : sc.vpin_z <= -1 ? "tone-red" : "tone-navy"}">${sc.vpin_z > 0 ? "+" : ""}${sc.vpin_z.toFixed(2)}σ</span>
            <span class="sc-sub">20D Deliv ${s.vpin_flow.deliv_per_20d.toFixed(1)}%</span>
          </div>
          <div class="score-cell">
            <span class="sc-label">Prob &lt; IV</span>
            <span class="sc-val tone-navy">${s.valuation.prob_undervalued_pct.toFixed(0)}%</span>
            <span class="sc-sub">OU 10k paths</span>
          </div>
        </div>
      </div>

      <div class="truth-bar">
        <div class="segmented-toggle" role="group" aria-label="Toggle headline vs cash truth">
          <span class="seg-thumb" aria-hidden="true"></span>
          <button type="button" data-mode="reported" aria-pressed="${!isCash}">What Management Reports</button>
          <button type="button" data-mode="cash_truth" aria-pressed="${isCash}">The Real Cash Truth</button>
        </div>
        <div class="mono" style="font-size: var(--text-xs); color: var(--ink-muted);">
          Active lens: <strong style="color: var(--mode-accent);">${isCash ? "ADJUSTED CASH REALITY" : "HEADLINE REPORTED"}</strong> · Press <span class="kbd">T</span> to flip
        </div>
      </div>

      <div class="metric-ledger">
        ${metrics.map((m) => `
          <div class="metric-slot">
            <span class="ms-label">${m.label}</span>
            <span class="ms-value">${m.value}</span>
            <span class="ms-delta">${m.delta}</span>
          </div>
        `).join("")}
      </div>
      ${vetoHtml}
    `;

    headerCard.querySelectorAll(".segmented-toggle button").forEach((b) => {
      b.addEventListener("click", () => setTruthMode(b.dataset.mode));
    });

    // Forensics Card
    const fCard = document.getElementById("dossier-forensics-card");
    const fHeading = id.is_bfsi
      ? "Organ 1B · 6-Factor BFSI Balance-Sheet Audit"
      : `Organ 1A · 7-Detector Ind-AS Audit (IND-M: ${sc.ind_m_score !== null ? sc.ind_m_score.toFixed(2) : "N/A"})`;

    fCard.innerHTML = `
      <div class="card-kicker">
        <div class="kicker-row">
          <h3>${fHeading}</h3>
          <span class="meta-tag">${id.is_bfsi ? "Law 2 BFSI" : "30/25/20/25"}</span>
        </div>
        <div class="kicker-sub">${id.is_bfsi ? "EBITDA & Beneish M-Score disabled for Banks/NBFCs" : "Ind-AS adjusted forensic indicators & veto gates"}</div>
      </div>
      <div class="table-wrap">
        <table class="ledger">
          <thead>
            <tr>
              <th>Indicator</th>
              <th class="num">Observed</th>
              <th class="num">Cutoff</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${s.forensics.detectors.map((d) => `
              <tr>
                <td>
                  <strong>${d.label}</strong>
                  <span class="row-sub">${d.formula_note} · Analog: ${d.blowup_analog}</span>
                </td>
                <td class="num" style="white-space:nowrap;">${d.value_display}</td>
                <td class="num" style="white-space:nowrap;">${d.threshold_display}</td>
                <td><span class="stamp ${statusTone(d.status)}">${d.status}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <p class="card-footnote">
        <strong>Consolidation / Routing Note:</strong> ${s.forensics.conso_standalone_note}
      </p>
    `;

    // Sector Lens Card — Crisp Horizontal Hairline KPI Stack (zero cramped wrapping)
    const lCard = document.getElementById("dossier-lens-card");
    const lensData = s.sector_lens_data;
    const runway = lensData.capex_runway;
    const runwayHtml = runway ? `
      <div class="runway-box">
        <div style="display:flex; justify-content:space-between; font-size:var(--text-xs); font-weight:600; gap:8px;">
          <span>Capex-to-Revenue Runway</span>
          <span class="mono">${runway.utilization_pct}% Util · ${runway.asset_turnover}× Turns</span>
        </div>
        <div class="runway-bar-track" aria-hidden="true">
          <div class="runway-bar-current" style="width:${Math.min(100, Math.round((runway.current_rev_cr / runway.potential_rev_cr) * 100))}%"></div>
        </div>
        <div class="runway-legend">
          <span>Now: ₹${runway.current_rev_cr.toLocaleString("en-IN")} Cr</span>
          <span>Post-CWIP: ₹${runway.potential_rev_cr.toLocaleString("en-IN")} Cr</span>
        </div>
        <p style="margin-top:6px; font-size:var(--text-xs); color:var(--ink-muted); line-height:1.4;">${runway.commissioning_note}</p>
      </div>
    ` : "";

    lCard.innerHTML = `
      <div class="card-kicker">
        <div class="kicker-row">
          <h3>${lensData.lens_title}</h3>
          <span class="meta-tag">${PRISM.LENS_LABELS[id.sector_lens] || "Sector Lens"}</span>
        </div>
        <div class="kicker-sub">Auto-routed unit economics &amp; operating leverage checks</div>
      </div>
      <ul class="kpi-stack">
        ${lensData.kpis.map((k) => `
          <li class="kpi-row">
            <div class="kpi-row-top">
              <span class="kpi-label">${k.label}</span>
              <span class="kpi-val-group">
                <span class="kpi-value">${k.value}</span>
                <span class="stamp ${statusTone(k.status)}">${k.status}</span>
              </span>
            </div>
            <div class="kpi-row-sub">
              <span>${k.note}</span>
              <span class="kpi-ref">Ref: ${k.benchmark}</span>
            </div>
          </li>
        `).join("")}
      </ul>
      ${runwayHtml}
    `;

    // Sankey Chart (dynamic BFSI vs Non-Financial titles and labels)
    document.getElementById("sankey-title").textContent = id.is_bfsi
      ? "BFSI Income-to-Earnings Pipeline"
      : "End-to-End Cash Pipeline";
    document.getElementById("sankey-meta").textContent = s.sankey_flow.basis_label;
    PRISM.charts.renderSankeyCashPipe(document.getElementById("sankey-chart-mount"), s.sankey_flow, id.is_bfsi);
    document.getElementById("sankey-caption").textContent = s.sankey_flow.caption;

    // Cycle Quadrant
    document.getElementById("cycle-meta").textContent = `${s.cycle_quadrant.x_label} vs. ${s.cycle_quadrant.y_label}`;
    PRISM.charts.renderCycleQuadrant(document.getElementById("cycle-chart-mount"), s.cycle_quadrant);
    document.getElementById("cycle-caption").textContent = s.cycle_quadrant.verdict;

    // Monte Carlo Valuation
    const val = s.valuation;
    const ke = val.ke_components;
    document.getElementById("mc-title").textContent = val.model_type === "RESIDUAL_INCOME_PB"
      ? "Residual Income / Justified P/B Density"
      : "Ornstein-Uhlenbeck DCF Density";
    document.getElementById("mc-tag").textContent = `OU 10k · θ=${val.ou_theta}`;
    document.getElementById("mc-meta").textContent = `Ke_IND ${val.ke_ind_pct.toFixed(1)}% · WACC ${val.wacc_pct.toFixed(1)}% · g_term ${val.g_term_pct.toFixed(1)}%`;
    PRISM.charts.renderMonteCarloCurve(document.getElementById("mc-chart-mount"), val);
    document.getElementById("mc-caption").innerHTML = `
      <span><strong class="tone-green">Shaded Prob(IV &gt; CMP): ${val.prob_undervalued_pct.toFixed(1)}%</strong> · Implied g ${val.g_implied_pct.toFixed(1)}% vs 5Y Hist ${val.g_hist_5y_pct.toFixed(1)}%</span>
      <span class="mono">Rf ${ke.rf}% + ERP ${ke.erp}% + Illiq ${ke.illiq}% + For ${ke.forensic}% + Pledge ${ke.pledge}%</span>
    `;

    // VPIN-FLOW Card
    const vf = s.vpin_flow;
    const vCard = document.getElementById("dossier-vpin-card");
    vCard.innerHTML = `
      <div class="card-kicker">
        <div class="kicker-row">
          <h3>Organ 4 · NSE Delivery Tomography</h3>
          <span class="meta-tag">6:15 PM EOD</span>
        </div>
        <div class="kicker-sub">Split-invariant Rupee VPT &amp; BVC-VPIN order flow</div>
      </div>
      <div class="table-wrap">
        <table class="ledger">
          <tbody>
            <tr><td>Rupee Value-Per-Trade (VPT)</td><td class="num">₹${vf.vpt_inr.toLocaleString("en-IN")}</td></tr>
            <tr><td>60D MAD Robust Z-Score (VPT)</td><td class="num ${vf.z_vpt_60d >= 1.5 ? "tone-green" : vf.z_vpt_60d < 0 ? "tone-red" : ""}">${vf.z_vpt_60d > 0 ? "+" : ""}${vf.z_vpt_60d.toFixed(2)}σ</td></tr>
            <tr><td>20D Demat Delivery %</td><td class="num">${vf.deliv_per_20d.toFixed(1)}%</td></tr>
            <tr><td>BVC-VPIN Informed Buy Imb.</td><td class="num">${vf.informed_buy_20d > 0 ? "+" : ""}${vf.informed_buy_20d.toFixed(2)}</td></tr>
            <tr><td>20D Unpledged Float Absorbed</td><td class="num">${vf.ffav_20d_pct.toFixed(1)}%</td></tr>
            <tr><td>Intraday Range Compression</td><td class="num">${vf.intraday_range_compression}</td></tr>
          </tbody>
        </table>
      </div>
      <p class="card-footnote">${vf.signal_note}</p>
    `;

    // Concall Say-Do Ledger
    const sd = s.concall_say_do;
    const sdCard = document.getElementById("dossier-saydo-card");
    sdCard.innerHTML = `
      <div class="card-kicker">
        <div class="kicker-row">
          <h3>Organ 2 · Management Concall "Say-Do" Ledger</h3>
          <span class="meta-tag">Say-Do ${sd.say_do_score}/100</span>
        </div>
        <div class="kicker-sub">Strict Pydantic quote extraction verified deterministically against reported actuals</div>
      </div>
      <div class="saydo-summary">
        <span>Say-Do Score: <strong>${sd.say_do_score} / 100</strong></span>
        <span>Core Operating PBT YoY: <strong>${sd.core_pbt_yoy_pct >= 0 ? "+" : ""}${sd.core_pbt_yoy_pct.toFixed(1)}%</strong></span>
        <span>Headline PAT YoY: <strong>${sd.headline_pat_yoy_pct >= 0 ? "+" : ""}${sd.headline_pat_yoy_pct.toFixed(1)}%</strong></span>
        ${sd.optical_beat_flag ? `<span class="stamp red">Optical Beat Flag</span>` : `<span class="stamp green">Core Aligned</span>`}
      </div>
      <div class="table-wrap">
        <table class="ledger">
          <thead>
            <tr>
              <th>Quarter</th>
              <th>Metric</th>
              <th>Guided Target</th>
              <th>Actual Outcome</th>
              <th>Status</th>
              <th class="num">Citation</th>
            </tr>
          </thead>
          <tbody>
            ${sd.claims.map((c) => `
              <tr class="is-clickable" data-claim-id="${c.id}">
                <td class="mono">${c.quarter_made}</td>
                <td>${c.metric_type.replace(/_/g, " ")}</td>
                <td>${c.target_display}</td>
                <td>${c.actual_display}</td>
                <td><span class="stamp ${statusTone(c.status)}">${c.status.replace("_", " ")} (${c.score_impact})</span></td>
                <td class="num"><span class="tone-navy mono">p.${c.pdf_page} →</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <p class="card-footnote">
        <strong>CARO 2020 / Audit Note:</strong> ${sd.caro_flags.join(" · ")} Click any claim row to inspect the verbatim transcript excerpt and PDF page reference.
      </p>
    `;

    sdCard.querySelectorAll("tr[data-claim-id]").forEach((tr) => {
      tr.addEventListener("click", () => {
        const claim = sd.claims.find((c) => c.id === tr.dataset.claimId);
        if (claim) openCitationDrawer(id.ticker, claim);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Slide-Over Citation Drawer
     ------------------------------------------------------------------------ */
  function openCitationDrawer(ticker, claim) {
    document.getElementById("drawer-title").textContent = `${ticker} · ${claim.quarter_made} Guidance`;
    document.getElementById("drawer-body").innerHTML = `
      <div>
        <span class="stamp ${statusTone(claim.status)}">${claim.status.replace("_", " ")} · ${claim.score_impact} pts</span>
      </div>
      <blockquote class="verbatim-block">“${claim.verbatim_quote}”</blockquote>
      <div class="cite-meta-grid">
        <div><span class="ms-label" style="display:block;color:var(--ink-muted);">Speaker</span><strong>${claim.speaker}</strong></div>
        <div><span class="ms-label" style="display:block;color:var(--ink-muted);">PDF Page</span><strong class="mono">Page ${claim.pdf_page}</strong></div>
        <div><span class="ms-label" style="display:block;color:var(--ink-muted);">Guided Target</span><strong>${claim.target_display}</strong></div>
        <div><span class="ms-label" style="display:block;color:var(--ink-muted);">Actual Delivered</span><strong>${claim.actual_display}</strong></div>
      </div>
      <div style="font-size: var(--text-xs); color: var(--ink-muted);">
        <strong>Source Document:</strong> <span class="mono">${claim.document_name}</span><br>
        <strong>Audit Discipline:</strong> LLM extracts strict <code>Pydantic</code> JSON quote + page citation only; deterministic Python grades target vs. reported financial tables.
      </div>
    `;
    document.getElementById("drawer-backdrop").classList.add("is-open");
    document.getElementById("citation-drawer").classList.add("is-open");
    document.getElementById("citation-drawer").setAttribute("aria-hidden", "false");
  }

  function closeCitationDrawer() {
    document.getElementById("drawer-backdrop").classList.remove("is-open");
    document.getElementById("citation-drawer").classList.remove("is-open");
    document.getElementById("citation-drawer").setAttribute("aria-hidden", "true");
  }

  /* ------------------------------------------------------------------------
     View 3: Blowup Forensics
     ------------------------------------------------------------------------ */
  function renderBlowups() {
    const grid = document.getElementById("blowup-grid");
    grid.innerHTML = BLOWUPS.map((b) => `
      <article class="blowup-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
          <div>
            <div class="mono" style="font-size:var(--text-xs); color:var(--ink-muted);">${b.period}</div>
            <h3 style="font-family:var(--font-serif); font-size:var(--text-lg); margin-top:2px;">${b.name}</h3>
          </div>
          <span class="stamp red">PRISM ${b.prism_score}/100</span>
        </div>
        <div class="blowup-stats">
          <div><span class="bs-k">Lead Time</span><span class="bs-v">${b.lead_time}</span></div>
          <div><span class="bs-k">Drawdown</span><span class="bs-v tone-red">${b.drawdown}</span></div>
          <div><span class="bs-k">Trust Score</span><span class="bs-v">${Math.round(300 + 6 * b.prism_score)}</span></div>
        </div>
        <p style="font-size:var(--text-xs); color:var(--ink-secondary);"><strong>Veto Triggered:</strong> ${b.veto}</p>
        <p style="font-size:var(--text-sm); color:var(--ink-secondary);">${b.signature}</p>
        ${b.dossier_link
          ? `<div><button class="btn-tool" type="button" data-open-blowup="${b.dossier_link}">Inspect Full Backtest Dossier →</button></div>`
          : `<div class="mono" style="font-size:0.68rem; color:var(--ink-faint);">Full JSON hydrated during Evening 1 backtest pipeline</div>`
        }
      </article>
    `).join("");

    grid.querySelectorAll("[data-open-blowup]").forEach((btn) => {
      btn.addEventListener("click", () => selectTicker(btn.dataset.openBlowup, true));
    });
  }

  /* ------------------------------------------------------------------------
     View 4: Client-Side CSV Portfolio X-Ray
     ------------------------------------------------------------------------ */
  function letterGrade(score) {
    if (score >= 82) return { g: "A", tone: "green" };
    if (score >= 70) return { g: "B", tone: "green" };
    if (score >= 58) return { g: "C", tone: "amber" };
    if (score >= 45) return { g: "D", tone: "amber" };
    return { g: "F", tone: "red" };
  }

  function analyzeHoldingsRows(rows) {
    const clean = rows
      .map((r) => ({ ticker: String(r.ticker || "").trim().toUpperCase(), weight: parseFloat(r.weight) }))
      .filter((r) => r.ticker && Number.isFinite(r.weight) && r.weight > 0);

    const out = document.getElementById("xray-result-card");
    if (!clean.length) {
      out.style.display = "block";
      out.innerHTML = `<p style="color:var(--ink-crimson);">No valid rows found. Expected CSV header: <code>ticker,weight</code> (or <code>ticker,value</code>).</p>`;
      return;
    }

    const totalW = clean.reduce((a, b) => a + b.weight, 0);
    let coveredW = 0;
    let weightedSum = 0;

    const evaluated = clean.map((r) => {
      const sharePct = (r.weight / totalW) * 100;
      const match = ALL_STOCKS.find((s) => s.identity.ticker === r.ticker);
      if (match) {
        coveredW += r.weight;
        weightedSum += match.scoring.prism_score * r.weight;
      }
      return { ...r, sharePct, match };
    });

    const avgScore = coveredW > 0 ? weightedSum / coveredW : 0;
    const gr = letterGrade(avgScore);
    const flagged = evaluated.filter((e) => e.match && e.match.scoring.prism_score < 55);

    out.style.display = "block";
    out.innerHTML = `
      <div class="card-kicker">
        <h3>Portfolio Forensic Grade Report</h3>
        <span class="meta">Coverage: ${((coveredW / totalW) * 100).toFixed(0)}% in preview universe</span>
      </div>
      <div style="display:flex; align-items:center; gap:var(--sp-5); flex-wrap:wrap; margin-bottom:var(--sp-5);">
        <div class="grade-seal tone-${gr.tone}">${gr.g}</div>
        <div>
          <div class="mono" style="font-size:var(--text-lg); font-weight:600;">Weighted PRISM Score: ${avgScore.toFixed(1)} / 100</div>
          <div style="font-size:var(--text-xs); color:var(--ink-muted);">
            Trust equivalent: ${Math.round(300 + 6 * avgScore)} / 900 · ${flagged.length} red-flag holding(s) detected in preview subset.
          </div>
        </div>
      </div>
      <div class="table-wrap">
        <table class="ledger">
          <thead>
            <tr>
              <th>Ticker</th>
              <th class="num">Portfolio Wt</th>
              <th class="num">PRISM</th>
              <th class="num">VPIN Z</th>
              <th>Diagnostic</th>
            </tr>
          </thead>
          <tbody>
            ${evaluated.map((e) => {
              if (!e.match) {
                return `<tr><td class="mono">${e.ticker}</td><td class="num">${e.sharePct.toFixed(1)}%</td><td class="num">—</td><td class="num">—</td><td><span class="stamp navy">Outside Preview</span></td></tr>`;
              }
              const t = scoreTone(e.match.scoring.prism_score);
              return `
                <tr class="is-clickable" data-ticker="${e.match.identity.ticker}">
                  <td class="mono"><strong>${e.ticker}</strong></td>
                  <td class="num">${e.sharePct.toFixed(1)}%</td>
                  <td class="num tone-${t}"><strong>${e.match.scoring.prism_score}</strong></td>
                  <td class="num">${e.match.scoring.vpin_z > 0 ? "+" : ""}${e.match.scoring.vpin_z.toFixed(2)}σ</td>
                  <td><span class="stamp ${t}">${e.match.scoring.status_band}</span></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;

    out.querySelectorAll("tr[data-ticker]").forEach((tr) => {
      tr.addEventListener("click", () => selectTicker(tr.dataset.ticker, true));
    });
  }

  function parseCsvText(text) {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return [];
    const startIdx = /^[a-z_]+,/i.test(lines[0]) && isNaN(parseFloat(lines[0].split(",")[1])) ? 1 : 0;
    return lines.slice(startIdx).map((line) => {
      const parts = line.split(",");
      return { ticker: parts[0], weight: parts[1] };
    });
  }

  /* ------------------------------------------------------------------------
     Command Palette Search & Demand-Validation Waitlist
     ------------------------------------------------------------------------ */
  function openPalette() {
    const bd = document.getElementById("palette-backdrop");
    const input = document.getElementById("palette-input");
    bd.classList.add("is-open");
    bd.setAttribute("aria-hidden", "false");
    input.value = "";
    renderPaletteResults("");
    setTimeout(() => input.focus(), 20);
  }

  function closePalette() {
    const bd = document.getElementById("palette-backdrop");
    bd.classList.remove("is-open");
    bd.setAttribute("aria-hidden", "true");
  }

  function renderPaletteResults(query) {
    const q = query.trim().toLowerCase();
    const matches = ALL_STOCKS.filter((s) =>
      s.identity.ticker.toLowerCase().includes(q) || s.identity.name.toLowerCase().includes(q)
    );

    const ul = document.getElementById("palette-results");
    const wl = document.getElementById("palette-waitlist");
    document.getElementById("waitlist-feedback").textContent = "";

    if (matches.length) {
      wl.style.display = "none";
      ul.innerHTML = matches.map((s) => `
        <li>
          <button type="button" data-ticker="${s.identity.ticker}">
            <span><strong class="mono">${s.identity.ticker}</strong> &nbsp; ${s.identity.name}</span>
            <span class="mono tone-${scoreTone(s.scoring.prism_score)}">${s.scoring.prism_score}/100</span>
          </button>
        </li>
      `).join("");
      ul.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          closePalette();
          selectTicker(b.dataset.ticker, true);
        });
      });
    } else {
      ul.innerHTML = "";
      wl.style.display = "flex";
      document.getElementById("waitlist-ticker-label").textContent = query.trim().toUpperCase() || "TICKER";
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    applyTheme();
    const stripTxt = document.getElementById("status-strip-text");
    const stripMeta = document.getElementById("status-strip-meta");
    if (stripTxt && !PRISM.SPECIMEN_SCHEMA_PREVIEW) {
      stripTxt.innerHTML = `<strong>PRISM v1.0 Live Matrix</strong> — ${PRISM.DATA_PROVENANCE || "NSE EOD BhavCopy/MTO + Consolidated Financials"}.`;
    }
    if (stripMeta && !PRISM.SPECIMEN_SCHEMA_PREVIEW) {
      stripMeta.textContent = `EOD ${PRISM.AS_OF_DATE || ""} · ${LIVE_STOCKS.length} Live / ${BLOWUPS.length} Blowups`;
    }

    renderRail();
    renderRadarView();

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => setView(btn.dataset.view));
    });

    document.querySelectorAll("#rail-lens-filters .chip-btn, #radar-lens-filters .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lensFilter = btn.dataset.lens;
        syncLensChips();
        renderRail();
        if (state.view === "radar") renderRadarView();
      });
    });

    document.getElementById("btn-theme-toggle").addEventListener("click", toggleTheme);
    document.getElementById("btn-open-search").addEventListener("click", openPalette);
    document.getElementById("btn-print-sheet").addEventListener("click", () => {
      if (state.view !== "dossier") setView("dossier");
      setTimeout(() => window.print(), 80);
    });

    // Drawer controls
    document.getElementById("btn-close-drawer").addEventListener("click", closeCitationDrawer);
    document.getElementById("drawer-backdrop").addEventListener("click", closeCitationDrawer);

    // Palette controls
    document.getElementById("palette-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "palette-backdrop") closePalette();
    });
    document.getElementById("palette-input").addEventListener("input", (e) => renderPaletteResults(e.target.value));
    document.getElementById("btn-submit-waitlist").addEventListener("click", () => {
      const ticker = document.getElementById("waitlist-ticker-label").textContent;
      const email = document.getElementById("waitlist-email").value.trim();
      const fb = document.getElementById("waitlist-feedback");
      if (!email || !email.includes("@")) {
        fb.style.color = "var(--ink-crimson)";
        fb.textContent = "Enter valid email";
        return;
      }
      const existing = JSON.parse(localStorage.getItem("prism_waitlist") || "[]");
      existing.push({ ticker, email, ts: new Date().toISOString() });
      localStorage.setItem("prism_waitlist", JSON.stringify(existing));
      fb.style.color = "var(--ink-green)";
      fb.textContent = `Saved (${existing.length} queued)`;
      document.getElementById("waitlist-email").value = "";
    });

    // CSV X-Ray controls
    document.getElementById("btn-load-sample-csv").addEventListener("click", () => {
      analyzeHoldingsRows([
        { ticker: "BLS", weight: 25 },
        { ticker: "TMB", weight: 20 },
        { ticker: "POLYCAB", weight: 18 },
        { ticker: "ICICIBANK", weight: 17 },
        { ticker: "APOLLOHOSP", weight: 12 },
        { ticker: "DEEPAKNTR", weight: 8 }
      ]);
    });

    const dz = document.getElementById("csv-dropzone");
    const fi = document.getElementById("csv-file-input");
    fi.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => analyzeHoldingsRows(parseCsvText(String(reader.result)));
      reader.readAsText(file);
    });
    dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("is-dragover"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("is-dragover"));
    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      dz.classList.remove("is-dragover");
      const file = e.dataTransfer.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => analyzeHoldingsRows(parseCsvText(String(reader.result)));
      reader.readAsText(file);
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const inInput = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName);
      if (e.key === "Escape") {
        closeCitationDrawer();
        closePalette();
        return;
      }
      if (inInput) return;
      if (e.key === "/") {
        e.preventDefault();
        openPalette();
      } else if (e.key.toLowerCase() === "t") {
        toggleTruthMode();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
