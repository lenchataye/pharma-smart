/* =====================================================================
   CHART LIBRARY  ·  pure SVG / HTML, zero dependencies (works offline)
   Hover any element with data-tip to see a tooltip.
   ===================================================================== */
const PAL = [
  "#0d9488",
  "#2563eb",
  "#f59e0b",
  "#e11d48",
  "#7c3aed",
  "#16a34a",
  "#0ea5e9",
  "#f97316",
  "#14b8a6",
  "#a855f7",
  "#64748b",
  "#84cc16",
];
let CID = 0;
const tipAttr = (h) => (h ? ` data-tip="${esc(h)}"` : "");
function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v))),
    n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
const short = (n) =>
  n >= 1e6
    ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M"
    : n >= 1e3
      ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, "") + "k"
      : String(Math.round(n));
function smooth(p) {
  if (p.length < 3)
    return p.map((q, i) => (i ? "L" : "M") + q[0] + " " + q[1]).join("");
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i],
      p1 = p[i],
      p2 = p[i + 1],
      p3 = p[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6,
      c1y = p1[1] + (p2[1] - p0[1]) / 6,
      c2x = p2[0] - (p3[0] - p1[0]) / 6,
      c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)},${c2x.toFixed(1)} ${c2y.toFixed(1)},${p2[0]} ${p2[1]}`;
  }
  return d;
}

/* area / line chart: pts=[{l,v,tip}], optional 2nd series */
function areaChart({
  pts,
  pts2,
  w = 760,
  h = 270,
  color = "#0d9488",
  color2 = "#2563eb",
  name = "",
  name2 = "",
  yfmt = short,
  y2fmt,
}) {
  const id = "g" + ++CID,
    L = 46,
    R = pts2 ? 44 : 14,
    T = 14,
    B = 28,
    iw = w - L - R,
    ih = h - T - B;
  const mx = niceMax(Math.max(...pts.map((p) => p.v), 1)),
    mx2 = pts2 ? niceMax(Math.max(...pts2.map((p) => p.v), 1)) : 1,
    n = pts.length;
  const X = (i) => L + (n === 1 ? iw / 2 : (i * iw) / (n - 1)),
    Y = (v) => T + ih - (v / mx) * ih,
    Y2 = (v) => T + ih - (v / mx2) * ih;
  let g = "";
  for (let i = 0; i <= 4; i++) {
    const y = T + (ih * i) / 4;
    g += `<line x1="${L}" x2="${w - R}" y1="${y}" y2="${y}" class="gl"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" class="ax">${yfmt(mx * (1 - i / 4))}</text>`;
    if (pts2)
      g += `<text x="${w - R + 8}" y="${y + 4}" class="ax" fill="${color2}">${(y2fmt || short)(mx2 * (1 - i / 4))}</text>`;
  }
  const step = Math.ceil(n / 8);
  let xl = "";
  pts.forEach((p, i) => {
    if (i % step === 0 || i === n - 1)
      xl += `<text x="${X(i)}" y="${h - 8}" text-anchor="middle" class="ax">${esc(p.l)}</text>`;
  });
  const P = pts.map((p, i) => [X(i), Y(p.v)]),
    path = smooth(P);
  let s = `<svg viewBox="0 0 ${w} ${h}" class="chart" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".38"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${g}${xl}`;
  s += `<path d="${path}L${X(n - 1)} ${T + ih}L${X(0)} ${T + ih}Z" fill="url(#${id})" class="fadein"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" class="draw" pathLength="1"/>`;
  if (pts2) {
    const P2 = pts2.map((p, i) => [X(i), Y2(p.v)]);
    s += `<path d="${smooth(P2)}" fill="none" stroke="${color2}" stroke-width="2" stroke-dasharray="5 4" class="fadein"/>`;
  }
  pts.forEach((p, i) => {
    const cw = iw / Math.max(n - 1, 1);
    s += `<g class="hotspot"><rect x="${X(i) - cw / 2}" y="${T}" width="${cw}" height="${ih}" fill="transparent"${tipAttr(p.tip)}/><line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${T + ih}" class="hv"/><circle cx="${X(i)}" cy="${Y(p.v)}" r="4.5" fill="#fff" stroke="${color}" stroke-width="2.5" class="dot"/></g>`;
  });
  return s + "</svg>";
}

