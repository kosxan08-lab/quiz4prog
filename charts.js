/* Tiny dependency-free SVG charts for the history page. */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const escHTML = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function tooltip(host) {
    const t = document.createElement("div");
    t.className = "viz-tip";
    t.hidden = true;
    host.appendChild(t);
    return {
      show(html, x, y) {
        t.innerHTML = html; t.hidden = false;
        const w = host.clientWidth, tw = t.offsetWidth;
        t.style.left = Math.max(4, Math.min(w - tw - 4, x - tw / 2)) + "px";
        t.style.top = Math.max(0, y - t.offsetHeight - 12) + "px";
      },
      hide() { t.hidden = true; },
    };
  }

  function yAxis(svg, m, W, H, ih) {
    [0, 25, 50, 75, 100].forEach((v) => {
      const y = m.t + ih - (v / 100) * ih;
      el("line", { x1: m.l, x2: W - m.r, y1: y, y2: y, class: v === 0 ? "viz-base" : "viz-grid" }, svg);
      el("text", { x: m.l - 8, y: y + 4, "text-anchor": "end", class: "viz-tick" }, svg).textContent = v + "%";
    });
  }

  /* Score over time.
   * series: [{ name, color, values: [number|null], dots: bool }], all the same length.
   * meta[i]: { title, date } for the tooltip. */
  function line(host, series, meta) {
    host.innerHTML = "";
    host.classList.add("viz");
    const n = meta.length;
    const W = Math.max(320, host.clientWidth), H = 260;
    const m = { t: 16, r: 92, b: 30, l: 44 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const X = (i) => m.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
    const Y = (v) => m.t + ih - (v / 100) * ih;

    const svg = el("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Σκορ ανά προσπάθεια με την πάροδο του χρόνου" }, host);
    yAxis(svg, m, W, H, ih);

    // x ticks: first, last and a few in between (attempt numbers)
    const step = Math.max(1, Math.ceil(n / 8));
    for (let i = 0; i < n; i += step) el("text", { x: X(i), y: H - 8, "text-anchor": "middle", class: "viz-tick" }, svg).textContent = i + 1;
    if ((n - 1) % step) el("text", { x: X(n - 1), y: H - 8, "text-anchor": "middle", class: "viz-tick" }, svg).textContent = n;

    const labelYs = [];
    series.forEach((s) => {
      const pts = s.values.map((v, i) => (v == null ? null : [X(i), Y(v)]));
      let d = "", pen = false;
      pts.forEach((p) => {
        if (!p) { pen = false; return; }
        d += (pen ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1);
        pen = true;
      });
      el("path", { d, fill: "none", stroke: s.color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round",
        "stroke-dasharray": s.dash || "" }, svg);
      if (s.dots) pts.forEach((p) => p && el("circle", { cx: p[0], cy: p[1], r: 4, fill: s.color, stroke: "var(--panel)", "stroke-width": 2 }, svg));
      // direct end label
      const lastI = s.values.length - 1 - [...s.values].reverse().findIndex((v) => v != null);
      if (lastI >= 0 && lastI < s.values.length) {
        let y = Y(s.values[lastI]) + 4;
        labelYs.forEach((o) => { if (Math.abs(o - y) < 14) y = o + (y >= o ? 14 : -14); });
        labelYs.push(y);
        el("text", { x: X(lastI) + 10, y, class: "viz-label" }, svg).textContent = s.name;
      }
    });

    // hover layer: crosshair + tooltip on nearest attempt
    const cross = el("line", { y1: m.t, y2: m.t + ih, class: "viz-cross", visibility: "hidden" }, svg);
    const ring = el("circle", { r: 6, class: "viz-ring", visibility: "hidden" }, svg);
    const tip = tooltip(host);
    const hit = el("rect", { x: m.l - 10, y: 0, width: iw + 20, height: H, fill: "transparent" }, svg);
    const move = (ev) => {
      const r = svg.getBoundingClientRect();
      const px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      const i = n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round(((px - m.l) / iw) * (n - 1))));
      cross.setAttribute("x1", X(i)); cross.setAttribute("x2", X(i)); cross.setAttribute("visibility", "visible");
      const main = series[0].values[i];
      ring.setAttribute("cx", X(i)); ring.setAttribute("cy", Y(main)); ring.setAttribute("visibility", "visible");
      const rows = series.map((s) => s.values[i] == null ? "" :
        `<div class="viz-tip-row"><span class="viz-sw" style="background:${s.color}"></span>${escHTML(s.name)}<b>${Math.round(s.values[i])}%</b></div>`).join("");
      tip.show(`<div class="viz-tip-h">#${i + 1} · ${escHTML(meta[i].title)}</div><div class="viz-tip-d">${escHTML(meta[i].date)}</div>${rows}`, X(i), Y(main));
    };
    const leave = () => { cross.setAttribute("visibility", "hidden"); ring.setAttribute("visibility", "hidden"); tip.hide(); };
    hit.addEventListener("mousemove", move);
    hit.addEventListener("touchstart", move, { passive: true });
    hit.addEventListener("mouseleave", leave);
  }

  /* Best score per section. items: [{ label, title, value|null }] */
  function bars(host, items, color) {
    host.innerHTML = "";
    host.classList.add("viz");
    const W = Math.max(320, host.clientWidth), H = 220;
    const m = { t: 16, r: 12, b: 30, l: 44 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const slot = iw / items.length;
    const bw = Math.max(6, Math.min(22, slot - 4)); // >= 2px gap between bars
    const Y = (v) => m.t + ih - (v / 100) * ih;

    const svg = el("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Καλύτερο σκορ ανά διάλεξη και διαγώνισμα" }, host);
    yAxis(svg, m, W, H, ih);
    const tip = tooltip(host);

    items.forEach((it, i) => {
      const cx = m.l + slot * i + slot / 2;
      if (items.length <= 24 || i % 2 === 0)
        el("text", { x: cx, y: H - 10, "text-anchor": "middle", class: "viz-tick" }, svg).textContent = it.label;
      if (it.value == null) {
        el("line", { x1: cx - bw / 2, x2: cx + bw / 2, y1: Y(0) - 1, y2: Y(0) - 1, class: "viz-empty" }, svg);
      } else {
        const h = Math.max(2, (it.value / 100) * ih), r = Math.min(4, bw / 2, h);
        const x = cx - bw / 2, y = Y(0) - h;
        // rounded data-end (top), square at the baseline
        el("path", { d: `M${x} ${Y(0)}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + bw - r}Q${x + bw} ${y} ${x + bw} ${y + r}V${Y(0)}Z`, fill: color }, svg);
      }
      const hit = el("rect", { x: m.l + slot * i, y: m.t, width: slot, height: ih + 4, fill: "transparent", class: "viz-hit" }, svg);
      hit.addEventListener("mouseenter", () => tip.show(
        `<div class="viz-tip-h">${escHTML(it.title)}</div>${it.value == null ? '<div class="viz-tip-d">Δεν έχει δοκιμαστεί ακόμα</div>' :
          `<div class="viz-tip-row"><span class="viz-sw" style="background:${color}"></span>Καλύτερο<b>${it.value}%</b></div>`}`,
        cx, it.value == null ? Y(0) : Y(it.value)));
      hit.addEventListener("mouseleave", tip.hide);
    });
  }

  window.Charts = { line, bars };
})();
