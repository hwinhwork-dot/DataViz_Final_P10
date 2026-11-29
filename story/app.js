/* Giá của một bữa tối: scenes, charts and animations.
   Every number comes from data/facts.json, which tools/build_story_data.py writes from the clean tables. */
(() => {
  "use strict";
  const PARAMS = new URLSearchParams(location.search);
  if (PARAMS.has("debug")) {                                           // ?debug writes errors and warnings on <html> for headless checks
    const root = document.documentElement, add = (k, m) => { root.dataset[k] = (root.dataset[k] || "") + " | " + m; };
    window.addEventListener("error", e => add("err", e.message));
    window.addEventListener("unhandledrejection", e => add("err", String(e.reason)));
    const warn = console.warn;
    console.warn = (...a) => { add("warn", a.join(" ")); warn(...a); };
  }
  const STILL = PARAMS.has("still");                                   // final state of every scene, for screenshots
  const REDUCED = STILL || matchMedia("(prefers-reduced-motion: reduce)").matches;
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
  if (STILL) document.documentElement.classList.add("still");
  if (PARAMS.has("nolag")) gsap.ticker.lagSmoothing(0);                // headless browsers draw few frames; keep real time
  if (PARAMS.has("speed")) gsap.globalTimeline.timeScale(+PARAMS.get("speed") || 1);   // for headless checks only
  const ONLY = PARAMS.get("only");                                     // ?still&only=s-mua shows one scene, for screenshots
  if (ONLY) document.querySelectorAll(".scene").forEach(s => { if (s.id !== ONLY) s.style.display = "none"; });

  const NS = "http://www.w3.org/2000/svg";
  const C = { cho: "#B85C38", st: "#1F3D55", app: "#9BBDD6", ink: "#1A1A1A", grey: "#8C8C8C", light: "#D9D9D9",
              night: "#211B17", cream: "#FFF8E8", pink: "#C3352B", gold: "#E8B03A" };
  const CH = ["Chợ", "Siêu thị", "App"];
  const CH_COLOR = { "Chợ": C.cho, "Siêu thị": C.st, "App": C.app };
  const ITEMS = [["SP01", "Thịt heo ba chỉ"], ["SP02", "Rau muống"], ["SP03", "Cá thu"], ["SP04", "Cà chua"], ["SP05", "Thịt bò"],
                 ["SP06", "Gà ta"], ["SP07", "Dưa hấu"], ["SP08", "Hành tây"], ["SP09", "Khoai tây Đà Lạt"], ["SP10", "Đậu hũ trắng"],
                 ["SP11", "Trứng gà"], ["SP12", "Cá diêu hồng"]];
  const CODE = Object.fromEntries(ITEMS.map(([c, n]) => [n, c]));

  const nf = new Intl.NumberFormat("vi-VN");
  const dec = (v, d) => v.toLocaleString("vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
  const FMT = {
    int: v => nf.format(v), vnd: v => nf.format(Math.round(v)) + " đồng", vndShort: v => nf.format(Math.round(v)) + "đ",
    pct0: v => nf.format(Math.round(v)) + "%", pct1: v => dec(v, 1) + "%", pct2: v => dec(v, 2) + "%",
    abs1: v => dec(Math.abs(v), 1) + "%", sec: v => v.toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " giây",
  };
  const get = (o, path) => path.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  function el(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------------------------------------------------------------- drawings */

  const studentSVG = pose => window.P10.student(pose);           // the drawing of An lives in an.js

  function placeStudents() {
    $$(".an-slot").forEach(slot => {
      slot.innerHTML = studentSVG(slot.dataset.pose);
      gsap.set(slot, { x: +slot.dataset.x, y: +slot.dataset.y, scale: +slot.dataset.scale || 1, svgOrigin: "0 0" });
    });
  }

  function useItem(parent, code, x, y, size, cls = "") {
    return el("use", { href: "#i-" + code, x: 0, y: 0, width: size, height: size, class: cls, transform: `translate(${x} ${y})` }, parent);
  }

  /* ---------------------------------------------------------------- charts in the cards */

  function chartSVG(id, w, h, label) {
    const box = document.getElementById(id);
    box.setAttribute("aria-label", label);
    return el("svg", { viewBox: `0 0 ${w} ${h}` }, box);
  }
  function text(parent, x, y, s, cls, anchor = "start") {
    const t = el("text", { x, y, class: cls, "text-anchor": anchor }, parent);
    t.textContent = s;
    return t;
  }

  function chartBasket(F) {
    const v = F.basket.vnd, p = F.basket.pct_over_market, max = v.App, W = 440, x0 = 78, bw = 220;
    const svg = chartSVG("ch-basket", W, 128, `Biểu đồ cột ngang: giỏ hàng ở chợ ${FMT.vnd(v["Chợ"])}, ở siêu thị ${FMT.vnd(v["Siêu thị"])} (đắt hơn chợ ${FMT.pct1(p["Siêu thị"])}), qua app ${FMT.vnd(v.App)} (đắt hơn chợ ${FMT.pct1(p.App)}).`);
    el("line", { x1: x0, x2: x0, y1: 2, y2: 118, class: "axis" }, svg);
    return CH.map((ch, i) => {
      const y = 8 + i * 38, w = (v[ch] / max) * bw;
      text(svg, x0 - 8, y + 19, ch, "lab", "end");
      const bar = el("rect", { x: x0, y, width: w, height: 26, rx: 4, fill: CH_COLOR[ch], stroke: ch === "App" ? C.st : "none", "stroke-width": 1 }, svg);
      const t = text(svg, x0 + w + 8, y + 18, FMT.vndShort(v[ch]), "val");
      if (i) el("tspan", { class: "pctx", dx: 6 }, t).textContent = "+" + FMT.pct1(p[ch]);
      el("title", {}, bar).textContent = `${ch}: ${FMT.vnd(v[ch])}`;
      return [bar, t];
    });
  }

  function chartFee(F) {
    const v = F.basket.vnd, fee = F.fee.one_order_vnd, W = 440, x0 = 84, bw = 206, max = v.App + fee;
    const svg = chartSVG("ch-fee", W, 142, `Giỏ hàng ở chợ ${FMT.vnd(v["Chợ"])}, ở siêu thị ${FMT.vnd(v["Siêu thị"])}, qua app ${FMT.vnd(v.App)} cộng một lần phí giao ${FMT.vnd(fee)}.`);
    el("line", { x1: x0, x2: x0, y1: 2, y2: 120, class: "axis" }, svg);
    const bars = [], fees = [], texts = [];
    [["Chợ", v["Chợ"], 0], ["Siêu thị", v["Siêu thị"], 0], ["App kèm phí", v.App, fee]].forEach(([name, val, f], i) => {
      const y = 8 + i * 38, w = (val / max) * bw, tot = val + f;
      text(svg, x0 - 8, y + 19, name, "lab", "end");
      bars.push(el("rect", { x: x0, y, width: w, height: 26, rx: 4, fill: CH_COLOR[CH[i]], stroke: i === 2 ? C.st : "none", "stroke-width": 1 }, svg));
      if (f) fees.push(el("rect", { x: x0 + w + 2, y, width: Math.max((f / max) * bw, 6), height: 26, rx: 4, fill: C.grey }, svg));
      const t = text(svg, x0 + (tot / max) * bw + 10, y + 18, FMT.vndShort(tot), "val");
      if (i) el("tspan", { class: "pctx", dx: 6 }, t).textContent = "+" + FMT.pct1((tot / v["Chợ"] - 1) * 100);
      texts.push(t);
    });
    const note = text(svg, W - 2, 138, "phần xám là phí giao", "muted", "end");
    return { bars, fees, texts, note };
  }

  // Hình 16 as a dot plot: each food on one line, the wet market at 0, the supermarket and the app as two dots.
  // Each group sits in its own <g>, so the scene can fade the group that the reader did not pick.
  function chartItems(F) {
    const rows = F.app_by_item, W = 440, x0 = 118, x1 = 392, rh = 19, hh = 24, lg = 24;
    const sx = p => x0 + (p / 100) * (x1 - x0);
    const groups = [["Large channel gap", "Nhóm chênh lớn", C.cho, "large"], ["Small channel gap", "Nhóm chênh nhỏ", C.ink, "small"]];
    const H = lg + 2 * hh + rows.length * rh + 26;
    const svg = chartSVG("ch-items", W, H, "Biểu đồ chấm: giá siêu thị và giá app của từng món, tính bằng phần trăm cao hơn giá chợ. "
      + rows.map(r => `${r.name}: siêu thị +${r.super_pct}%, app +${r.app_pct}%`).join("; "));
    const leg = el("g", { class: "legend" }, svg);
    el("circle", { cx: 5, cy: 9, r: 3.5, fill: C.ink }, leg); text(leg, 13, 13, "Chợ", "muted");
    el("circle", { cx: 52, cy: 9, r: 5.5, fill: C.st, stroke: "#FFF8E8", "stroke-width": 1.4 }, leg); text(leg, 62, 13, "Siêu thị", "muted");
    el("circle", { cx: 126, cy: 9, r: 5.5, fill: C.app, stroke: C.st, "stroke-width": 1.2 }, leg); text(leg, 136, 13, "App", "muted");
    text(leg, W, 13, "% cao hơn giá chợ", "muted", "end");
    [0, 25, 50, 75, 100].forEach(p => {
      el("line", { x1: sx(p), x2: sx(p), y1: lg + hh - 2, y2: H - 22, class: p ? "grid" : "axis" }, svg);
      text(svg, sx(p), H - 6, p ? "+" + p + "%" : "giá chợ", "muted", "middle");
    });
    const out = [];
    let y = lg;
    groups.forEach(([g, name, col, key]) => {
      const grp = el("g", { class: "grp grp-" + key }, svg);
      const head = text(grp, 0, y + 15, `${name}, trung vị +${F.groups[g].app_median_pct}%`, "ghead grp-head");
      head.style.fill = col; head.dataset.f = key;
      el("title", {}, head).textContent = "Bấm để chỉ xem nhóm này";
      y += hh;
      rows.filter(r => r.group === g).forEach(r => {
        const cy = y + rh / 2;
        text(grp, x0 - 8, cy + 4, r.name, "lab", "end").style.fill = col;
        const line = el("line", { x1: sx(0), x2: sx(r.app_pct), y1: cy, y2: cy, stroke: C.light, "stroke-width": 3, "stroke-linecap": "round" }, grp);
        el("circle", { cx: sx(0), cy, r: 3, fill: C.ink }, grp);
        const ds = el("circle", { cx: sx(r.super_pct), cy, r: 5.5, fill: C.st, stroke: "#FFF8E8", "stroke-width": 1.4 }, grp);
        const da = el("circle", { cx: sx(r.app_pct), cy, r: 5.5, fill: C.app, stroke: C.st, "stroke-width": 1.2 }, grp);
        const t = text(grp, sx(r.app_pct) + 9, cy + 4, "+" + r.app_pct + "%", "val");
        el("title", {}, da).textContent = `${r.name}: siêu thị +${r.super_pct}%, app +${r.app_pct}%`;
        const labs = [];
        if (r.app_pct > 50 && r.super_pct >= .85 * r.app_pct) {       // the supermarket almost as dear as the app (tofu)
          const bg = el("rect", { x: sx(r.super_pct) - 132, y: cy - 8, width: 122, height: 15, rx: 3, class: "note-bg" }, grp);
          labs.push(bg, text(grp, sx(r.super_pct) - 12, cy + 3.5, "siêu thị gần bằng app", "note-in", "end"));
        }
        out.push({ line, ds, da, t, labs });
        y += rh;
      });
    });
    return out;
  }

  // Hình 19 as stacked bars: beef, the other six protein foods, and the five vegetables and fruit, in each channel
  function chartStructure(F) {
    const S = F.structure.by_channel, v = F.basket.vnd, W = 440, x0 = 78, bw = 262, max = v.App, k = bw / max;
    const svg = chartSVG("ch-struct", W, 150, "Cột chồng ngang: tiền giỏ hàng ở ba kênh, chia thành thịt bò, sáu món đạm khác và năm món rau củ quả. "
      + CH.map(ch => `${ch}: đạm ${S[ch].protein_pct}%, riêng thịt bò ${S[ch].beef_pct}%, rau củ quả ${S[ch].veg_pct}%`).join("; "));
    [["Thịt bò", C.cho, 0], ["Đạm khác (6 món)", C.grey, 66], ["Rau củ quả (5 món)", C.light, 196]].forEach(([n, col, dx]) => {
      el("rect", { x: x0 + dx, y: 2, width: 12, height: 12, rx: 2, fill: col }, svg);
      text(svg, x0 + dx + 17, 12, n, "muted");
    });
    const parts = [];
    CH.forEach((ch, i) => {
      const y = 26 + i * 40, s = S[ch], tot = v[ch];
      text(svg, x0 - 8, y + 19, ch, "lab", "end");
      let x = x0;
      [[s.beef_vnd, C.cho, "#FFF8E8"], [s.protein_vnd - s.beef_vnd, C.grey, "#FFF8E8"], [s.veg_vnd, C.light, C.ink]].forEach(([val, col, tc]) => {
        const w = val * k, r = el("rect", { x, y, width: Math.max(w - 2, 1), height: 28, fill: col }, svg);
        const t = text(svg, x + w / 2 - 1, y + 19, Math.round(val / tot * 100) + "%", "seg", "middle");
        t.style.fill = tc;
        el("title", {}, r).textContent = `${ch}: ${FMT.vnd(val)}`;
        parts.push([r, t]);
        x += w;
      });
      parts.push([null, text(svg, x + 8, y + 19, FMT.vndShort(tot), "val")]);
    });
    return parts;
  }

  // The money gap: the total on one bar split into the two groups of M6, then the gap of each food
  function chartSplit(F) {
    const S = F.saving, tot = S.app_minus_market_vnd, a = S.large_group_vnd, b = S.small_group_vnd, sa = a / tot, W = 440, bw = 420;
    const items = S.by_item, rh = 18, x0 = 116, iw = 244, imax = Math.max(...items.map(r => r.vnd));
    const svg = chartSVG("ch-split", W, 360,
      `Khoản app đắt hơn chợ ${FMT.vnd(tot)} mỗi giỏ: sáu món chênh lớn ${FMT.vnd(a)} (${S.large_group_share_pct}%), sáu món chênh nhỏ ${FMT.vnd(b)} (${S.small_group_share_pct}%). `
      + items.map(r => `${r.name} ${FMT.vnd(r.vnd)}`).join(", "));
    const head = text(svg, W / 2, 15, "Tổng tiền chênh của cả giỏ: ", "val", "middle");
    el("tspan", { class: "hv" }, head).textContent = FMT.vndShort(tot);
    el("tspan", { class: "tot-pct" }, head).textContent = " (100%)";
    el("path", { d: `M10 33 V25 H${10 + bw} V33`, fill: "none", stroke: C.ink, "stroke-width": 1.2 }, svg);
    const r1 = el("rect", { x: 10, y: 37, width: bw * sa - 2, height: 32, rx: 4, fill: C.cho }, svg);
    const r2 = el("rect", { x: 10 + bw * sa + 2, y: 37, width: bw * (1 - sa) - 2, height: 32, rx: 4, fill: C.ink }, svg);
    const t1 = text(svg, 10 + bw * sa / 2, 58, `Chênh lớn: ${FMT.vndShort(a)} (${S.large_group_share_pct}%)`, "inbar", "middle");
    const t2 = text(svg, 10 + bw * sa + bw * (1 - sa) / 2, 58, `Chênh nhỏ: ${FMT.vndShort(b)} (${S.small_group_share_pct}%)`, "inbar", "middle");
    const title = text(svg, 10, 92, "Số tiền app đắt hơn chợ của từng món trong một giỏ", "muted");
    const leg = el("g", {}, svg);
    el("rect", { x: 0, y: -9, width: 10, height: 10, rx: 2, fill: C.cho }, leg);
    text(leg, 14, 0, "Nhóm chênh lớn", "muted").style.fill = C.cho;
    el("rect", { x: 112, y: -9, width: 10, height: 10, rx: 2, fill: C.ink }, leg);
    text(leg, 126, 0, "Nhóm chênh nhỏ", "muted");
    let top = 102;
    const tw = title.getComputedTextLength(), lw = leg.getBBox().width;
    if (tw && lw && 10 + tw + 14 + lw <= W) leg.setAttribute("transform", `translate(${W - lw} 92)`);
    else { leg.setAttribute("transform", "translate(10 109)"); top = 118; }
    const bars = items.map((r, i) => {
      const y = top + i * rh, w = (r.vnd / imax) * iw, col = r.group === "Large channel gap" ? C.cho : C.ink;
      text(svg, x0 - 8, y + 12, r.name, "lab small", "end");
      const bar = el("rect", { x: x0, y: y + 2, width: w, height: rh - 6, rx: 3, fill: col }, svg);
      const t = text(svg, x0 + w + 6, y + 12, FMT.vndShort(r.vnd), "lab small");
      el("title", {}, bar).textContent = `${r.name}: app đắt hơn chợ ${FMT.vnd(r.vnd)} mỗi giỏ`;
      return [bar, t];
    });
    svg.setAttribute("viewBox", `0 0 ${W} ${top + items.length * rh + 4}`);
    return { r1, r2, t1, t2, bars };
  }

  function chartWeeks(F) {
    const W = 440, H = 220, x0 = 46, x1 = 380, y0 = 190, y1 = 14, lo = 950000, hi = 1450000, weeks = F.basket_weeks_all;
    const sx = w => x0 + ((w - 1) / 7) * (x1 - x0), sy = v => y0 - ((v - lo) / (hi - lo)) * (y0 - y1);
    const svg = chartSVG("ch-weeks", W, H + 16, "Biểu đồ đường: tiền giỏ hàng mỗi tuần ở ba kênh, từ tuần 1 đến tuần 8. App luôn cao nhất; điểm tuần 7 của app là ước tính, vẽ nét đứt.");
    [1000000, 1200000, 1400000].forEach(v => {
      el("line", { x1: x0, x2: x1, y1: sy(v), y2: sy(v), class: "grid" }, svg);
      text(svg, x0 - 6, sy(v) + 4, dec(v / 1e6, 1) + " tr", "muted", "end");
    });
    for (let w = 1; w <= 8; w++) text(svg, sx(w), y0 + 18, "T" + w, "muted", "middle");
    const lines = [], dots = [];
    CH.forEach(ch => {
      const vals = F.weekly.basket_vnd[ch];
      let d = "", pen = false;
      vals.forEach((v, i) => {
        if (v == null) { pen = false; return; }
        d += (pen ? "L" : "M") + sx(i + 1).toFixed(1) + " " + sy(v).toFixed(1);
        pen = true;
      });
      const p = el("path", { d, fill: "none", stroke: CH_COLOR[ch], "stroke-width": 3, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
      lines.push(p);
      vals.forEach((v, i) => {
        if (v == null) return;
        const c = el("circle", { cx: sx(i + 1), cy: sy(v), r: 4.5, fill: CH_COLOR[ch], stroke: ch === "App" ? C.st : "#FFF8E8", "stroke-width": 1.5 }, svg);
        el("title", {}, c).textContent = `${ch}, tuần ${i + 1}: ${FMT.vnd(v)}`;
        dots.push(c);
      });
      const lastI = vals.length - 1 - [...vals].reverse().findIndex(v => v != null);
      text(svg, sx(lastI + 1) + 10, sy(vals[lastI]) + 5, ch, "val");
    });
    // Week 7 on the app lacks a usable price of red tilapia: an estimate with the mean of weeks 6 and 8, drawn dashed
    const est = F.weekly.app_week7_estimate_vnd, appv = F.weekly.basket_vnd.App, extra = [];
    if (est && appv[5] != null && appv[7] != null && appv[6] == null) {
      const d = `M${sx(6).toFixed(1)} ${sy(appv[5]).toFixed(1)} L${sx(7).toFixed(1)} ${sy(est).toFixed(1)} L${sx(8).toFixed(1)} ${sy(appv[7]).toFixed(1)}`;
      extra.push(el("path", { d, fill: "none", stroke: C.app, "stroke-width": 2.6, "stroke-dasharray": "5 5", "stroke-linecap": "round" }, svg));
      const c = el("circle", { cx: sx(7), cy: sy(est), r: 4.5, fill: "#FFF8E8", stroke: C.st, "stroke-width": 1.5 }, svg);
      el("title", {}, c).textContent = `App, tuần 7: khoảng ${FMT.vnd(est)}, ước tính`;
      extra.push(c, text(svg, sx(7), sy(est) - 10, "ước tính", "muted", "middle"));
    }
    return { lines, dots, extra };
  }

  function chartDist(F) {
    const rows = F.districts.items, W = 470, xz = 292, sc = 12, rh = 20;
    const svg = chartSVG("ch-dist", W, rows.length * rh + 30,
      "Chênh lệch giá giữa Quận 10 và Quận 3 của từng món: " + rows.map(r => `${r.name} ${dec(r.gap_pct, 1)}%`).join(", "));
    el("rect", { x: xz - 5 * sc, y: 0, width: 10 * sc, height: rows.length * rh + 4, fill: "#F3E5C6" }, svg);
    el("line", { x1: xz, x2: xz, y1: 0, y2: rows.length * rh + 4, class: "axis" }, svg);
    text(svg, xz - 5 * sc, rows.length * rh + 22, "−5%", "muted", "middle");
    text(svg, xz + 5 * sc, rows.length * rh + 22, "+5%", "muted", "middle");
    text(svg, W - 2, rows.length * rh + 22, "Quận 10 đắt hơn", "muted", "end");
    text(svg, 10, rows.length * rh + 22, "Quận 3 đắt hơn", "muted");
    return rows.map((r, i) => {
      const y = 2 + i * rh, w = Math.abs(r.gap_pct) * sc, top = i === 0;
      text(svg, 10, y + 13, r.name, "lab");
      const bar = el("rect", { x: r.gap_pct >= 0 ? xz : xz - w, y: y + 3, width: w, height: rh - 7, rx: 3, fill: top ? C.cho : C.grey }, svg);
      const t = text(svg, r.gap_pct >= 0 ? xz + w + 5 : xz - w - 5, y + 13, (r.gap_pct > 0 ? "+" : r.gap_pct < 0 ? "−" : "") + dec(Math.abs(r.gap_pct), 1) + "%", top ? "val" : "lab", r.gap_pct >= 0 ? "start" : "end");
      el("title", {}, bar).textContent = `${r.name}: ${dec(r.gap_pct, 1)}%`;
      return [bar, t, r.gap_pct];
    });
  }

  function chartCPI(F) {
    const ch = F.cpi.basket_change_pct, rows = [["Chợ, 8 tuần", ch["Chợ"], C.cho], ["Siêu thị, 8 tuần", ch["Siêu thị"], C.st], ["App, 8 tuần", ch.App, C.app],
                                                 ["CPI thực phẩm, tháng 10", F.cpi.cpi_october_pct, C.grey]];
    const W = 440, xz = 280, sc = 20, rh = 30;
    const svg = chartSVG("ch-cpi", W, rows.length * rh + 26, "Thay đổi so với tuần đầu: " + rows.map(r => `${r[0]} ${dec(r[1], 1)}%`).join(", "));
    el("line", { x1: xz, x2: xz, y1: 0, y2: rows.length * rh, class: "axis" }, svg);
    text(svg, xz, rows.length * rh + 18, "0%", "muted", "middle");
    return rows.map(([name, v, col], i) => {
      const y = 4 + i * rh, w = Math.abs(v) * sc;
      text(svg, 6, y + 17, name, "lab");
      const bar = el("rect", { x: v >= 0 ? xz : xz - w, y: y + 2, width: Math.max(w, 2), height: rh - 10, rx: 3, fill: col, stroke: col === C.app ? C.st : "none", "stroke-width": 1 }, svg);
      const t = text(svg, v >= 0 ? xz + w + 6 : xz - w - 6, y + 17, (v > 0 ? "+" : v < 0 ? "−" : "") + dec(Math.abs(v), Math.abs(v) < 1 ? 2 : 1) + "%", "val", v >= 0 ? "start" : "end");
      return [bar, t, v];
    });
  }

  /* ---------------------------------------------------------------- scene timelines */

  const timelines = [];
  function scene(id, build) {
    const sec = document.getElementById(id);
    const tl = gsap.timeline({ paused: true });
    const card = $(".card", sec);
    if (card) {
      tl.from(card, { x: 70, opacity: 0, duration: .8, ease: "power3.out" }, 0);
      const b = document.createElement("button");
      b.className = "replay"; b.type = "button"; b.textContent = "Xem lại";
      b.addEventListener("click", () => tl.restart());
      card.appendChild(b);
    }
    build(tl, sec);
    timelines.push(tl);
    if (REDUCED) { tl.progress(1); return; }
    SCENE_TL.set(sec, tl);
    playObserver.observe(sec);
    resetObserver.observe(sec);
  }
  // A scene plays when its top passes 65% of the window, and resets when it is fully below the window again,
  // so that it plays again the next time the reader moves forward. A refresh of the page layout never resets it.
  const SCENE_TL = new Map();
  const playObserver = new IntersectionObserver(entries => entries.forEach(e => {
    const tl = SCENE_TL.get(e.target);
    if (e.isIntersecting && tl.progress() === 0 && !tl.isActive()) { window.__restarts = (window.__restarts || 0) + 1; tl.play(); }
  }), { rootMargin: "0px 0px -35% 0px", threshold: 0 });
  const resetObserver = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) { window.__resets = (window.__resets || 0) + 1; SCENE_TL.get(e.target).pause(0); }
  }), { threshold: 0 });
  const walk = (st, on) => () => st.classList.toggle("walking", on);
  function countTo(tl, node, value, f, at, dur = 1.2) {
    const o = { v: 0 };
    tl.to(o, { v: value, duration: dur, ease: "power1.out", onUpdate: () => { node.textContent = f(o.v); } }, at);
    tl.call(() => { node.textContent = f(value); }, null, at + dur);
  }

  function build(F, B) {
    /* cover */
    scene("s-cong", (tl, sec) => {
      tl.from($$(".frame-top .cl", sec), { y: -170, opacity: 0, stagger: .12, duration: 1.1, ease: "back.out(1.4)" }, 0)
        .from($(".village", sec), { y: 70, opacity: 0, duration: 1.3, ease: "power2.out" }, .1)
        .from($(".cho-da", sec), { scale: .9, opacity: 0, y: 30, transformOrigin: "50% 100%", duration: 1.3, ease: "power3.out" }, .35)
        .from($$("h1 span", sec), { y: 70, opacity: 0, rotation: -8, stagger: .13, duration: .85, ease: "back.out(2)" }, .6)
        .from($$(".eyebrow, .cover-sub", sec), { y: 20, opacity: 0, stagger: .2, duration: .7 }, 1.1)
        .from($(".trau", sec), { x: -240, opacity: 0, duration: 2.4, ease: "power2.out" }, .4)
        .from($(".kite-l", sec), { x: 90, y: 300, rotation: 35, opacity: 0, duration: 2.4, ease: "power2.out" }, 1)
        .from($(".kite-r", sec), { x: -60, y: 260, rotation: -30, opacity: 0, duration: 2.4, ease: "power2.out" }, 1.2)
        .from($(".scroll-hint", sec), { opacity: 0, y: 12, duration: .6 }, 2);
    });

    /* An at UEH */
    scene("s-an", (tl, sec) => {
      const slot = $(".an-slot", sec), st = $(".student", slot), win = $(".windows", sec);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
        if (r === 3 && (c === 2 || c === 3)) continue;
        el("rect", { x: 452 + c * 64, y: 150 + r * 50, width: 40, height: 30, rx: 3 }, win);
      }
      tl.from($(".ueh", sec), { y: 70, opacity: 0, duration: .9, ease: "power2.out" }, 0)
        .from($$(".windows rect", sec), { opacity: 0, stagger: { each: .03, from: "random" }, duration: .25 }, .4)
        .call(walk(st, true), null, .5)
        .fromTo(slot, { x: -150 }, { x: +slot.dataset.x, duration: 2.3, ease: "none" }, .5)
        .call(() => { st.classList.remove("walking"); st.classList.remove("waving"); void st.offsetWidth; st.classList.add("waving"); }, null, 2.8)
        .from($(".bubble", sec), { scale: 0, transformOrigin: "30% 100%", duration: .6, ease: "back.out(2)" }, 3)
        .from($$(".bi", sec), { y: 24, opacity: 0, stagger: .3, duration: .45, ease: "back.out(2)" }, 3.4)
        .from($(".qmark", sec), { scale: 0, rotation: -40, transformOrigin: "50% 50%", duration: .5, ease: "back.out(3)" }, 4.4);
    });

    /* the basket */
    scene("s-gio", (tl, sec) => {
      const chips = $(".chips", sec);
      ITEMS.forEach(([c, n]) => {
        const li = document.createElement("li");
        li.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#i-${c}"/></svg>${n}`;
        chips.appendChild(li);
      });
      const g = $(".items-fall", sec), slot = $(".an-slot", sec), st = $(".student", slot);
      const items = ITEMS.map(([c], i) => {
        const tx = 372 + (i % 6) * 40 + (i >= 6 ? 20 : 0), ty = i < 6 ? 318 : 292;
        const u = useItem(g, c, tx, ty, 64);
        return u;
      });
      tl.from($(".basket-big", sec), { y: 80, opacity: 0, duration: .7, ease: "back.out(1.6)" }, .1)
        .call(walk(st, true), null, .1)
        .fromTo(slot, { x: 1100 }, { x: +slot.dataset.x, duration: 1.4, ease: "none" }, .1)
        .call(walk(st, false), null, 1.5)
        .from(items, { y: -360, rotation: () => gsap.utils.random(-50, 50), transformOrigin: "50% 50%", opacity: 0, stagger: .17, duration: .75, ease: "bounce.out" }, .6)
        .from($$("li", chips), { scale: .4, opacity: 0, stagger: .17, duration: .4, ease: "back.out(2)" }, .7);
      $$(".count", sec).forEach((n, i) => countTo(tl, n, get(F, n.dataset.fact), FMT.int, 1 + i * .3, 1.6));
    });

    /* three places to buy */
    scene("s-mua", (tl, sec) => {
      const slot = $(".an-slot", sec), st = $(".student", slot), tags = $(".tags", sec), bars = chartBasket(F);
      const stops = [["Chợ", 170], ["Siêu thị", 495], ["App", 845]];
      const v = F.basket.vnd, pct = F.basket.pct_over_market;
      tl.from($$(".shop", sec), { y: 90, opacity: 0, stagger: .12, duration: .55, ease: "back.out(1.4)" }, 0);
      bars.forEach(([b, t]) => { gsap.set(b, { scaleX: 0, transformOrigin: "0% 50%" }); gsap.set(t, { opacity: 0 }); });
      let at = .45, x = -80;
      stops.forEach(([ch, sx], i) => {
        const tg = el("g", { class: "ptag", transform: `translate(${sx} 0)` }, tags);
        tg.innerHTML = `<line x1="0" y1="0" x2="0" y2="44" stroke="#211B17" stroke-width="2"/>
          <rect x="-98" y="44" width="196" height="74" rx="12" fill="#FFF8E8" stroke="${CH_COLOR[ch]}" stroke-width="4"/>
          <circle cx="0" cy="54" r="5" fill="#211B17"/>
          <text x="0" y="86" text-anchor="middle" class="tag-price">0đ</text>
          <text x="0" y="108" text-anchor="middle" class="tag-pct">${i ? "đắt hơn chợ " + FMT.pct1(pct[ch]) : "tiền cả giỏ hàng"}</text>`;
        const walkDur = Math.abs(sx - x) / 650;
        tl.call(walk(st, true), null, at)
          .fromTo(slot, { x }, { x: sx - 60, duration: walkDur, ease: "none" }, at)
          .call(walk(st, false), null, at + walkDur);
        at += walkDur;
        if (ch === "App") tl.to($(".app-btn", sec), { scale: 1.15, transformOrigin: "50% 50%", yoyo: true, repeat: 1, duration: .14 }, at);
        tl.from(tg, { y: -150, rotation: -12, transformOrigin: "50% 0%", duration: .6, ease: "elastic.out(1, .5)" }, at + .05);
        countTo(tl, $(".tag-price", tg), v[ch], FMT.vndShort, at + .1, .55);
        tl.to(bars[i][0], { scaleX: 1, duration: .5, ease: "power2.out" }, at + .1).to(bars[i][1], { opacity: 1, duration: .25 }, at + .5);
        x = sx - 60; at += .7;
      });
    });

    /* delivery fee */
    scene("s-phi", (tl, sec) => {
      const bike = $(".bike", sec), wheels = $$(".wheel", sec), parcel = $(".parcel", sec), coin = $(".fee-coin", sec), c = chartFee(F);
      const feeTag = el("g", { class: "fee-tag", transform: "translate(700 170)", opacity: 0 }, $("svg", sec));
      feeTag.innerHTML = `<rect x="-120" y="-40" width="240" height="70" rx="14" fill="#FFF8E8" stroke="${C.grey}" stroke-width="4"/>
        <text x="0" y="-6" text-anchor="middle" class="tag-pct">phí giao một đơn</text><text x="0" y="22" text-anchor="middle" class="tag-price">+0đ</text>`;
      gsap.set([...c.bars, ...c.fees], { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(wheels, { transformOrigin: "50% 50%" });
      gsap.set([...c.texts, c.note], { opacity: 0 });
      tl.from($(".house", sec), { y: 60, opacity: 0, duration: .8 }, 0)
        .fromTo(bike, { x: 1100 }, { x: 560, duration: 2, ease: "power2.out" }, .4)
        .call(() => bike.classList.add("running"), null, .4).call(() => bike.classList.remove("running"), null, 2.3)
        .fromTo(wheels, { rotation: 0 }, { rotation: -900, duration: 2, ease: "power2.out" }, .4)
        .to(bike, { y: "-=6", yoyo: true, repeat: 5, duration: .15 }, .4)
        .fromTo(parcel, { x: 640, y: 300, opacity: 0 }, { opacity: 1, duration: .2 }, 2.4)
        .to(parcel, { x: 380, y: 330, duration: .9, ease: "power2.inOut" }, 2.6)
        .fromTo(coin, { x: 400, y: 300, opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .3 }, 3.4)
        .to(coin, { motionPath: { path: [{ x: 520, y: 140 }, { x: 640, y: 140 }], curviness: 1.2 }, duration: .9, ease: "power1.inOut" }, 3.6)
        .to(feeTag, { opacity: 1, duration: .3 }, 4.2)
        .to(coin, { opacity: 0, duration: .3 }, 4.4)
        .to(c.bars, { scaleX: 1, stagger: .35, duration: .7 }, 1).to(c.texts.slice(0, 2), { opacity: 1, stagger: .35, duration: .3 }, 1.6)
        .to(c.fees, { scaleX: 1, duration: .5 }, 4.3).to([c.texts[2], c.note], { opacity: 1, duration: .3 }, 4.8);
      countTo(tl, $(".tag-price", feeTag), F.fee.one_order_vnd, v => "+" + FMT.vndShort(v), 4.2, .8);
    });

    /* item by item */
    scene("s-mon", (tl, sec) => {
      const rows = chartItems(F), G = F.groups, L = G["Large channel gap"].app_median_pct, Sm = G["Small channel gap"].app_median_pct;
      const pole = $(".mon-pole", sec), bl = $(".bk-large", sec), bs = $(".bk-small", sec);
      // the carrying pole tilts towards the basket of the large gap; the baskets hang straight down from its ends
      const place = a => {
        const r = a * Math.PI / 180, c = Math.cos(r) * 330, s = Math.sin(r) * 330;
        pole.setAttribute("transform", `rotate(${a.toFixed(2)} 500 196)`);
        bl.setAttribute("transform", `translate(${(500 - c).toFixed(1)} ${(196 - s).toFixed(1)})`);
        bs.setAttribute("transform", `translate(${(500 + c).toFixed(1)} ${(196 + s).toFixed(1)})`);
      };
      const ang = { a: 0 };
      place(0);
      $(".bd-n", bl).textContent = "+" + L + "%";
      $(".bd-n", bs).textContent = "+" + Sm + "%";
      $(".mon-tabs [data-f='large']", sec).textContent = "Nhóm +" + L + "%";
      $(".mon-tabs [data-f='small']", sec).textContent = "Nhóm +" + Sm + "%";
      const slots = [[-40, 84], [40, 84], [-84, 106], [-28, 106], [28, 106], [84, 106]], icons = [];
      [[bl, G["Large channel gap"].codes], [bs, G["Small channel gap"].codes]].forEach(([b, codes]) => {
        const holder = $(".bk-items", b);
        codes.forEach((c, i) => icons.push(useItem(holder, c, slots[i][0] - 27, slots[i][1], 54)));
      });

      // the info box follows the choice of the reader
      const info = $(".mon-info", sec), tabs = $$(".mon-tabs button", sec), byCode = c => F.app_by_item.find(r => r.code === c);
      const top2 = F.app_by_item.filter(r => r.group === "Large channel gap").slice(0, 2);
      const meat = [["SP06", "gà ta"], ["SP05", "thịt bò"], ["SP01", "thịt ba chỉ"]].map(([c, n]) => Object.assign({ n }, byCode(c)))
        .sort((p, q) => p.super_pct - q.super_pct);
      const meatApp = meat.map(r => r.app_pct);
      const TXT = {
        all: ["Hai nhóm món", `Nhóm chênh lớn gồm rau củ quả, đậu hũ và cá diêu hồng, qua app đắt hơn chợ trung vị ${L}%. Nhóm chênh nhỏ gồm thịt, cá thu, trứng và khoai tây, qua app chỉ đắt hơn trung vị ${Sm}%.`],
        large: [`Nhóm chênh lớn, trung vị +${L}%`, `${top2[0].name} (+${top2[0].app_pct}%) và ${top2[1].name.toLowerCase()} (+${top2[1].app_pct}%) qua app `
          + (top2[1].app_pct >= 85 ? "đắt gần gấp đôi giá chợ." : "đắt hơn chợ nhiều nhất.") + ` Riêng đậu hũ ở siêu thị cũng đắt hơn chợ ${F.supermarket.tofu_pct}%, gần bằng giá app.`],
        small: [`Nhóm chênh nhỏ, trung vị +${Sm}%`, `Ở siêu thị, ${meat[0].n} (+${meat[0].super_pct}%), ${meat[1].n} (+${meat[1].super_pct}%) và ${meat[2].n} (+${meat[2].super_pct}%) gần bằng giá chợ. `
          + `Qua app, ba loại thịt này chỉ đắt hơn chợ ${Math.min(...meatApp)}% đến ${Math.max(...meatApp)}%.`],
      };
      function setFocus(f, animate = true) {
        sec.dataset.focus = f;
        tabs.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === f)));
        const fill = () => { info.dataset.f = f; $(".mi-head b", info).textContent = TXT[f][0]; $(".mi-text", info).textContent = TXT[f][1]; };
        if (animate && !REDUCED) gsap.timeline().to(info, { opacity: 0, y: 6, duration: .14, onComplete: fill }).to(info, { opacity: 1, y: 0, duration: .26 });
        else fill();
      }
      setFocus("all", false);
      tabs.forEach(b => b.addEventListener("click", () => setFocus(b.dataset.f)));
      const toggle = f => () => setFocus(sec.dataset.focus === f ? "all" : f);
      [[bl, "large"], [bs, "small"]].forEach(([b, f]) => {
        b.addEventListener("click", toggle(f));
        b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); toggle(f)(); } });
      });
      $$(".grp-head", sec).forEach(h => h.addEventListener("click", toggle(h.dataset.f)));

      rows.forEach(r => { gsap.set(r.line, { scaleX: 0, transformOrigin: "0% 50%" }); gsap.set([r.ds, r.da], { scale: 0, transformOrigin: "50% 50%" }); gsap.set([r.t, ...r.labs], { opacity: 0 }); });
      tl.from([pole, bl, bs], { opacity: 0, duration: .5, clearProps: "opacity" }, 0)
        .from(icons, { y: "-=240", opacity: 0, stagger: .08, duration: .6, ease: "bounce.out" }, .3)
        .fromTo(ang, { a: 0 }, { a: -8, duration: 1.6, ease: "elastic.out(1, .45)", onUpdate: () => place(ang.a) }, 1.4)
        .from($$(".bd", sec), { scale: 0, transformOrigin: "50% 50%", stagger: .2, duration: .5, ease: "back.out(2)" }, 1.5)
        .from([$(".mon-ui", sec), info], { y: 14, opacity: 0, stagger: .15, duration: .5 }, 1.8);
      rows.forEach((r, i) => tl.to(r.line, { scaleX: 1, duration: .5, ease: "power2.out" }, 1 + i * .08).to([r.ds, r.da], { scale: 1, duration: .3, ease: "back.out(3)" }, 1.3 + i * .08)
        .to([r.t, ...r.labs], { opacity: 1, duration: .25 }, 1.45 + i * .08));
    });

    /* what the basket is made of: a hanging balance */
    scene("s-cocau", (tl, sec) => {
      tl.timeScale(1.5);
      const beam = $(".bal-beam", sec), pl = $(".pan-l", sec), pr = $(".pan-r", sec), parts = chartStructure(F), st = F.structure.by_channel["Chợ"];
      const place = a => {
        const r = a * Math.PI / 180, c = Math.cos(r) * 260, s = Math.sin(r) * 260;
        beam.setAttribute("transform", `rotate(${a.toFixed(2)} 500 120)`);
        pl.setAttribute("transform", `translate(${(500 - c).toFixed(1)} ${(120 - s).toFixed(1)})`);
        pr.setAttribute("transform", `translate(${(500 + c).toFixed(1)} ${(120 + s).toFixed(1)})`);
      };
      const ang = { a: 0 };
      place(0);
      parts.forEach(([r, t]) => { if (r) gsap.set(r, { scaleX: 0, transformOrigin: "0% 50%" }); gsap.set(t, { opacity: 0 }); });
      tl.from($(".bal-post", sec), { y: 60, opacity: 0, duration: .7, ease: "back.out(1.4)" }, 0)
        .from([beam, pl, pr], { opacity: 0, duration: .5 }, .3)
        .from($$(".pan-l .pi", sec), { y: -260, opacity: 0, stagger: .12, duration: .6, ease: "bounce.out" }, .7)
        .from($$(".pan-r .pi", sec), { y: -260, opacity: 0, stagger: .12, duration: .6, ease: "bounce.out" }, .8)
        .fromTo(ang, { a: 0 }, { a: -10, duration: 1.6, ease: "elastic.out(1, .4)", onUpdate: () => place(ang.a) }, 1.8);
      countTo(tl, $(".pct-l", sec), st.protein_pct, FMT.pct0, 1.8, 1.3);
      countTo(tl, $(".pct-r", sec), st.veg_pct, FMT.pct0, 1.8, 1.3);
      parts.forEach(([r, t], i) => { if (r) tl.to(r, { scaleX: 1, duration: .45 }, .9 + i * .1); tl.to(t, { opacity: 1, duration: .25 }, 1.2 + i * .1); });
    });

    /* percent and money */
    scene("s-tien", (tl, sec) => {
      tl.timeScale(1.5);
      const g = $(".coins", sec), N = 24, share = F.saving.large_group_vnd / F.saving.app_minus_market_vnd, nA = Math.round(N * share);
      const coins = [];
      for (let i = 0; i < N; i++) {
        const c = el("g", { class: "scoin" }, g);
        c.innerHTML = `<rect x="-44" y="0" width="88" height="12" fill="#C9973F"/><ellipse cx="0" cy="12" rx="44" ry="11" fill="#B8862E"/><ellipse cx="0" cy="0" rx="44" ry="11" fill="url(#gGold)" stroke="#B8862E" stroke-width="2"/><rect x="-6" y="-4" width="12" height="8" fill="#211B17"/>`;
        coins.push(c);
      }
      const s = chartSplit(F), pa = $(".pile-a", sec), pb = $(".pile-b", sec);
      gsap.set([s.r1, s.r2], { scaleX: 0, transformOrigin: "0% 50%" }); gsap.set([s.t1, s.t2], { opacity: 0 });
      s.bars.forEach(([b, t]) => { gsap.set(b, { scaleX: 0, transformOrigin: "0% 50%" }); gsap.set(t, { opacity: 0 }); });
      coins.forEach((c, i) => {
        tl.fromTo(c, { x: 500, y: -60, opacity: 0 }, { x: 500, y: 470 - i * 13, opacity: 1, duration: .35, ease: "bounce.out" }, .4 + i * .06);
      });
      coins.forEach((c, i) => {
        const left = i < nA, k = left ? i : i - nA;
        tl.to(c, { x: left ? 300 : 700, y: 470 - k * 13, duration: .7, ease: "power2.inOut" }, 2.4 + i * .03);
      });
      countTo(tl, pa, F.saving.large_group_vnd, FMT.vndShort, 3.2, 1);
      countTo(tl, pb, F.saving.app_minus_market_vnd - F.saving.large_group_vnd, FMT.vndShort, 3.2, 1);
      tl.to(s.r1, { scaleX: 1, duration: .7 }, 3.3).to(s.r2, { scaleX: 1, duration: .7 }, 3.6).to([s.t1, s.t2], { opacity: 1, stagger: .2, duration: .3 }, 4);
      s.bars.forEach(([b, t], i) => tl.to(b, { scaleX: 1, duration: .4 }, 4.3 + i * .07).to(t, { opacity: 1, duration: .2 }, 4.5 + i * .07));
    });

    /* eight weeks */
    scene("s-tuan", (tl, sec) => {
      const page = $(".cal-page", sec), pageNum = $(".cal-page .cal-num", sec), under = $(".calendar > .cal-num", sec), c = chartWeeks(F);
      c.lines.forEach(p => { const L = p.getTotalLength() || 600; gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
      gsap.set(c.dots, { scale: 0, transformOrigin: "50% 50%" });
      gsap.set(c.extra, { opacity: 0 });
      tl.from($(".calendar", sec), { y: 80, opacity: 0, duration: .7, ease: "back.out(1.5)" }, 0);
      for (let w = 1; w < 8; w++) {
        const at = .7 + (w - 1) * .42;
        tl.call(() => { pageNum.textContent = w; under.textContent = w + 1; gsap.set(page, { scaleY: 1, opacity: 1 }); }, null, at)
          .to(page, { scaleY: 0, transformOrigin: "50% 0%", opacity: .2, duration: .34, ease: "power2.in" }, at + .02);
      }
      tl.call(() => { pageNum.textContent = 8; under.textContent = 8; gsap.set(page, { scaleY: 1, opacity: 1 }); }, null, 3.7);
      c.lines.forEach((p, i) => tl.to(p, { strokeDashoffset: 0, duration: 2.6, ease: "none" }, .8 + i * .15));
      tl.to(c.dots, { scale: 1, stagger: .05, duration: .25, ease: "back.out(3)" }, .9).to(c.extra, { opacity: 1, duration: .5 }, 3.4);
    });

    /* two districts */
    scene("s-quan", (tl, sec) => {
      const route = $(".route-path", sec), cyc = $(".cyclist", sec), rows = chartDist(F);
      const L = route.getTotalLength();
      gsap.set(route, { strokeDasharray: "14 12" });
      rows.forEach(([b, t]) => { gsap.set(b, { scaleX: 0, transformOrigin: +b.getAttribute("x") < 292 ? "100% 50%" : "0% 50%" }); gsap.set(t, { opacity: 0 }); });
      tl.from($$(".d3, .d10", sec), { scale: .6, opacity: 0, transformOrigin: "50% 50%", stagger: .2, duration: .7, ease: "back.out(1.6)" }, 0)
        .from($$(".pin", sec), { y: "-=80", opacity: 0, stagger: .2, duration: .7, ease: "bounce.out" }, .6)
        .from(route, { opacity: 0, duration: .4 }, 1.4)
        .fromTo(cyc, { opacity: 0 }, { opacity: 1, duration: .2 }, 1.6)
        .to(cyc, { motionPath: { path: route, align: route, alignOrigin: [.5, 1], autoRotate: false }, duration: 3, ease: "power1.inOut" }, 1.6);
      rows.forEach(([b, t], i) => tl.to(b, { scaleX: 1, duration: .5 }, 1 + i * .08).to(t, { opacity: 1, duration: .2 }, 1.4 + i * .08));
      void L;
    });

    /* CPI */
    scene("s-cpi", (tl, sec) => {
      const ticks = $(".ticks", sec);
      for (let i = 0; i <= 12; i++) {
        const a = -120 + i * 20;
        el("line", { x1: 0, y1: -134, x2: 0, y2: i % 3 ? -120 : -110, stroke: "#211B17", "stroke-width": i % 3 ? 2 : 4, transform: `rotate(${a})` }, ticks);
      }
      const needle = $(".needle", sec), rows = chartCPI(F);
      gsap.set(needle, { transformOrigin: "50% 90.91%" });             // the pivot is the centre of the dial
      rows.forEach(([b, t, v]) => { gsap.set(b, { scaleX: 0, transformOrigin: v >= 0 ? "0% 50%" : "100% 50%" }); gsap.set(t, { opacity: 0 }); });
      tl.from($(".scale", sec), { y: 80, opacity: 0, duration: .8, ease: "back.out(1.4)" }, 0)
        .fromTo(needle, { rotation: -100 }, { rotation: 70, duration: .9, ease: "power2.inOut" }, .6)
        .to(needle, { rotation: -55, duration: .8, ease: "power2.inOut" }, 1.5)
        .to(needle, { rotation: 30, duration: .7, ease: "power2.inOut" }, 2.3)
        .to(needle, { rotation: 4, duration: 1.2, ease: "elastic.out(1, .3)" }, 3);
      rows.forEach(([b, t], i) => tl.to(b, { scaleX: 1, duration: .6 }, 1 + i * .3).to(t, { opacity: 1, duration: .25 }, 1.5 + i * .3));
    });

    /* 2D and 3D */
    scene("s-thu", (tl, sec) => {
      $$(".wticks", sec).forEach(g => {
        for (let i = 0; i < 12; i++) el("line", { x1: 0, y1: -126, x2: 0, y2: i % 3 ? -114 : -104, stroke: "#211B17", "stroke-width": i % 3 ? 2 : 4, transform: `rotate(${i * 30})` }, g);
      });
      const t2 = F.test.median_s["2D"], t3 = F.test.median_s["3D"], full = 30, k = .14;   // one turn = 30 seconds
      [[".w2d", t2], [".w3d", t3]].forEach(([w, secs]) => {
        const hand = $(`${w} .hand`, sec), label = $(`${w} .wtime`, sec);
        gsap.set(hand, { transformOrigin: "50% 93.65%" });              // the pivot is the centre of the watch
        tl.fromTo(hand, { rotation: 0 }, { rotation: (secs / full) * 360, duration: secs * k, ease: "none" }, .8);
        countTo(tl, label, secs, v => dec(v, 1).replace(",0", "") + " giây", .8, secs * k);
      });
      tl.from($$(".watch", sec), { y: 60, opacity: 0, stagger: .2, duration: .6, ease: "back.out(1.6)" }, 0)
        .to($(".w2d", sec), { scale: 1.06, transformOrigin: "50% 50%", yoyo: true, repeat: 1, duration: .2 }, .8 + t2 * k)
        .to($(".w3d", sec), { scale: 1.06, transformOrigin: "50% 50%", yoyo: true, repeat: 1, duration: .2 }, .8 + t3 * k);
    });

    /* advice */
    scene("s-goiy", (tl, sec) => {
      const slot = $(".an-slot", sec), st = $(".student", slot);
      tl.from($(".kitchen", sec), { y: 50, opacity: 0, duration: .8 }, 0)
        .call(walk(st, true), null, .4)
        .fromTo(slot, { x: 1080 }, { x: +slot.dataset.x, duration: 1.6, ease: "none" }, .4)
        .call(() => { st.classList.remove("walking"); st.classList.add("waving"); }, null, 2)
        .from($$(".advice li", sec), { x: 40, opacity: 0, stagger: .35, duration: .6 }, .8)
        .from($(".limits", sec), { opacity: 0, y: 16, duration: .6 }, 2.1);
    });

    /* the conclusion: An's dinner */
    scene("s-ketluan", (tl, sec) => {
      const slot = $(".an-slot", sec), st = $(".student", slot);
      tl.from($(".room", sec), { y: 40, opacity: 0, duration: .8 }, 0)
        .from($(".scroll-paper", sec), { scaleY: 0, transformOrigin: "50% 0%", duration: 1, ease: "power2.out" }, .4)
        .from($(".dinner", sec), { y: 50, opacity: 0, duration: .8, ease: "back.out(1.5)" }, .8)
        .call(walk(st, true), null, 1)
        .fromTo(slot, { x: 1080 }, { x: +slot.dataset.x, duration: 1.6, ease: "none" }, 1)
        .call(() => { st.classList.remove("walking"); st.classList.remove("waving"); void st.offsetWidth; st.classList.add("waving"); }, null, 2.6)
        .from($(".motto", sec), { y: 20, opacity: 0, duration: .8, ease: "power2.out" }, 2.2);
    });

    /* your turn: the basket explorer of M9 (chon.js) */
    scene("s-chon", (tl, sec) => window.P10Chon.build(tl, sec, F, B, REDUCED));

    /* end */
    scene("s-ket", (tl, sec) => {
      tl.from($$(".frame-top .cl", sec), { y: -170, opacity: 0, stagger: .1, duration: 1 }, 0)
        .from($(".village", sec), { y: 70, opacity: 0, duration: 1.1, ease: "power2.out" }, 0)
        .from($(".end-card", sec), { scale: .85, opacity: 0, duration: .9, ease: "back.out(1.6)" }, .4);
      $(".restart", sec).addEventListener("click", () => window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" }));
    });
  }

  /* ---------------------------------------------------------------- the market under the banyan stands on the fields */
  // The drawing grows to fill the room between the subtitle and the fields of the village, and its yard sits on the line
  // of the fields. The village drawing is cut to its height, so that line is always 148/300 of its height above its bottom.
  function placeMarket() {
    const sec = document.getElementById("s-cong"), m = sec && $(".cho-da", sec), sub = sec && $(".cover-sub", sec), vil = sec && $(".village", sec);
    if (!m || !sub || !vil) return;
    function fit() {
      const moved = [m, sub, vil], kept = moved.map(e => e.style.transform);
      moved.forEach(e => { e.style.transform = "none"; });
      const S = sec.getBoundingClientRect(), t = sub.getBoundingClientRect(), v = vil.getBoundingClientRect();
      moved.forEach((e, i) => { e.style.transform = kept[i]; });
      const horizon = v.bottom - v.height * 148 / 300 - S.top;
      const room = horizon - (t.bottom - S.top) - 12;
      const w = Math.max(90, Math.min(S.width * .94, 660, room * 600 / 392));
      Object.assign(m.style, { width: w + "px", height: (w * 400 / 600) + "px", left: (S.width - w) / 2 + "px", right: "auto", bottom: "auto",
                               margin: "0", top: (horizon + 3 - w * 392 / 600) + "px" });
    }
    fit();
    window.addEventListener("resize", () => requestAnimationFrame(fit));
    window.addEventListener("load", fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  /* ---------------------------------------------------------------- the kite strings of the cover follow the kites */

  function kiteStrings() {
    const sec = document.getElementById("s-cong"), svg = sec && $(".strings", sec);
    if (!svg) return;
    const lines = [$(".str-l", svg), $(".str-r", svg)];
    const ends = [[".kite-l", ".kite-l .bridle", ".trau .hand"], [".kite-r", ".kite-r .bridle", null]];
    let on = false;
    function draw() {
      const R = sec.getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${R.width} ${R.height}`);
      ends.forEach(([kite, bridle, hand], i) => {
        const a = $(bridle, sec).getBoundingClientRect();
        const x2 = a.left + a.width / 2 - R.left, y2 = a.top + a.height / 2 - R.top;
        let x1 = R.width * .985, y1 = R.height * .8;          // the second string goes down behind the bamboo on the right
        if (hand) { const b = $(hand, sec).getBoundingClientRect(); x1 = b.left + b.width / 2 - R.left; y1 = b.top + b.height / 2 - R.top; }
        const len = Math.hypot(x2 - x1, y2 - y1);
        lines[i].setAttribute("d", `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${((x1 + x2) / 2 + len * .05).toFixed(1)} ${((y1 + y2) / 2 + len * .1).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
        lines[i].style.opacity = getComputedStyle($(kite, sec)).opacity * (i ? .75 : .9);
      });
      if (on) requestAnimationFrame(draw);
    }
    new IntersectionObserver(es => {
      const v = es[0].isIntersecting;
      if (v && !on) { on = !REDUCED; requestAnimationFrame(draw); } else if (!v) on = false;
    }).observe(sec);
    window.addEventListener("resize", () => requestAnimationFrame(draw));
    draw();
  }

  /* ---------------------------------------------------------------- moving between scenes */
  // A scene rises in when the reader scrolls down to it and drops in when the reader scrolls back up to it; the scene that
  // leaves drifts the other way and fades, and the kite of the route bar sways.
  function sceneTransitions() {
    if (REDUCED) return;
    const marker = $(".route-an");
    if (marker) gsap.set(marker, { xPercent: -50, x: 0 });
    $$(".scene:not(.cover)").forEach(sec => {
      const stage = $(".stage", sec), card = $(".card", sec);
      const enter = dir => {
        if (stage) gsap.fromTo(stage, { y: 70 * dir, opacity: .15, scale: .97 }, { y: 0, opacity: 1, scale: 1, duration: .9, ease: "power3.out", overwrite: "auto" });
        if (card) gsap.fromTo(card, { y: 50 * dir, rotation: 1.4 * dir }, { y: 0, rotation: 0, duration: .9, ease: "power3.out", overwrite: "auto" });
        if (marker) gsap.fromTo(marker, { rotation: -22 * dir }, { rotation: 0, duration: 1.1, ease: "elastic.out(1, .35)" });
      };
      const leave = dir => {
        if (stage) gsap.to(stage, { y: -50 * dir, opacity: .25, scale: .97, duration: .7, ease: "power2.in", overwrite: "auto" });
        if (card) gsap.to(card, { y: -36 * dir, rotation: -1 * dir, duration: .7, ease: "power2.in", overwrite: "auto" });
      };
      ScrollTrigger.create({ trigger: sec, start: "top 70%", end: "bottom 30%",
        onEnter: () => enter(1), onEnterBack: () => enter(-1), onLeave: () => leave(1), onLeaveBack: () => leave(-1) });
    });
  }

  /* ---------------------------------------------------------------- ambient motion */

  function ambient() {
    if (REDUCED) return;
    $$(".cl").forEach((c, i) => gsap.to(c, { x: (i % 2 ? "+=" : "-=") + 16, duration: 4 + (i % 4), yoyo: true, repeat: -1, ease: "sine.inOut" }));
    // the boy pulls the string twice, the kite climbs with each pull and drifts back down in the wind
    gsap.timeline({ repeat: -1, repeatDelay: .6 })
      .to(".trau-arm", { rotation: 15, svgOrigin: "146 63", duration: .22, ease: "power2.in" }, 0)
      .to(".kite-l .kite-body", { y: -34, x: 8, rotation: -10, transformOrigin: "50% 50%", duration: .8, ease: "power2.out" }, .15)
      .to(".trau-arm", { rotation: -3, svgOrigin: "146 63", duration: .8, ease: "sine.inOut" }, .3)
      .to(".trau-arm", { rotation: 13, svgOrigin: "146 63", duration: .2, ease: "power2.in" }, 1.5)
      .to(".kite-l .kite-body", { y: -62, x: 20, rotation: 6, transformOrigin: "50% 50%", duration: .9, ease: "power2.out" }, 1.62)
      .to(".trau-arm", { rotation: 0, svgOrigin: "146 63", duration: .9, ease: "sine.inOut" }, 1.8)
      .to(".kite-l .kite-body", { y: 0, x: 0, rotation: 0, transformOrigin: "50% 50%", duration: 2.6, ease: "sine.inOut" }, 2.8);
    gsap.to(".kite-r .kite-body", { rotation: 8, x: -8, y: -12, transformOrigin: "50% 50%", duration: 3.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to(".qmark", { y: -8, duration: .9, yoyo: true, repeat: -1, ease: "sine.inOut" });
  }

  /* ---------------------------------------------------------------- navigation */

  function navigation() {
    const sections = $$(".scene"), dots = $(".dots"), stops = $$(".route-stops li"), marker = $(".route-an"), fill = $(".route-fill");
    sections.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-label", s.dataset.title || "Cảnh " + (i + 1));
      b.addEventListener("click", () => s.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }));
      dots.appendChild(b);
      ScrollTrigger.create({ trigger: s, start: "top center", end: "bottom center",
        onToggle: self => { if (self.isActive) { $$("button", dots).forEach((d, k) => d.classList.toggle("on", k === i)); } } });
    });
    stops.forEach(li => {
      const target = document.getElementById(li.dataset.target);
      li.addEventListener("click", () => target.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }));
      ScrollTrigger.create({ trigger: target, start: "top center", end: "bottom center", onToggle: self => li.classList.toggle("on", self.isActive) });
    });
    const cover = document.getElementById("s-cong");                  // the route and the key hint stay hidden on the cover
    const onCover = () => document.body.classList.toggle("on-cover", cover.offsetParent !== null && window.scrollY < cover.offsetHeight * .8);
    window.addEventListener("scroll", onCover, { passive: true });
    onCover();
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: self => {
      const track = $(".route-track"), w = track.getBoundingClientRect().width;
      marker.style.left = (track.offsetLeft + self.progress * w) + "px";
      fill.style.width = (self.progress * 100) + "%";
    } });
    const current = () => {
      let best = 0, bd = Infinity;
      sections.forEach((s, i) => { const d = Math.abs(s.getBoundingClientRect().top); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    window.addEventListener("keydown", e => {
      if (e.target.closest && e.target.closest("button, a, input, textarea")) { if (e.key === " ") return; }
      if (e.target.closest && e.target.closest("#s-chon .paper, .test-ov")) return;   // keys inside the explorer and the test stay there
      if (document.querySelector(".test-ov, .game, .rvx")) return;                // the test, the game and the review keep their keys
      const next = ["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key), prev = ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key);
      if (!next && !prev) return;
      e.preventDefault();
      const i = Math.min(sections.length - 1, Math.max(0, current() + (next ? 1 : -1)));
      sections[i].scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
    });
  }

  /* ---------------------------------------------------------------- start */

  async function start() {
    placeStudents();
    let F, B;
    try {
      F = await (await fetch("data/facts.json", { cache: "no-store" })).json();
      B = await (await fetch("data/m9_basket.json", { cache: "no-store" })).json();
    } catch (err) {
      document.body.insertAdjacentHTML("afterbegin", '<p style="position:fixed;z-index:99;top:70px;left:20px;background:#fff;color:#000;padding:8px">Không đọc được dữ liệu của trang.</p>');
      return;
    }
    F.basket_weeks_all = F.weekly.basket_vnd;
    $$("[data-fact]").forEach(n => {
      const v = get(F, n.dataset.fact);
      if (v != null) n.textContent = (FMT[n.dataset.fmt] || String)(v);
    });
    const css = document.createElement("style");
    css.textContent = ".tag-price{font:800 26px 'Lora',Georgia,serif;fill:#211B17}.tag-pct{font:600 14px 'Lora',Georgia,serif;fill:#B85C38}";
    document.head.appendChild(css);
    build(F, B);
    ambient();
    kiteStrings();
    placeMarket();
    sceneTransitions();
    if (window.P10Sound && window.P10Sound.zones) window.P10Sound.zones(["#s-cong", "#s-ket"]);
    navigation();
    if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }
    // the welcome of the test mode (test.js) covers the cover scene; play the cover again when the reader closes it
    document.addEventListener("p10:test-ready", () => { const tl = timelines[0]; if (tl && !REDUCED) tl.restart(); });
    if (PARAMS.has("debug")) setInterval(() => {
      const r = document.documentElement;
      r.dataset.frame = gsap.ticker.frame;
      r.dataset.routeop = getComputedStyle(document.querySelector(".route")).opacity + "/" + getComputedStyle(document.querySelector(".keyhint")).opacity;
      r.dataset.sw = document.documentElement.scrollWidth + "/" + document.documentElement.clientWidth;
      r.dataset.wide = Array.from(document.querySelectorAll("main *")).filter(n => n.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && n.getBoundingClientRect().width > 0).slice(0, 4).map(n => (n.className && n.className.baseVal !== undefined ? n.tagName + "." + n.className.baseVal : n.tagName + "." + n.className) + ":" + Math.round(n.getBoundingClientRect().right)).join(";");
      r.dataset.prog = timelines.map(t => t.progress().toFixed(2)).join(",");
      r.dataset.restarts = window.__restarts || 0; r.dataset.resets = window.__resets || 0; r.dataset.state = timelines.map(t => (t.paused() ? "p" : "r") + t.time().toFixed(1)).join(",");
    }, 300);
    ScrollTrigger.refresh();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