/* bars (+ optional line on right axis) */
function barChart({
  pts,
  line,
  w = 760,
  h = 270,
  color = "#2563eb",
  colorLine = "#f59e0b",
  yfmt = short,
  lfmt = short,
  rounded = true,
}) {
  const L = 46,
    R = line ? 44 : 14,
    T = 14,
    B = 30,
    iw = w - L - R,
    ih = h - T - B,
    n = pts.length;
  const mx = niceMax(Math.max(...pts.map((p) => p.v), 1)),
    mx2 = line ? niceMax(Math.max(...line.map((p) => p.v), 1)) : 1,
    bw = iw / n,
    bar = Math.min(bw * 0.64, 46);
  let g = "";
  for (let i = 0; i <= 4; i++) {
    const y = T + (ih * i) / 4;
    g += `<line x1="${L}" x2="${w - R}" y1="${y}" y2="${y}" class="gl"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" class="ax">${yfmt(mx * (1 - i / 4))}</text>`;
    if (line)
      g += `<text x="${w - R + 8}" y="${y + 4}" class="ax" fill="${colorLine}">${lfmt(mx2 * (1 - i / 4))}</text>`;
  }
  const step = Math.ceil(n / 12);
  let s = `<svg viewBox="0 0 ${w} ${h}" class="chart">${g}`;
  pts.forEach((p, i) => {
    const x = L + i * bw + (bw - bar) / 2,
      bh = (p.v / mx) * ih,
      y = T + ih - bh;
    s += `<rect x="${x}" y="${y}" width="${bar}" height="${Math.max(bh, 0)}" rx="${rounded ? 4 : 0}" fill="${p.color || color}" class="bar" style="animation-delay:${i * 18}ms;transform-origin:${x + bar / 2}px ${T + ih}px"${tipAttr(p.tip)}/>`;
    if (i % step === 0 || i === n - 1)
      s += `<text x="${x + bar / 2}" y="${h - 9}" text-anchor="middle" class="ax">${esc(p.l)}</text>`;
  });
  if (line) {
    const P = line.map((p, i) => [
      L + i * bw + bw / 2,
      T + ih - (p.v / mx2) * ih,
    ]);
    s +=
      `<path d="${smooth(P)}" fill="none" stroke="${colorLine}" stroke-width="2.6" class="draw" pathLength="1"/>` +
      P.map(
        (q, i) =>
          `<circle cx="${q[0]}" cy="${q[1]}" r="3.6" fill="#fff" stroke="${colorLine}" stroke-width="2"${tipAttr(line[i].tip)}/>`,
      ).join("");
  }
  return s + "</svg>";
}

/* stacked bars: labels[], series=[{name,color,vals[]}] */
function stackedBars({ labels, series, w = 760, h = 260, tipFn }) {
  const L = 46,
    R = 14,
    T = 12,
    B = 30,
    iw = w - L - R,
    ih = h - T - B,
    n = labels.length,
    bw = iw / n,
    bar = Math.min(bw * 0.62, 54);
  const tot = labels.map((_, i) => sum(series, (s) => s.vals[i])),
    mx = niceMax(Math.max(...tot, 1));
  let g = "";
  for (let i = 0; i <= 4; i++) {
    const y = T + (ih * i) / 4;
    g += `<line x1="${L}" x2="${w - R}" y1="${y}" y2="${y}" class="gl"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" class="ax">${short(mx * (1 - i / 4))}</text>`;
  }
  let s = `<svg viewBox="0 0 ${w} ${h}" class="chart">${g}`;
  labels.forEach((lab, i) => {
    let y = T + ih;
    const x = L + i * bw + (bw - bar) / 2;
    series.forEach((se) => {
      const v = se.vals[i],
        bh = (v / mx) * ih;
      y -= bh;
      if (bh > 0)
        s += `<rect x="${x}" y="${y}" width="${bar}" height="${bh}" fill="${se.color}" class="bar" style="animation-delay:${i * 40}ms;transform-origin:${x}px ${y + bh}px"${tipAttr(`<b>${esc(lab)}</b><br>${esc(se.name)}: ${fmt(v)}`)}/>`;
    });
    s += `<text x="${x + bar / 2}" y="${h - 9}" text-anchor="middle" class="ax">${esc(lab)}</text>`;
  });
  return s + "</svg>";
}

