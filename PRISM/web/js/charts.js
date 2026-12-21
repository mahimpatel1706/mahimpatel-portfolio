/* ==========================================================================
   PRISM v1 — Bespoke Inline <svg> Chart Renderers
   Zero external charting libraries · Archival Tufte-inspired typography
   Deterministic anti-collision placement across all 4 visualizations
   ========================================================================== */

window.PRISM = window.PRISM || {};

(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function toneColor(tone) {
    switch (tone) {
      case "green": return "var(--ink-green)";
      case "amber": return "var(--ink-ochre)";
      case "red": return "var(--ink-crimson)";
      default: return "var(--ink-navy)";
    }
  }

  function showTooltip(evt, html) {
    const tt = document.getElementById("chart-tooltip");
    if (!tt) return;
    tt.innerHTML = html;
    tt.classList.add("is-visible");
    positionTooltip(evt);
  }

  function positionTooltip(evt) {
    const tt = document.getElementById("chart-tooltip");
    if (!tt) return;
    const pad = 14;
    let x = evt.clientX + pad;
    let y = evt.clientY + pad;
    const rect = tt.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = evt.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = evt.clientY - rect.height - pad;
    tt.style.left = x + "px";
    tt.style.top = y + "px";
  }

  function hideTooltip() {
    const tt = document.getElementById("chart-tooltip");
    if (tt) tt.classList.remove("is-visible");
  }

  function boxesOverlap(a, b, gapX, gapY) {
    const gx = gapX || 4;
    const gy = gapY || 3;
    return !(
      a.x + a.w + gx <= b.x ||
      b.x + b.w + gx <= a.x ||
      a.y + a.h + gy <= b.y ||
      b.y + b.h + gy <= a.y
    );
  }

  function makeTextBox(x, y, text, fontSize, anchor) {
    const w = Math.max(22, text.length * fontSize * 0.62);
    const h = fontSize + 3;
    let left = x;
    if (anchor === "middle") left = x - w / 2;
    else if (anchor === "end") left = x - w;
    return { x: left, y: y - h + 3, w, h };
  }

  /* ------------------------------------------------------------------------
     1. 4-Quadrant PRISM x VPIN-FLOW Interactive Radar (with label nudging)
     ------------------------------------------------------------------------ */
  function renderQuadrantRadar(container, stocks, activeTicker, onSelect) {
    container.innerHTML = "";
    const W = 780, H = 384;
    const pad = { top: 34, right: 42, bottom: 48, left: 60 };
    const pw = W - pad.left - pad.right;
    const ph = H - pad.top - pad.bottom;

    const xScale = (score) => pad.left + (Math.max(10, Math.min(100, score)) - 10) / 90 * pw;
    const yScale = (z) => pad.top + ph - (Math.max(-2.6, Math.min(3.0, z)) + 2.6) / 5.6 * ph;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "PRISM vs VPIN-FLOW 4-quadrant radar" }, container);

    const x72 = xScale(72);
    const x55 = xScale(55);
    const y15 = yScale(1.5);
    const y0 = yScale(0);

    el("rect", {
      x: x72, y: pad.top, width: pad.left + pw - x72, height: y15 - pad.top,
      fill: "var(--ink-green-bg)"
    }, svg);

    el("rect", {
      x: pad.left, y: y0, width: x55 - pad.left, height: pad.top + ph - y0,
      fill: "var(--ink-crimson-bg)"
    }, svg);

    el("rect", {
      x: pad.left, y: pad.top, width: pw, height: ph,
      fill: "none", stroke: "var(--rule-mid)", "stroke-width": 1
    }, svg);

    [20, 40, 55, 72, 90].forEach((tx) => {
      const cx = xScale(tx);
      const isCut = tx === 55 || tx === 72;
      el("line", {
        x1: cx, y1: pad.top, x2: cx, y2: pad.top + ph,
        stroke: isCut ? "var(--rule-strong)" : "var(--rule-light)",
        "stroke-width": isCut ? 1 : 0.75,
        "stroke-dasharray": isCut ? "4 3" : "none"
      }, svg);
      const lbl = el("text", {
        x: cx, y: pad.top + ph + 17,
        "text-anchor": "middle", fill: "var(--ink-muted)",
        "font-family": "var(--font-mono)", "font-size": 10.5
      }, svg);
      lbl.textContent = tx;
    });

    [-2, -1, 0, 1.5, 2.5].forEach((ty) => {
      const cy = yScale(ty);
      const isCut = ty === 0 || ty === 1.5;
      el("line", {
        x1: pad.left, y1: cy, x2: pad.left + pw, y2: cy,
        stroke: isCut ? "var(--rule-strong)" : "var(--rule-light)",
        "stroke-width": isCut ? 1 : 0.75,
        "stroke-dasharray": isCut ? "4 3" : "none"
      }, svg);
      const lbl = el("text", {
        x: pad.left - 10, y: cy + 3.5,
        "text-anchor": "end", fill: "var(--ink-muted)",
        "font-family": "var(--font-mono)", "font-size": 10.5
      }, svg);
      lbl.textContent = (ty > 0 ? "+" : "") + ty.toFixed(1) + "σ";
    });

    const qLabels = [
      { x: pad.left + 12, y: pad.top + 18, anchor: "start", text: "Q3 · OPERATOR TRAP", color: "var(--ink-ochre)" },
      { x: pad.left + pw - 12, y: pad.top + 18, anchor: "end", text: "Q1 · CONVICTION ALPHA", color: "var(--ink-green)" },
      { x: pad.left + 12, y: pad.top + ph - 10, anchor: "start", text: "Q4 · WEALTH DESTROYER", color: "var(--ink-crimson)" },
      { x: pad.left + pw - 12, y: pad.top + ph - 10, anchor: "end", text: "Q2 · PATIENT WATCHLIST", color: "var(--ink-navy)" }
    ];
    qLabels.forEach((q) => {
      const t = el("text", {
        x: q.x, y: q.y, "text-anchor": q.anchor, fill: q.color, opacity: 0.68,
        "font-family": "var(--font-mono)", "font-size": 9.5, "font-weight": 600, "letter-spacing": "0.06em"
      }, svg);
      t.textContent = q.text;
    });

    const axX = el("text", {
      x: pad.left + pw / 2, y: H - 10, "text-anchor": "middle",
      fill: "var(--ink-secondary)", "font-family": "var(--font-sans)", "font-size": 11, "font-weight": 600
    }, svg);
    axX.textContent = "PRISM Forensic Integrity Score (0–100)";

    const axY = el("text", {
      x: 16, y: pad.top + ph / 2, "text-anchor": "middle",
      fill: "var(--ink-secondary)", "font-family": "var(--font-sans)", "font-size": 11, "font-weight": 600,
      transform: `rotate(-90 16 ${pad.top + ph / 2})`
    }, svg);
    axY.textContent = "VPIN-FLOW Institutional Z-Score (σ)";

    // Reserve quadrant watermark & dot boxes so ticker labels never overlap
    const placed = qLabels.map((q) => makeTextBox(q.x, q.y, q.text, 9.5, q.anchor));
    const points = stocks.map((s) => ({
      s,
      cx: xScale(s.scoring.prism_score),
      cy: yScale(s.scoring.vpin_z)
    }));
    points.forEach((p) => {
      placed.push({ x: p.cx - 9, y: p.cy - 9, w: 18, h: 18 });
    });

    const candidates = [
      { dx: 11, dy: 4, a: "start" },
      { dx: -11, dy: 4, a: "end" },
      { dx: 0, dy: -12, a: "middle" },
      { dx: 0, dy: 19, a: "middle" },
      { dx: 11, dy: -11, a: "start" },
      { dx: -11, dy: -11, a: "end" },
      { dx: 11, dy: 17, a: "start" },
      { dx: -11, dy: 17, a: "end" },
      { dx: 0, dy: -26, a: "middle" },
      { dx: 0, dy: 32, a: "middle" }
    ];

    // Prioritize labeling active ticker, Q1/Q3/Q4 notable points, then non-colliding dots
    const denseMode = stocks.length > 14;
    const priorityPoints = [...points].sort((a, b) => {
      const score = (item) => {
        if (item.s.identity.ticker === activeTicker) return 100;
        const q = item.s.scoring.quadrant;
        if (q === "Q1_CONVICTION_ALPHA" || q === "Q3_OPERATOR_TRAP" || q === "Q4_WEALTH_DESTROYER") return 50;
        return 10 + Math.abs(item.s.scoring.vpin_z);
      };
      return score(b) - score(a);
    });

    priorityPoints.forEach(({ s, cx, cy }) => {
      const qm = window.PRISM.QUADRANT_META[s.scoring.quadrant] || { label: s.scoring.quadrant, tone: "navy" };
      const isSelected = s.identity.ticker === activeTicker;
      const g = el("g", { style: "cursor: pointer;" }, svg);

      if (isSelected) {
        el("circle", {
          cx, cy, r: 12, fill: "none", stroke: toneColor(qm.tone), "stroke-width": 1.5, "stroke-dasharray": "3 2"
        }, g);
      }

      el("circle", {
        cx, cy, r: isSelected ? 7.2 : (denseMode ? 5.2 : 6.2),
        fill: toneColor(qm.tone), stroke: "var(--bg-sheet)", "stroke-width": 1.6,
        opacity: isSelected ? 1 : 0.92
      }, g);

      // Pick best non-overlapping label placement inside plot bounds
      let chosen = null;
      let chosenBox = null;
      for (const c of candidates) {
        const box = makeTextBox(cx + c.dx, cy + c.dy, s.identity.ticker, 9.6, c.a);
        const inside =
          box.x >= pad.left + 4 &&
          box.x + box.w <= pad.left + pw - 4 &&
          box.y >= pad.top + 4 &&
          box.y + box.h <= pad.top + ph - 4;
        if (inside && !placed.some((p) => boxesOverlap(box, p, 3, 2))) {
          chosen = c;
          chosenBox = box;
          break;
        }
      }

      // In dense 34-stock view, skip colliding labels (hover tooltip always reveals them)
      if (chosen || !denseMode || isSelected) {
        const useC = chosen || candidates[0];
        const useBox = chosenBox || makeTextBox(cx + useC.dx, cy + useC.dy, s.identity.ticker, 9.6, useC.a);
        placed.push(useBox);

        const lbl = el("text", {
          x: cx + useC.dx, y: cy + useC.dy,
          "text-anchor": useC.a, fill: "var(--ink-primary)",
          "font-family": "var(--font-mono)", "font-size": denseMode ? 9.2 : 10.2,
          "font-weight": isSelected ? 700 : 500
        }, g);
        lbl.textContent = s.identity.ticker;
      }

      g.addEventListener("mouseenter", (e) => {
        showTooltip(e, `
          <div class="tt-title">${s.identity.ticker}</div>
          <div>${s.identity.name}</div>
          <div class="mono" style="margin-top:4px;">
            PRISM: ${s.scoring.prism_score}/100 · VPIN: ${s.scoring.vpin_z > 0 ? "+" : ""}${s.scoring.vpin_z.toFixed(2)}σ<br>
            Delivery 20D: ${s.vpin_flow.deliv_per_20d.toFixed(1)}% · ${qm.label}
          </div>
        `);
      });
      g.addEventListener("mousemove", positionTooltip);
      g.addEventListener("mouseleave", hideTooltip);
      g.addEventListener("click", () => {
        hideTooltip();
        if (onSelect) onSelect(s.identity.ticker);
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. End-to-End Sankey Cash Flow Pipeline (₹100 Basis · Zero Bar Overlap)
     ------------------------------------------------------------------------ */
  function renderSankeyCashPipe(container, sk, isBfsi) {
    container.innerHTML = "";
    const W = 560, H = 284;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Cash flow Sankey pipeline" }, container);

    const revH = 128;
    const y0 = 64;
    const scale = revH / sk.revenue;

    const opexH = Math.max(6, sk.opex * scale);
    const ebitdaH = Math.max(8, sk.ebitda * scale);
    const taxH = Math.max(6, sk.tax_int_other * scale);
    const patH = Math.max(8, sk.pat * scale);
    const cfoH = Math.max(6, sk.real_cfo * scale);
    const wcH = Math.max(4, sk.trapped_wc * scale);

    function ribbon(x1, y1Top, y1Bot, x2, y2Top, y2Bot, fill, opacity) {
      const mx = (x1 + x2) / 2;
      const d = [
        `M ${x1} ${y1Top}`,
        `C ${mx} ${y1Top}, ${mx} ${y2Top}, ${x2} ${y2Top}`,
        `L ${x2} ${y2Bot}`,
        `C ${mx} ${y2Bot}, ${mx} ${y1Bot}, ${x1} ${y1Bot}`,
        "Z"
      ].join(" ");
      return el("path", { d, fill, opacity: opacity ?? 0.36 }, svg);
    }

    // Symmetrical columns within 0..560 keeping outer labels 100% unclipped
    const c0 = 20, c1 = 186, c2 = 352, c3 = 524;
    const bw = 14;

    // Stage vertical positions (generous separation so labels always clear bars)
    const opexY = 58;
    const ebitdaY = opexY + opexH + 26;
    const taxY = Math.max(100, ebitdaY - 2);
    const patY = Math.min(H - 54 - patH, taxY + taxH + 24);
    const wcY = Math.max(114, patY - 6);
    const cfoY = Math.min(H - 52 - cfoH, wcY + wcH + 24);

    // Subtle horizontal guides on top bar labels
    el("rect", { x: c0, y: y0, width: bw, height: revH, fill: "var(--ink-navy)", rx: 1 }, svg);

    ribbon(c0 + bw, y0, y0 + sk.opex * scale, c1, opexY, opexY + opexH, "var(--ink-faint)", 0.28);
    ribbon(c0 + bw, y0 + sk.opex * scale, y0 + revH, c1, ebitdaY, ebitdaY + ebitdaH, "var(--ink-navy)", 0.32);

    el("rect", { x: c1, y: opexY, width: bw, height: opexH, fill: "var(--ink-faint)", rx: 1 }, svg);
    el("rect", { x: c1, y: ebitdaY, width: bw, height: ebitdaH, fill: "var(--ink-navy)", rx: 1 }, svg);

    ribbon(c1 + bw, ebitdaY, ebitdaY + Math.min(ebitdaH, sk.tax_int_other * scale), c2, taxY, taxY + taxH, "var(--ink-ochre)", 0.28);
    ribbon(c1 + bw, ebitdaY + Math.min(ebitdaH, sk.tax_int_other * scale), ebitdaY + ebitdaH, c2, patY, patY + patH, "var(--ink-navy)", 0.36);

    el("rect", { x: c2, y: taxY, width: bw, height: taxH, fill: "var(--ink-ochre)", rx: 1 }, svg);
    el("rect", { x: c2, y: patY, width: bw, height: patH, fill: "var(--ink-navy)", rx: 1 }, svg);

    const wcColor = sk.trapped_wc / sk.pat > 0.35 ? "var(--ink-crimson)" : "var(--ink-ochre)";
    ribbon(c2 + bw, patY, patY + Math.min(patH, sk.trapped_wc * scale), c3, wcY, wcY + wcH, wcColor, 0.42);
    ribbon(c2 + bw, patY + Math.min(patH, sk.trapped_wc * scale), patY + patH, c3, cfoY, cfoY + cfoH, "var(--ink-green)", 0.50);

    el("rect", { x: c3, y: wcY, width: bw, height: wcH, fill: wcColor, rx: 1 }, svg);
    el("rect", { x: c3, y: cfoY, width: bw, height: cfoH, fill: "var(--ink-green)", rx: 1 }, svg);

    // Strictly separated two-line labels (title + value NEVER touch the bar)
    function labelAbove(x, barTopY, title, val, anchor, color) {
      const t1 = el("text", {
        x, y: barTopY - 24, "text-anchor": anchor, fill: color || "var(--ink-primary)",
        "font-family": "var(--font-sans)", "font-size": 10.6, "font-weight": 600
      }, svg);
      t1.textContent = title;
      const t2 = el("text", {
        x, y: barTopY - 10, "text-anchor": anchor, fill: "var(--ink-muted)",
        "font-family": "var(--font-mono)", "font-size": 9.8
      }, svg);
      t2.textContent = val;
    }

    function labelBelow(x, barBotY, title, val, anchor, color) {
      const t1 = el("text", {
        x, y: barBotY + 17, "text-anchor": anchor, fill: color || "var(--ink-primary)",
        "font-family": "var(--font-sans)", "font-size": 10.6, "font-weight": 600
      }, svg);
      t1.textContent = title;
      const t2 = el("text", {
        x, y: barBotY + 31, "text-anchor": anchor, fill: "var(--ink-muted)",
        "font-family": "var(--font-mono)", "font-size": 9.8
      }, svg);
      t2.textContent = val;
    }

    const L = isBfsi
      ? {
          top: "Gross Income",
          opex: "Interest & Opex",
          mid: "Pre-Prov. Profit",
          tax: "Provisions & Tax",
          pat: "Net Profit",
          wc: "Slippage Drag",
          cfo: "Core Retained"
        }
      : {
          top: "Revenue",
          opex: "Opex / COGS",
          mid: "EBITDA",
          tax: "Tax / Int / Other",
          pat: "Net Profit",
          wc: "Trapped WC",
          cfo: "Verified CFO"
        };

    labelAbove(c0, y0, L.top, `₹${sk.revenue.toFixed(0)}`, "start");
    labelAbove(c1 + bw / 2, opexY, L.opex, `₹${sk.opex.toFixed(1)}`, "middle", "var(--ink-secondary)");
    labelBelow(c1 + bw / 2, ebitdaY + ebitdaH, L.mid, `₹${sk.ebitda.toFixed(1)}`, "middle");
    labelAbove(c2 + bw / 2, taxY, L.tax, `₹${sk.tax_int_other.toFixed(1)}`, "middle", "var(--ink-ochre)");
    labelBelow(c2 + bw / 2, patY + patH, L.pat, `₹${sk.pat.toFixed(1)}`, "middle");
    labelAbove(c3 + bw, wcY, L.wc, `₹${sk.trapped_wc.toFixed(1)}`, "end", wcColor);
    labelBelow(c3 + bw, cfoY + cfoH, L.cfo, `₹${sk.real_cfo.toFixed(1)}`, "end", "var(--ink-green)");
  }

  /* ------------------------------------------------------------------------
     3. 2x2 Margin & Valuation Cycle Quadrant (Anti-Collision Trail Labels)
     ------------------------------------------------------------------------ */
  function renderCycleQuadrant(container, cyc) {
    container.innerHTML = "";
    const W = 560, H = 284;
    const pad = { top: 28, right: 30, bottom: 50, left: 58 };
    const pw = W - pad.left - pad.right;
    const ph = H - pad.top - pad.bottom;

    const xS = (p) => pad.left + (Math.max(0, Math.min(100, p)) / 100) * pw;
    const yS = (p) => pad.top + ph - (Math.max(0, Math.min(100, p)) / 100) * ph;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "10Y margin and valuation cycle quadrant" }, container);

    // Subtle shaded risk / opportunity corners
    el("rect", { x: xS(50), y: pad.top, width: pw / 2, height: ph / 2, fill: "var(--ink-crimson-bg)" }, svg);
    el("rect", { x: pad.left, y: yS(50), width: pw / 2, height: ph / 2, fill: "var(--ink-green-bg)" }, svg);
    el("rect", { x: pad.left, y: pad.top, width: pw, height: ph, fill: "none", stroke: "var(--rule-mid)" }, svg);

    // Median crosshairs
    el("line", { x1: xS(50), y1: pad.top, x2: xS(50), y2: pad.top + ph, stroke: "var(--rule-strong)", "stroke-dasharray": "4 3" }, svg);
    el("line", { x1: pad.left, y1: yS(50), x2: pad.left + pw, y2: yS(50), stroke: "var(--rule-strong)", "stroke-dasharray": "4 3" }, svg);

    // 0% / 50% / 100% numeric ticks
    [0, 50, 100].forEach((t) => {
      const tx = el("text", {
        x: xS(t), y: pad.top + ph + 15, "text-anchor": "middle",
        fill: "var(--ink-faint)", "font-family": "var(--font-mono)", "font-size": 9.2
      }, svg);
      tx.textContent = t + "%";

      const ty = el("text", {
        x: pad.left - 8, y: yS(t) + 3, "text-anchor": "end",
        fill: "var(--ink-faint)", "font-family": "var(--font-mono)", "font-size": 9.2
      }, svg);
      ty.textContent = t + "%";
    });

    // Corner watermarks tucked cleanly at 8px inset
    const tags = [
      { x: pad.left + 8, y: pad.top + 14, a: "start", t: "OPTICAL ILLUSION", c: "var(--ink-ochre)" },
      { x: pad.left + pw - 8, y: pad.top + 14, a: "end", t: "PEAK DANGER ZONE", c: "var(--ink-crimson)" },
      { x: pad.left + 8, y: pad.top + ph - 8, a: "start", t: "DEEP TURNAROUND", c: "var(--ink-green)" },
      { x: pad.left + pw - 8, y: pad.top + ph - 8, a: "end", t: "CYCLICAL VALUE TRAP", c: "var(--ink-navy)" }
    ];
    tags.forEach((z) => {
      const node = el("text", {
        x: z.x, y: z.y, "text-anchor": z.a, fill: z.c, opacity: 0.62,
        "font-family": "var(--font-mono)", "font-size": 8.6, "font-weight": 600, "letter-spacing": "0.05em"
      }, svg);
      node.textContent = z.t;
    });

    // Reserve watermark boxes & dots for deterministic anti-collision
    const placed = tags.map((z) => makeTextBox(z.x, z.y, z.t, 8.6, z.a));

    if (cyc.trail_3y && cyc.trail_3y.length > 0) {
      const pts = cyc.trail_3y.map((p) => ({
        label: p.label,
        cx: xS(p.x),
        cy: yS(p.y)
      }));

      // Reserve dot zones
      pts.forEach((p) => placed.push({ x: p.cx - 8, y: p.cy - 8, w: 16, h: 16 }));

      // Polyline path
      if (pts.length > 1) {
        const poly = pts.map((p) => `${p.cx},${p.cy}`).join(" ");
        el("polyline", { points: poly, fill: "none", stroke: "var(--ink-navy)", "stroke-width": 1.6 }, svg);
      }

      const candidateOffsets = [
        [0, -13],
        [-30, -11],
        [30, -11],
        [0, 20],
        [-32, 16],
        [32, 16],
        [0, -27],
        [0, 32],
        [-42, 3],
        [42, 3],
        [-44, -22],
        [44, -22],
        [-44, 28],
        [44, 28],
        [0, -40],
        [0, 44],
        [-58, -8],
        [58, -8],
        [-58, 20],
        [58, 20]
      ];

      pts.forEach((p, idx) => {
        const isLast = idx === pts.length - 1;
        let lx = p.cx;
        let ly = p.cy - 13;
        let chosenBox = makeTextBox(lx, ly, p.label, 9.6, "middle");

        for (const [dx, dy] of candidateOffsets) {
          const tx = p.cx + dx;
          const ty = p.cy + dy;
          const box = makeTextBox(tx, ty, p.label, 9.6, "middle");
          const inside =
            box.x >= pad.left + 6 &&
            box.x + box.w <= pad.left + pw - 6 &&
            box.y >= pad.top + 6 &&
            box.y + box.h <= pad.top + ph - 6;
          if (inside && !placed.some((b) => boxesOverlap(box, b, 5, 4))) {
            lx = tx;
            ly = ty;
            chosenBox = box;
            break;
          }
        }
        placed.push(chosenBox);

        // Subtle leader line whenever label sits noticeably offset from dot
        const dist = Math.hypot(lx - p.cx, ly - p.cy);
        if (dist > 17) {
          el("line", {
            x1: p.cx, y1: p.cy, x2: lx, y2: ly > p.cy ? ly - 9 : ly + 2,
            stroke: "var(--rule-mid)", "stroke-width": 0.9
          }, svg);
        }

        el("circle", {
          cx: p.cx, cy: p.cy, r: isLast ? 5.8 : 3.8,
          fill: isLast ? "var(--ink-navy)" : "var(--bg-sheet)",
          stroke: "var(--ink-navy)", "stroke-width": 1.6
        }, svg);

        const tl = el("text", {
          x: lx, y: ly, "text-anchor": "middle",
          fill: isLast ? "var(--ink-primary)" : "var(--ink-secondary)",
          "font-family": "var(--font-mono)", "font-size": 9.6,
          "font-weight": isLast ? 700 : 500
        }, svg);
        tl.textContent = p.label;
      });
    }

    // Axis titles
    const axX = el("text", {
      x: pad.left + pw / 2, y: H - 12, "text-anchor": "middle",
      fill: "var(--ink-secondary)", "font-family": "var(--font-sans)", "font-size": 10.6, "font-weight": 600
    }, svg);
    axX.textContent = `${cyc.x_label} · Now ${cyc.current_x} vs. Med ${cyc.median_x}`;

    const axY = el("text", {
      x: 15, y: pad.top + ph / 2, "text-anchor": "middle",
      fill: "var(--ink-secondary)", "font-family": "var(--font-sans)", "font-size": 10.6, "font-weight": 600,
      transform: `rotate(-90 15 ${pad.top + ph / 2})`
    }, svg);
    axY.textContent = `${cyc.y_label} · Now ${cyc.current_y}`;
  }

  /* ------------------------------------------------------------------------
     4. Ornstein-Uhlenbeck Monte Carlo Density Curve (Two-Tier Pins, Clamped CMP)
     ------------------------------------------------------------------------ */
  function renderMonteCarloCurve(container, val) {
    container.innerHTML = "";
    const W = 560, H = 264;
    const pad = { top: 48, right: 28, bottom: 44, left: 28 };
    const pw = W - pad.left - pad.right;
    const ph = H - pad.top - pad.bottom;

    const minX = Math.min(val.mc_p10 * 0.72, val.cmp * 0.72);
    const maxX = Math.max(val.mc_p90 * 1.16, val.cmp * 1.18);
    const xS = (v) => pad.left + ((v - minX) / (maxX - minX)) * pw;

    const logMed = Math.log(Math.max(1, val.mc_p50));
    const sigmaLeft = (logMed - Math.log(Math.max(1, val.mc_p10))) / 1.2816;
    const sigmaRight = (Math.log(Math.max(1, val.mc_p90)) - logMed) / 1.2816;

    const samples = 96;
    const pts = [];
    let maxD = 0;
    for (let i = 0; i <= samples; i++) {
      const price = minX + (i / samples) * (maxX - minX);
      const lp = Math.log(Math.max(1e-3, price));
      const s = lp < logMed ? Math.max(0.08, sigmaLeft) : Math.max(0.08, sigmaRight);
      const d = Math.exp(-0.5 * Math.pow((lp - logMed) / s, 2));
      if (d > maxD) maxD = d;
      pts.push({ price, d });
    }

    const yS = (d) => pad.top + ph - (d / maxD) * (ph * 0.88);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Monte Carlo intrinsic value distribution" }, container);

    // Baseline
    el("line", { x1: pad.left, y1: pad.top + ph, x2: pad.left + pw, y2: pad.top + ph, stroke: "var(--rule-strong)" }, svg);

    // Shaded undervalued region (IV > CMP)
    const rightPts = pts.filter((p) => p.price >= val.cmp);
    if (rightPts.length > 1) {
      const dArea = [
        `M ${xS(rightPts[0].price)} ${pad.top + ph}`,
        ...rightPts.map((p) => `L ${xS(p.price)} ${yS(p.d)}`),
        `L ${xS(rightPts[rightPts.length - 1].price)} ${pad.top + ph}`,
        "Z"
      ].join(" ");
      el("path", { d: dArea, fill: "var(--ink-green-bg)" }, svg);
    }

    // Main density curve
    const dLine = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${xS(p.price)} ${yS(p.d)}`).join(" ");
    el("path", { d: dLine, fill: "none", stroke: "var(--ink-navy)", "stroke-width": 2 }, svg);

    // Three-tier / collision-safe top percentile pins (handles extreme skewed curves & ₹0 floors)
    const p10x = xS(val.mc_p10);
    const p50x = xS(val.mc_p50);
    const p90x = xS(val.mc_p90);

    const clampPin = (x) => Math.max(pad.left + 38, Math.min(pad.left + pw - 38, x));
    let t10 = clampPin(p10x);
    let t50 = clampPin(p50x);
    let t90 = clampPin(p90x);
    const minSep = 74;

    if (t50 - t10 < minSep) t10 = clampPin(t50 - minSep);
    if (t90 - t50 < minSep) t90 = clampPin(t50 + minSep);
    if (t50 - t10 < minSep) t50 = clampPin(t10 + minSep);
    if (t90 - t50 < minSep) t90 = clampPin(t50 + minSep);

    // If clamped right edge squeezed all three, shift left as a group
    if (t90 - t50 < minSep || t50 - t10 < minSep) {
      t90 = pad.left + pw - 38;
      t50 = t90 - minSep;
      t10 = Math.max(pad.left + 38, t50 - minSep);
    }

    const crowded = Math.abs(p90x - p10x) < 160;
    function topPin(cx, textX, label, color, dash, tierY) {
      el("line", {
        x1: cx, y1: pad.top + 2, x2: cx, y2: pad.top + ph,
        stroke: color, "stroke-width": 1.35, "stroke-dasharray": dash
      }, svg);
      if (Math.abs(textX - cx) > 6) {
        el("line", {
          x1: cx, y1: pad.top + 2, x2: textX, y2: tierY + 3,
          stroke: color, "stroke-width": 0.8, opacity: 0.65
        }, svg);
      }
      const t = el("text", {
        x: textX, y: tierY, "text-anchor": "middle", fill: color,
        "font-family": "var(--font-mono)", "font-size": 9.6, "font-weight": 600
      }, svg);
      t.textContent = label;
    }

    topPin(p10x, t10, `P10 ₹${val.mc_p10}`, "var(--ink-muted)", "3 3", crowded ? pad.top - 10 : pad.top - 10);
    topPin(p50x, t50, `P50 ₹${val.mc_p50}`, "var(--ink-navy)", "2 2", pad.top - 26);
    topPin(p90x, t90, `P90 ₹${val.mc_p90}`, "var(--ink-muted)", "3 3", crowded ? pad.top - 10 : pad.top - 10);

    // Clamped CMP pin at bottom axis (never clips edges)
    const cmpX = xS(val.cmp);
    const cmpTextX = Math.max(pad.left + 44, Math.min(pad.left + pw - 44, cmpX));
    el("line", {
      x1: cmpX, y1: pad.top + 6, x2: cmpX, y2: pad.top + ph + 4,
      stroke: "var(--ink-crimson)", "stroke-width": 1.8
    }, svg);
    el("circle", { cx: cmpX, cy: pad.top + ph, r: 3.4, fill: "var(--ink-crimson)" }, svg);
    const cmpLbl = el("text", {
      x: cmpTextX, y: pad.top + ph + 20, "text-anchor": "middle",
      fill: "var(--ink-crimson)", "font-family": "var(--font-mono)", "font-size": 10.2, "font-weight": 700
    }, svg);
    cmpLbl.textContent = `CMP ₹${val.cmp}`;
  }

  window.PRISM.charts = {
    renderQuadrantRadar,
    renderSankeyCashPipe,
    renderCycleQuadrant,
    renderMonteCarloCurve
  };
})();