/* donut */
function donut({
  data,
  size = 190,
  thick = 26,
  center = ["", ""],
  fmtv = fmt,
}) {
  const tot = sum(data, (d) => d.v) || 1,
    r = (size - thick) / 2 - 2,
    c = 2 * Math.PI * r,
    cx = size / 2;
  let off = 0,
    s = `<svg viewBox="0 0 ${size} ${size}" class="donut"><circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="#eef2f7" stroke-width="${thick}"/>`;
  data.forEach((d, i) => {
    const len = (d.v / tot) * c;
    s += `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${d.color || PAL[i % PAL.length]}" stroke-width="${thick}" stroke-dasharray="${Math.max(len - 1.5, 0)} ${c - Math.max(len - 1.5, 0)}" stroke-dashoffset="${-off}" transform="rotate(-90 ${cx} ${cx})" class="seg"${tipAttr(`<b>${esc(d.l)}</b><br>${fmtv(d.v)} · ${((d.v / tot) * 100).toFixed(1)}%`)}/>`;
    off += len;
  });
  s += `<text x="${cx}" y="${cx - 2}" text-anchor="middle" class="dc1">${center[0]}</text><text x="${cx}" y="${cx + 16}" text-anchor="middle" class="dc2">${center[1]}</text></svg>`;
  return s;
}
const legend = (data, fmtv = fmt) => {
  const t = sum(data, (d) => d.v) || 1;
  return `<div class="legend">${data.map((d, i) => `<div><i style="background:${d.color || PAL[i % PAL.length]}"></i><span>${esc(d.l)}</span><b>${fmtv(d.v)}</b><em>${((d.v / t) * 100).toFixed(0)}%</em></div>`).join("")}</div>`;
};

/* semi-circle gauge */
function gauge({ pct, label, sub = "", color = "#0d9488", size = 200 }) {
  pct = clamp(pct, 0, 100);
  const r = 78,
    cx = 100,
    cy = 100,
    a = (Math.PI * pct) / 100,
    ex = cx - r * Math.cos(a),
    ey = cy - r * Math.sin(a);
  const bg = `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}`,
    fg =
      pct > 0
        ? `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`
        : "";
  let ticks = "";
  for (let i = 0; i <= 10; i++) {
    const t = (Math.PI * i) / 10;
    ticks += `<line x1="${cx - 88 * Math.cos(t)}" y1="${cy - 88 * Math.sin(t)}" x2="${cx - 94 * Math.cos(t)}" y2="${cy - 94 * Math.sin(t)}" stroke="#cbd5e1" stroke-width="1.5"/>`;
  }
  const nx = cx - 62 * Math.cos(a),
    ny = cy - 62 * Math.sin(a);
  return `<div class="gauge" style="width:${size}px"><svg viewBox="0 0 200 122"><path d="${bg}" fill="none" stroke="#eef2f7" stroke-width="16" stroke-linecap="round"/>${fg ? `<path d="${fg}" fill="none" stroke="${color}" stroke-width="16" stroke-linecap="round" class="gdraw" pathLength="1"/>` : ""}${ticks}<line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#0b1f3a" stroke-width="3" stroke-linecap="round" class="needle"/><circle cx="${cx}" cy="${cy}" r="6" fill="#0b1f3a"/><text x="${cx}" y="${cy - 26}" text-anchor="middle" class="gv">${Math.round(pct)}%</text></svg><div class="gl2">${esc(label)}</div><div class="gs">${sub}</div></div>`;
}
function ring({ pct, color = "#0d9488", size = 64, text }) {
  pct = clamp(pct, 0, 100);
  const r = size / 2 - 6,
    c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#eef2f7" stroke-width="6"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(c * pct) / 100} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ringfg"/><text x="50%" y="54%" text-anchor="middle" font-size="${size / 4.4}" font-weight="800" fill="#0b1f3a">${text ?? Math.round(pct) + "%"}</text></svg>`;
}
function spark(vals, color = "#0d9488", w = 96, h = 32) {
  if (vals.length < 2) return "";
  const mx = Math.max(...vals),
    mn = Math.min(...vals),
    rg = mx - mn || 1,
    P = vals.map((v, i) => [
      (i * (w - 4)) / (vals.length - 1) + 2,
      h - 3 - ((v - mn) / rg) * (h - 8),
    ]),
    id = "sp" + ++CID;
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${smooth(P)}L${w - 2} ${h}L2 ${h}Z" fill="url(#${id})"/><path d="${smooth(P)}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/><circle cx="${P[P.length - 1][0]}" cy="${P[P.length - 1][1]}" r="2.6" fill="${color}"/></svg>`;
}

/* heatmap: rows[], cols[], matrix[r][c] */
function heatmap({
  rows,
  cols,
  m,
  color = "13,148,136",
  unit = "transactions",
}) {
  const mx = Math.max(...m.flat(), 1);
  let s = `<div class="heat" style="grid-template-columns:44px repeat(${cols.length},1fr)"><span></span>${cols.map((c) => `<em>${c}</em>`).join("")}`;
  rows.forEach((r, i) => {
    s += `<em class="rl">${r}</em>`;
    cols.forEach((c, j) => {
      const v = m[i][j],
        a = v / mx;
      s += `<i style="background:rgba(${color},${(0.07 + a * 0.93).toFixed(2)});${a > 0.62 ? "color:#fff" : ""}"${tipAttr(`<b>${r} ${c}</b><br>${fmt(v)} ${unit}`)}>${v || ""}</i>`;
    });
  });
  return s + "</div>";
}

/* treemap (squarified) */
function squarify(items, x, y, w, h) {
  const total = sum(items, (i) => i.v) || 1,
    out = [],
    sc = (w * h) / total;
  let rest = items.map((i) => ({ ...i, a: i.v * sc }));
  const worst = (row, side) => {
    const s = sum(row, (r) => r.a),
      mx = Math.max(...row.map((r) => r.a)),
      mn = Math.min(...row.map((r) => r.a));
    return Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn));
  };
  while (rest.length) {
    const side = Math.min(w, h);
    let row = [rest[0]],
      k = 1;
    while (
      k < rest.length &&
      worst(row.concat(rest[k]), side) <= worst(row, side)
    ) {
      row.push(rest[k]);
      k++;
    }
    const s = sum(row, (r) => r.a);
    if (w >= h) {
      const cw = s / h;
      let cy = y;
      row.forEach((r) => {
        const rh = r.a / cw;
        out.push({ ...r, x, y: cy, w: cw, h: rh });
        cy += rh;
      });
      x += cw;
      w -= cw;
    } else {
      const rh = s / w;
      let cx = x;
      row.forEach((r) => {
        const rw = r.a / rh;
        out.push({ ...r, x: cx, y, w: rw, h: rh });
        cx += rw;
      });
      y += rh;
      h -= rh;
    }
    rest = rest.slice(row.length);
  }
  return out;
}
function treemap({ items, h = 280 }) {
  const its = items.filter((i) => i.v > 0).sort((a, b) => b.v - a.v),
    W = 100,
    H = 100,
    rects = squarify(its, 0, 0, W, H);
  return `<div class="treemap" style="height:${h}px">${rects.map((r) => `<div style="left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%;background:${r.color}"${tipAttr(r.tip)}><div><b>${esc(r.l)}</b>${r.w * r.h > 380 ? `<span>${esc(r.sub || "")}</span>` : ""}</div></div>`).join("")}</div>`;
}

/* funnel / pipeline */
function funnel({ stages }) {
  const mx = Math.max(...stages.map((s) => s.v), 1);
  return `<div class="funnel">${stages.map((s) => `<div class="fn"${tipAttr(`<b>${esc(s.l)}</b><br>${fmt(s.v)} order(s)`)}><span class="fl">${esc(s.l)}</span><div class="fbar"><div style="width:${Math.max((s.v / mx) * 100, 6)}%;background:${s.color}"><b>${s.v}</b></div></div></div>`).join("")}</div>`;
}

/* horizontal bars (HTML) */
function hbars({ items, fmtv = fmt, max }) {
  const mx = max || Math.max(...items.map((i) => i.v), 1);
  return `<div class="hbars">${items.map((i, k) => `<div class="hb"${tipAttr(i.tip)}><span class="hl">${esc(i.l)}${i.sub ? `<small>${esc(i.sub)}</small>` : ""}</span><div class="ht"><div style="width:${(i.v / mx) * 100}%;background:${i.color || PAL[k % PAL.length]};animation-delay:${k * 40}ms"></div></div><b>${fmtv(i.v)}</b></div>`).join("")}</div>`;
}

/* radar */
function radar({ axes, series, size = 300 }) {
  const c = size / 2,
    r = size / 2 - 44,
    n = axes.length,
    pt = (i, v) => [
      c + r * v * Math.sin((2 * Math.PI * i) / n),
      c - r * v * Math.cos((2 * Math.PI * i) / n),
    ];
  let s = `<svg viewBox="0 0 ${size} ${size}" class="radar">`;
  [0.25, 0.5, 0.75, 1].forEach((l) => {
    s += `<polygon points="${axes.map((_, i) => pt(i, l).join(",")).join(" ")}" fill="${l === 1 ? "#f8fafc" : "none"}" stroke="#dde5ef"/>`;
  });
  axes.forEach((a, i) => {
    const [x, y] = pt(i, 1),
      [lx, ly] = pt(i, 1.17);
    s += `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#e5ebf3"/><text x="${lx}" y="${ly + 3}" text-anchor="middle" class="ax">${esc(a)}</text>`;
  });
  series.forEach((se) => {
    const P = se.vals
      .map((v, i) => pt(i, clamp(v, 0.02, 1)).join(","))
      .join(" ");
    s +=
      `<polygon points="${P}" fill="${se.color}" fill-opacity=".18" stroke="${se.color}" stroke-width="2.4" class="fadein"/>` +
      se.vals
        .map((v, i) => {
          const [x, y] = pt(i, clamp(v, 0.02, 1));
          return `<circle cx="${x}" cy="${y}" r="3.8" fill="#fff" stroke="${se.color}" stroke-width="2"${tipAttr(`<b>${esc(se.name)}</b><br>${esc(axes[i])}: ${(v * 100).toFixed(0)}%`)}/>`;
        })
        .join("");
  });
  return s + "</svg>";
}

/* flow diagram (Sankey-style): left sources → hub → right sinks */
function flowDiagram({ sources, sinks, unit = "ETB", w = 820, h = 300 }) {
  const tot = Math.max(
      sum(sources, (s) => s.v),
      sum(sinks, (s) => s.v),
      1,
    ),
    gap = 14,
    H = h - 20,
    scale = (H - gap * (Math.max(sources.length, sinks.length) - 1)) / tot;
  const nodeW = 16,
    xl = 150,
    xr = w - 150 - nodeW,
    hubX = w / 2 - 12,
    hubW = 24,
    hubH = tot * scale;
  let s = `<svg viewBox="0 0 ${w} ${h}" class="chart flow">`;
  const hubY = (h - hubH) / 2;
  const lay = (arr, x, left) => {
    let y = 10,
      ya = hubY;
    arr.forEach((n) => {
      const nh = Math.max(n.v * scale, 3);
      const y0 = y,
        h0 = nh;
      const hy = ya;
      ya += nh;
      y += nh + gap;
      const x1 = left ? x + nodeW : hubX + hubW,
        x2 = left ? hubX : x,
        c1 = x1 + (x2 - x1) * 0.5;
      const ya0 = left ? y0 : hy,
        yb0 = left ? hy : y0;
      s += `<path d="M${x1} ${ya0}C${c1} ${ya0},${c1} ${yb0},${x2} ${yb0}L${x2} ${yb0 + nh}C${c1} ${yb0 + nh},${c1} ${ya0 + nh},${x1} ${ya0 + nh}Z" fill="${n.color}" opacity=".28" class="flp"${tipAttr(`<b>${esc(n.l)}</b><br>${fmt(n.v)} ${unit}`)}/>`;
      s += `<rect x="${x}" y="${y0}" width="${nodeW}" height="${h0}" rx="3" fill="${n.color}"/><text x="${left ? x - 8 : x + nodeW + 8}" y="${y0 + h0 / 2 - 2}" text-anchor="${left ? "end" : "start"}" class="fl1">${esc(n.l)}</text><text x="${left ? x - 8 : x + nodeW + 8}" y="${y0 + h0 / 2 + 13}" text-anchor="${left ? "end" : "start"}" class="fl2">${short(n.v)} ${unit}</text>`;
    });
  };
  lay(sources, xl, true);
  lay(sinks, xr, false);
  s += `<rect x="${hubX}" y="${hubY}" width="${hubW}" height="${hubH}" rx="5" fill="#0b1f3a"/><text x="${w / 2}" y="${hubY - 4}" text-anchor="middle" class="fl1">Inventory</text>`;
  return s + "</svg>";
}

/* bullet bars for stock vs minimum */
function stockBullets(list) {
  return `<div class="bullets">${list
    .map(({ m, q }) => {
      const mx = Math.max(m.max, q, m.min * 1.4);
      const st = STATUS[stockStatus(m)];
      return `<div class="bl"${tipAttr(`<b>${esc(m.name)}</b><br>${q} in stock · min ${m.min} · max ${m.max}`)}><span class="bn">${esc(m.name)}</span><div class="bt"><div class="bf" style="width:${(q / mx) * 100}%;background:${st.color}"></div><i class="bm" style="left:${(m.min / mx) * 100}%"></i></div><b>${q}</b></div>`;
    })
    .join("")}<div class="bleg"><i></i> minimum stock level</div></div>`;
}
