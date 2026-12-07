"use strict";
/* =====================================================================
   PHARMA SMART  ·  Exhibition prototype  ·  app.js
   Intelligent Pharmacy Management, Medicine Discovery & Inventory Intelligence
   All data shown is fictional demonstration data.
   ===================================================================== */

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const fmt = (n, d = 0) =>
  Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: Math.max(d, 2),
  });
const money = (n) => {
  const d = Number.isInteger(+n) || Math.abs(n) >= 1000 ? 0 : 2;
  return (
    (+n || 0).toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    }) + " ETB"
  );
};
const DAY = 864e5;
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => {
  d = new Date(d);
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
};
const parseD = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const T0 = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
const daysTo = (s) => Math.round((parseD(s) - T0()) / DAY);
const addDays = (d, n) => new Date(new Date(d).getTime() + n * DAY);
const fdate = (t, o) =>
  new Date(t).toLocaleDateString(
    "en-GB",
    o || { day: "2-digit", month: "short", year: "numeric" },
  );
const ftime = (t) =>
  new Date(t).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
const fdt = (t) => fdate(t) + " · " + ftime(t);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const sum = (a, f) => a.reduce((x, y) => x + (f ? f(y) : y), 0);
const uniq = (a) => [...new Set(a)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const h = Math.round(m / 60);
  if (h < 24) return h + " h ago";
  const d = Math.round(h / 24);
  return d + " d ago";
};
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function debounce(fn, ms = 120) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}
function download(name, text, type = "text/csv") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
}
function toCSV(rows) {
  return (
    "\ufeff" +
    rows
      .map((r) =>
        r
          .map((c) => {
            c = String(c ?? "");
            return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
          })
          .join(","),
      )
      .join("\n")
  );
}

/* ---------- icon set (inline SVG, no external deps) ---------- */
const ICONS = {
  dashboard:
    '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  package:
    '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  receipt:
    '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 6v2m0 8v2"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  alert:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  calendar:
    '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  sliders:
    '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  trash:
    '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7"/><circle cx="12" cy="12" r="3"/>',
  truck:
    '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  shield:
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
  barcode: '<path d="M3 5v14M7 5v14M11 5v14M14 5v14M18 5v14M21 5v14"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
  camera:
    '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"/><circle cx="12" cy="13" r="3"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/>',
  layers:
    '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  up: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  down: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
  printer:
    '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6Z"/>',
  download:
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  refresh:
    '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M8 16H3v5"/>',
  play: '<path d="m6 3 14 9-14 9Z"/>',
  pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  down2: '<path d="m6 9 6 6 6-6"/>',
  up2: '<path d="m18 15-6-6-6 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54Z"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5Z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  flask:
    '<path d="M10 2v7.5L4 20a1 1 0 0 0 .9 1.5h14.2A1 1 0 0 0 20 20l-6-10.5V2M8 2h8"/>',
  heart:
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>',
  logout:
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  store:
    '<path d="m2 7 2-5h16l2 5"/><path d="M4 22V11M20 22V11M2 7a4 4 0 0 0 5.3 3.8A4 4 0 0 0 12 11a4 4 0 0 0 4.7-.2A4 4 0 0 0 22 7"/><path d="M9 22v-6h6v6"/>',
  compare: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  zin: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',
  zout: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M8 11h6"/>',
  move: '<path d="m5 9-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',
  dollar:
    '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  clipboard:
    '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4"/>',
  snow: '<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>',
  sparkle:
    '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2Z"/><path d="M19 3v4M17 5h4"/>',
  target:
    '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>',
  history:
    '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  upload:
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  phone:
    '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
  award:
    '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5 17 22l-5-3-5 3 1.5-8.5"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  gradcap:
    '<path d="M22 10 12 5 2 10l10 5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
};
const ic = (n, s = 18, cls = "") =>
  `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ""}</svg>`;

/* ---------- medicine package illustrations (local SVG, never break) ---------- */
const IMGCACHE = {};
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255;
  const f = (v) =>
    clamp(Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt), 0, 255);
  return (
    "#" +
    [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, "0")).join("")
  );
}
function initials(name) {
  const w = name
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  return (w[0] || "Rx").slice(0, 3).toUpperCase();
}
function medImgSVG(m) {
  const col = (CATS[m.cat] || { color: "#0d9488" }).color,
    dk = shade(col, -0.25),
    lt = shade(col, 0.82),
    mid = shade(col, 0.55);
  const f = m.form,
    lab = esc(initials(m.name)),
    str = esc((m.strength || "").slice(0, 11));
  const txt = (y = 62, c = "#fff") =>
    `<text x="50" y="${y}" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="800" font-size="12" fill="${c}">${lab}</text>`;
  let body;
  if (/Syrup|Suspension|Solution|Lotion/.test(f))
    body = `<rect x="34" y="14" width="32" height="12" rx="3" fill="#1e293b"/><rect x="38" y="24" width="24" height="9" fill="${mid}"/><rect x="26" y="32" width="48" height="58" rx="9" fill="${col}"/><rect x="26" y="32" width="14" height="58" rx="7" fill="#fff" opacity=".18"/><rect x="31" y="46" width="38" height="32" rx="4" fill="#fff"/>${txt(60, dk)}<text x="50" y="73" text-anchor="middle" font-size="7" font-family="Segoe UI,Arial" fill="#475569">${str}</text>`;
  else if (/Injection/.test(f))
    body = `<rect x="38" y="12" width="24" height="10" rx="2" fill="#334155"/><rect x="42" y="22" width="16" height="6" fill="#94a3b8"/><rect x="33" y="28" width="34" height="60" rx="7" fill="#e0f2fe" stroke="#94a3b8" stroke-width="2"/><rect x="33" y="52" width="34" height="36" rx="0" fill="${mid}" opacity=".8"/><rect x="36" y="42" width="28" height="26" rx="3" fill="#fff"/>${txt(58, dk)}<rect x="36" y="64" width="28" height="3" fill="${col}"/>`;
  else if (/Cream|Ointment|Gel/.test(f))
    body = `<path d="M30 20h40l-5 54H35Z" fill="${col}"/><rect x="33" y="74" width="34" height="9" rx="2" fill="#1e293b"/><path d="M30 20h40" stroke="${dk}" stroke-width="6" stroke-linecap="round"/><path d="M38 28h24l-2 36H40Z" fill="#fff" opacity=".92"/>${txt(52, dk)}`;
  else if (/drops/i.test(f) || f === "Drops" || f === "Oil")
    body = `<rect x="43" y="10" width="14" height="22" rx="4" fill="#1e293b"/><rect x="36" y="30" width="28" height="10" rx="2" fill="${dk}"/><rect x="31" y="38" width="38" height="50" rx="9" fill="${col}"/><rect x="36" y="50" width="28" height="26" rx="3" fill="#fff"/>${txt(66, dk)}`;
  else if (f === "Inhaler")
    body = `<rect x="32" y="12" width="26" height="46" rx="8" fill="${col}"/><rect x="36" y="22" width="18" height="22" rx="3" fill="#fff"/><path d="M32 52h40a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H44a12 12 0 0 1-12-12Z" fill="${dk}"/><rect x="52" y="64" width="20" height="8" rx="3" fill="${mid}"/>`;
  else if (f === "Vaccine")
    body = `<rect x="38" y="10" width="24" height="9" rx="2" fill="#0e7490"/><rect x="42" y="19" width="16" height="7" fill="#cbd5e1"/><rect x="33" y="26" width="34" height="62" rx="8" fill="#ecfeff" stroke="#67e8f9" stroke-width="2"/><rect x="33" y="48" width="34" height="40" fill="#a5f3fc" opacity=".7"/><rect x="36" y="40" width="28" height="30" rx="3" fill="#fff"/><path d="M50 44v22M40 55h20M43 47l14 16M57 47 43 63" stroke="#0891b2" stroke-width="1.6"/>`;
  else if (f === "IV fluid")
    body = `<path d="M42 6h16v8H42z" fill="#475569"/><circle cx="50" cy="10" r="3" fill="#fff"/><path d="M28 18h44v52c0 10-8 18-22 18s-22-8-22-18Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/><path d="M28 44h44v26c0 10-8 18-22 18s-22-8-22-18Z" fill="${mid}" opacity=".75"/><rect x="34" y="30" width="32" height="26" rx="3" fill="#fff"/>${txt(46, dk)}<path d="M50 88v8" stroke="#475569" stroke-width="3"/>`;
  else if (
    f === "Powder" ||
    f === "Lozenge" ||
    f === "Suppository" ||
    f === "Pessary"
  )
    body = `<path d="M24 20h52v64H24Z" fill="${col}"/><path d="M24 20l4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5" fill="none" stroke="${dk}" stroke-width="2"/><rect x="30" y="34" width="40" height="34" rx="4" fill="#fff"/>${txt(53, dk)}<text x="50" y="64" text-anchor="middle" font-size="7" font-family="Segoe UI,Arial" fill="#475569">${str}</text>`;
  else if (f === "Gas")
    body = `<rect x="44" y="8" width="12" height="10" rx="2" fill="#475569"/><rect x="38" y="16" width="24" height="8" rx="3" fill="#94a3b8"/><rect x="30" y="22" width="40" height="70" rx="16" fill="${col}"/><rect x="36" y="44" width="28" height="22" rx="3" fill="#fff"/>${txt(59, dk)}`;
  else if (
    /Device|Box|Pack|Roll|Strip|Single|Test kit|Tea|Implant/.test(f) ||
    m.cat === "SP"
  )
    body = `<path d="M22 32 50 20l28 12v44L50 88 22 76Z" fill="${col}"/><path d="M22 32l28 12 28-12M50 44v44" stroke="${dk}" stroke-width="2" fill="none"/><path d="M22 32 50 44v44L22 76Z" fill="#000" opacity=".06"/><rect x="34" y="52" width="14" height="14" rx="2" transform="skewY(14)" fill="#fff" opacity=".92"/>`;
  else {
    /* tablets / capsules: carton + blister */
    const pill = `<g transform="translate(50 40) rotate(-35)"><rect x="-14" y="-6" width="28" height="12" rx="6" fill="#fff"/><rect x="-14" y="-6" width="14" height="12" rx="6" fill="${mid}"/><rect x="-14" y="-6" width="28" height="12" rx="6" fill="none" stroke="${dk}" stroke-width="1.2"/></g>`;
    body = `<rect x="18" y="16" width="64" height="72" rx="5" fill="${col}"/><rect x="18" y="16" width="64" height="14" rx="5" fill="${dk}"/><rect x="18" y="26" width="64" height="4" fill="${dk}"/><rect x="26" y="34" width="48" height="52" rx="3" fill="#fff" opacity=".14"/>${pill}<rect x="26" y="58" width="48" height="22" rx="3" fill="#fff"/>${txt(72, dk)}<text x="50" y="79" text-anchor="middle" font-size="6.5" font-family="Segoe UI,Arial" fill="#64748b">${str}</text>`;
    if (m.cat === "HB")
      body = `<rect x="30" y="14" width="40" height="12" rx="4" fill="#3f6212"/><rect x="24" y="24" width="52" height="64" rx="12" fill="${col}"/><path d="M50 36c10 0 14 8 14 14-8 0-14-4-14-14Zm0 0c-10 0-14 8-14 14 8 0 14-4 14-14Z" fill="#fff" opacity=".9"/><rect x="31" y="60" width="38" height="20" rx="3" fill="#fff"/>${txt(74, dk)}`;
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(m.name)}"><ellipse cx="50" cy="92" rx="30" ry="4" fill="#0b1f3a" opacity=".1"/>${body}</svg>`;
}
function medImg(m, size = 64, cls = "") {
  const key = m.id + "|" + m.form + "|" + m.cat + "|" + m.name;
  const svg = IMGCACHE[key] || (IMGCACHE[key] = medImgSVG(m));
  return `<span class="mimg ${cls}" style="width:${size}px;height:${size}px">${svg}</span>`;
}

/* ---------- EAN-13 barcode (rendered locally) ---------- */
const EAN_L = [
  "0001101",
  "0011001",
  "0010011",
  "0111101",
  "0100011",
  "0110001",
  "0101111",
  "0111011",
  "0110111",
  "0001011",
];
const EAN_G = [
  "0100111",
  "0110011",
  "0011011",
  "0100001",
  "0011101",
  "0111001",
  "0000101",
  "0010001",
  "0001001",
  "0010111",
];
const EAN_R = [
  "1110010",
  "1100110",
  "1101100",
  "1000010",
  "1011100",
  "1001110",
  "1010000",
  "1000100",
  "1001000",
  "1110100",
];
const EAN_P = [
  "LLLLLL",
  "LLGLGG",
  "LLGGLG",
  "LLGGGL",
  "LGLLGG",
  "LGGLLG",
  "LGGGLL",
  "LGLGLG",
  "LGLGGL",
  "LGGLGL",
];
function eanCheck(d12) {
  let s = 0;
  for (let i = 0; i < 12; i++) s += +d12[i] * (i % 2 ? 3 : 1);
  return (10 - (s % 10)) % 10;
}
function makeEAN(n) {
  const d = "200" + String(n).padStart(9, "0");
  return d + eanCheck(d);
}
function eanBits(c) {
  const f = +c[0];
  let b = "101";
  for (let i = 1; i < 7; i++)
    b += (EAN_P[f][i - 1] === "L" ? EAN_L : EAN_G)[+c[i]];
  b += "01010";
  for (let i = 7; i < 13; i++) b += EAN_R[+c[i]];
  return b + "101";
}
function barcodeSVG(code, h = 44) {
  if (!/^\d{13}$/.test(code || "")) return "";
  let r = "";
  eanBits(code)
    .split("")
    .forEach((c, i) => {
      if (c === "1") r += `<rect x="${i}" y="0" width="1" height="${h}"/>`;
    });
  return `<svg class="barcode" viewBox="-6 -4 107 ${h + 18}" xmlns="http://www.w3.org/2000/svg"><rect x="-6" y="-4" width="107" height="${h + 18}" fill="#fff"/><g fill="#0b1f3a">${r}</g><text x="47.5" y="${h + 10}" text-anchor="middle" font-family="monospace" font-size="8" letter-spacing="1.2" fill="#0b1f3a">${code}</text></svg>`;
}
/* =====================================================================
   DATA LAYER  ·  localStorage persistence (modular: swap for a REST API later)
   ===================================================================== */
const CBY = {};
CATALOG.forEach((c) => (CBY[c.id] = c));
const SUPPLIERS = [
  "Addis Medical Supplies PLC",
  "Ethio-Pharma Distributors",
  "Nile Healthcare Trading",
  "Abay Pharma Wholesale",
  "Selam Medical Import",
  "Blue Nile Pharmaceuticals",
];
const PAYS = ["Cash", "Mobile Money", "Bank Transfer", "Card"];
const ORDER_STATUS = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for collection",
  "Completed",
  "Cancelled",
];
const DB_KEY = "pharmasmart.v3.db",
  SES_KEY = "pharmasmart.v3.session";
const ROLES = {
  admin: {
    label: "Administrator",
    desc: "Full access to every module",
    pages: [
      "dashboard",
      "discovery",
      "shelf",
      "inventory",
      "sales",
      "customers",
      "ordering",
      "alerts",
      "expiry",
      "analytics",
      "staff",
      "settings",
    ],
    can: ["*"],
  },
  pharmacist: {
    label: "Pharmacist",
    desc: "Medicine management, customers, sales & prescription verification",
    pages: [
      "dashboard",
      "discovery",
      "shelf",
      "inventory",
      "sales",
      "customers",
      "ordering",
      "alerts",
      "expiry",
    ],
    can: [
      "meds.add",
      "meds.edit",
      "sell",
      "sell.rx",
      "customers.add",
      "customers.view",
      "orders.manage",
      "thresholds",
      "counts.record",
    ],
  },
  inventory: {
    label: "Inventory Manager",
    desc: "Stock, deliveries, expiry monitoring & inventory reports",
    pages: [
      "dashboard",
      "discovery",
      "shelf",
      "inventory",
      "alerts",
      "expiry",
      "analytics",
    ],
    can: [
      "meds.add",
      "meds.edit",
      "stock.add",
      "stock.adjust",
      "counts.record",
      "thresholds",
      "analytics",
    ],
  },
  cashier: {
    label: "Cashier",
    desc: "Sales and transaction management",
    pages: ["dashboard", "discovery", "shelf", "sales", "customers"],
    can: ["sell", "customers.add", "customers.view"],
  },
};

let DB = null,
  S = { user: null };
const slimMed = (m) => {
  if (m.custom) return m;
  const o = { ...m };
  [
    "use",
    "ind",
    "moa",
    "se",
    "ci",
    "desc",
    "generic",
    "brand",
    "mfr",
    "unit",
  ].forEach((k) => delete o[k]);
  return o;
};
function hydrate(m) {
  if (m.custom) return m;
  const c = CBY[m.id];
  if (c)
    Object.assign(m, {
      use: c.u,
      ind: c.i,
      moa: c.m,
      se: c.se,
      ci: c.ci,
      desc: c.d,
      generic: c.g,
      brand: c.b,
      mfr: c.mf,
      unit: c.un,
    });
  return m;
}
function save() {
  try {
    localStorage.setItem(
      DB_KEY,
      JSON.stringify({
        ...DB,
        meds: DB.meds.map(slimMed),
        archived: (DB.archived || []).map((m) => (m.custom ? m : slimMed(m))),
      }),
    );
  } catch (e) {
    console.warn("Storage full", e);
  }
}
function load() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d.v === 3) {
        d.meds.forEach(hydrate);
        d.archived = (d.archived || []).map(hydrate);
        DB = d;
        return;
      }
    }
  } catch (e) {}
  DB = seedData();
  save();
}
function resetDemo() {
  DB = seedData();
  save();
  try {
    localStorage.removeItem("pharmasmart.v3.cart");
  } catch (e) {}
}

/* ---------- roles ---------- */
const can = (p) => {
  const r = ROLES[S.user && S.user.role];
  return !!r && (r.can.includes("*") || r.can.includes(p));
};
const needs = (p, what) => {
  if (can(p)) return true;
  toast(
    `Your role (${ROLES[S.user.role].label}) is not permitted to ${what || "do this"}.`,
    "warn",
  );
  return false;
};

/* ---------- derived stock logic ---------- */
const medById = (id) =>
  DB.meds.find((m) => m.id === id) ||
  (DB.archived || []).find((m) => m.id === id);
const custById = (id) => DB.customers.find((c) => c.id === id);
const staffById = (id) => DB.staff.find((s) => s.id === id);
const batchDays = (b) => daysTo(b.exp);
const sellable = (m) =>
  sum(
    m.batches.filter((b) => batchDays(b) >= 0),
    (b) => b.qty,
  );
const quarantined = (m) =>
  sum(
    m.batches.filter((b) => batchDays(b) < 0),
    (b) => b.qty,
  );
const totalQty = (m) => sum(m.batches, (b) => b.qty);
function stockStatus(m) {
  const q = sellable(m);
  if (q <= 0) return "out";
  if (q <= Math.floor(m.min * 0.5)) return "critical";
  if (q <= m.min) return "low";
  return "ok";
}
const STATUS = {
  ok: { label: "Healthy", cls: "green", color: "#16a34a" },
  low: { label: "Low stock", cls: "amber", color: "#f59e0b" },
  critical: { label: "Critical", cls: "red", color: "#dc2626" },
  out: { label: "Out of stock", cls: "gray", color: "#94a3b8" },
};
function expBucket(d) {
  return d < 0
    ? "expired"
    : d <= 7
      ? "d7"
      : d <= 30
        ? "d30"
        : d <= 90
          ? "d90"
          : "safe";
}
const EXP = {
  expired: { label: "Expired", cls: "red", color: "#dc2626" },
  d7: { label: "≤ 7 days", cls: "orange", color: "#ea580c" },
  d30: { label: "≤ 30 days", cls: "amber", color: "#f59e0b" },
  d90: { label: "≤ 90 days", cls: "blue", color: "#2563eb" },
  safe: { label: "Safe", cls: "green", color: "#16a34a" },
};
function nearestExpiry(m) {
  const live = m.batches.filter((b) => b.qty > 0);
  if (!live.length) return null;
  return live.reduce((a, b) => (a.exp < b.exp ? a : b));
}
const locStr = (l) =>
  `Section ${l.sec} · Rack ${pad(l.rack)} · Shelf ${pad(l.shelf)} · Column ${pad(l.col)} · Bin ${pad(l.bin)}`;
const locShort = (l) =>
  `${l.sec}-R${pad(l.rack)}-S${pad(l.shelf)}-C${pad(l.col)}-B${pad(l.bin)}`;
const catName = (m) => (CATS[m.cat] || {}).name || m.cat;
const catColor = (c) => (CATS[c] || {}).color || "#0d9488";
const invValue = (m) => totalQty(m) * m.purchase;

/* ---------- activity log ---------- */
function logAct(type, text, extra = {}) {
  const u = S.user || { id: "SYS", name: "System", role: "admin" };
  DB.log.unshift({
    ts: Date.now(),
    uid: u.id,
    user: u.name,
    role: u.role,
    type,
    text,
    ...extra,
  });
  if (DB.log.length > 700) DB.log.length = 700;
}

/* ---------- sales / inventory operations ---------- */
function deductFEFO(m, qty) {
  let left = qty;
  const bs = m.batches
    .filter((b) => batchDays(b) >= 0 && b.qty > 0)
    .sort((a, b) => (a.exp < b.exp ? -1 : 1));
  for (const b of bs) {
    const t = Math.min(b.qty, left);
    b.qty -= t;
    left -= t;
    if (!left) break;
  }
  m.batches = m.batches.filter((b) => b.qty > 0 || batchDays(b) < 0);
  return left === 0;
}
function snapshotStatus() {
  const o = {};
  DB.meds.forEach((m) => (o[m.id] = stockStatus(m)));
  return o;
}
function alertText(m, st) {
  const q = sellable(m);
  if (st === "out") return `OUT OF STOCK: ${m.name} is currently unavailable.`;
  if (st === "critical")
    return `CRITICAL STOCK: ${m.name} has only ${q} unit${q === 1 ? "" : "s"} left (minimum ${m.min}). Reorder immediately.`;
  if (st === "low")
    return `LOW STOCK ALERT: ${m.name} is running low. Only ${q} unit${q === 1 ? "" : "s"} remain. Please prepare a new stock order.`;
  return "";
}
function newAlerts(before) {
  const out = [];
  DB.meds.forEach((m) => {
    const a = stockStatus(m);
    if (
      a !== "ok" &&
      a !== before[m.id] &&
      (before[m.id] === "ok" ||
        (before[m.id] === "low" && a !== "low") ||
        (before[m.id] === "critical" && a === "out"))
    )
      out.push({ med: m, st: a, text: alertText(m, a) });
  });
  return out;
}
function nextSeq(k, pre, w = 6) {
  DB.seq[k] = (DB.seq[k] || 0) + 1;
  return pre + String(DB.seq[k]).padStart(w, "0");
}

function validateCart(cart, opts = {}) {
  if (!cart.length) return "The cart is empty.";
  for (const it of cart) {
    const m = medById(it.id);
    if (!m) return "Unknown medicine in cart.";
    if (!Number.isInteger(+it.qty) || +it.qty < 1)
      return `Enter a valid quantity for ${m.name}.`;
    const q = sellable(m);
    if (q <= 0)
      return quarantined(m) > 0
        ? `${m.name} is expired and quarantined — it cannot be sold.`
        : `${m.name} is out of stock.`;
    if (+it.qty > q)
      return `Only ${q} unit(s) of ${m.name} are available (expired stock is excluded).`;
    if (m.rx && !opts.rxOk)
      return `${m.name} is prescription-only. Tick “Prescription verified” after checking a valid prescription.`;
    if (m.rx && !opts.skipRole && !can("sell.rx"))
      return `${m.name} is prescription-only. Only a pharmacist or administrator can dispense it.`;
  }
  return null;
}
function recordSale(cart, o = {}) {
  const err = validateCart(cart, o);
  if (err) return { error: err };
  const before = snapshotStatus();
  const items = [];
  cart.forEach((it) => {
    const m = medById(it.id);
    deductFEFO(m, +it.qty);
    items.push([m.id, +it.qty, m.price]);
  });
  const total = sum(items, (i) => i[1] * i[2]);
  const tx = {
    id: nextSeq("tx", "TX-"),
    ts: o.ts || Date.now(),
    items,
    total,
    cus: o.customerId || null,
    emp: (S.user || {}).id,
    pay: o.payment || "Cash",
    rx: cart.some((i) => medById(i.id).rx) ? 1 : 0,
    src: o.src || "pos",
  };
  DB.txs.push(tx);
  logAct(
    "sale",
    `Processed transaction ${tx.id} — ${items.length} item(s), ${money(total)}`,
    { ref: tx.id },
  );
  const alerts = newAlerts(before);
  alerts.forEach((a) => logAct("alert", a.text, { med: a.med.id }));
  save();
  return { tx, alerts };
}
function receiveStock(medId, d) {
  const m = medById(medId);
  const before = snapshotStatus();
  let b = m.batches.find((x) => x.no === d.batch && x.exp === d.exp);
  if (b) b.qty += d.qty;
  else m.batches.push({ no: d.batch, qty: d.qty, exp: d.exp });
  if (d.purchase) m.purchase = d.purchase;
  if (d.supplier) m.supplier = d.supplier;
  DB.moves.push({
    id: nextSeq("mv", "MV-"),
    ts: Date.now(),
    med: m.id,
    type: "received",
    qty: d.qty,
    by: S.user.name,
    batch: d.batch,
    note: "Delivery from " + (d.supplier || m.supplier),
  });
  logAct(
    "stock.add",
    `Registered delivery: +${d.qty} × ${m.name} (batch ${d.batch})`,
    { med: m.id },
  );
  save();
  return newAlerts(before);
}
function adjustStock(medId, newQty, reason) {
  const m = medById(medId);
  const q = sellable(m);
  const delta = newQty - q;
  if (!delta) return;
  if (delta > 0) {
    const live = m.batches
      .filter((b) => batchDays(b) >= 0)
      .sort((a, b) => (a.exp < b.exp ? 1 : -1))[0];
    if (live) live.qty += delta;
    else
      m.batches.push({
        no: "ADJ-" + pad(new Date().getMonth() + 1) + pad(new Date().getDate()),
        qty: delta,
        exp: iso(addDays(T0(), 365)),
      });
  } else deductFEFO(m, -delta);
  DB.moves.push({
    id: nextSeq("mv", "MV-"),
    ts: Date.now(),
    med: m.id,
    type: "adjusted",
    qty: delta,
    by: S.user.name,
    note: reason,
  });
  logAct("stock.adjust", `Adjusted ${m.name}: ${q} → ${newQty} (${reason})`, {
    med: m.id,
  });
  save();
}
function writeOffExpired(medId) {
  const m = medById(medId);
  const ex = m.batches.filter((b) => batchDays(b) < 0);
  if (!ex.length) return 0;
  const q = sum(ex, (b) => b.qty);
  m.batches = m.batches.filter((b) => batchDays(b) >= 0);
  DB.moves.push({
    id: nextSeq("mv", "MV-"),
    ts: Date.now(),
    med: m.id,
    type: "disposed",
    qty: -q,
    by: S.user.name,
    note: "Expired stock written off after quarantine",
  });
  logAct("stock.adjust", `Wrote off ${q} expired unit(s) of ${m.name}`, {
    med: m.id,
  });
  save();
  return q;
}

/* ---------- smart search ---------- */
function lev1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0,
    j = 0,
    e = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++e > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  return e + (a.length - i) + (b.length - j) <= 1;
}
function idx(m) {
  return (
    m._ix ||
    (m._ix = {
      n: m.name.toLowerCase(),
      g: (m.generic || "").toLowerCase(),
      b: (m.brand || "").toLowerCase(),
      c: catName(m).toLowerCase(),
      code: (m.code || "").toLowerCase(),
      bc: m.barcode || "",
      t: ((m.use || "") + " " + (m.ind || "")).toLowerCase(),
      words: (m.name + " " + (m.generic || "") + " " + (m.brand || ""))
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean),
    })
  );
}
function searchMeds(q, f = {}) {
  q = (q || "").trim().toLowerCase();
  let list = DB.meds;
  if (f.cat) list = list.filter((m) => m.cat === f.cat);
  if (f.brand) list = list.filter((m) => m.brand === f.brand);
  if (f.min != null && f.min !== "")
    list = list.filter((m) => m.price >= +f.min);
  if (f.max != null && f.max !== "")
    list = list.filter((m) => m.price <= +f.max);
  if (f.avail === "in") list = list.filter((m) => sellable(m) > 0);
  if (f.avail === "out") list = list.filter((m) => sellable(m) <= 0);
  if (f.expiring)
    list = list.filter((m) =>
      m.batches.some((b) => b.qty > 0 && batchDays(b) <= 90),
    );
  if (f.rx === "rx") list = list.filter((m) => m.rx);
  if (f.rx === "otc") list = list.filter((m) => !m.rx);
  if (!q) return list.map((m) => ({ m, s: 0 }));
  const toks = q.split(/\s+/).filter(Boolean);
  const res = [];
  for (const m of list) {
    const x = idx(m);
    let s = 0,
      ok = true;
    if (x.bc === q || x.code === q) s = 1000;
    else if (x.n === q) s = 900;
    else
      for (const t of toks) {
        let ts = 0;
        if (x.n.startsWith(t)) ts = 120;
        else if (x.words.some((w) => w.startsWith(t))) ts = 90;
        else if (x.n.includes(t)) ts = 70;
        else if (x.g.includes(t)) ts = 65;
        else if (x.b.includes(t)) ts = 60;
        else if (x.c.includes(t)) ts = 40;
        else if (x.code.includes(t) || x.bc.includes(t)) ts = 55;
        else if (
          t.length >= 4 &&
          x.words.some((w) => lev1(t, w.slice(0, t.length)) || lev1(t, w))
        )
          ts = 30;
        else if (t.length >= 4 && x.t.includes(t)) ts = 20;
        if (!ts) {
          ok = false;
          break;
        }
        s += ts;
      }
    if (!ok) continue;
    if (x.n.startsWith(q)) s += 60;
    s += Math.min(m.pop || 0, 10);
    res.push({ m, s });
  }
  return res.sort((a, b) => b.s - a.s || a.m.name.localeCompare(b.m.name));
}

/* ---------- notifications (derived live from inventory state) ---------- */
function notifications() {
  const L = [];
  DB.meds.forEach((m) => {
    const st = stockStatus(m),
      q = sellable(m);
    if (st !== "ok")
      L.push({
        key: st + ":" + m.id + ":" + q,
        type: st,
        sev: st === "out" ? 3 : st === "critical" ? 4 : 2,
        title:
          st === "out"
            ? "Out of stock"
            : st === "critical"
              ? "Critical stock"
              : "Low stock",
        text: alertText(m, st),
        med: m.id,
        ts: Date.now(),
      });
    m.batches.forEach((b) => {
      if (b.qty <= 0) return;
      const d = batchDays(b);
      if (d < 0)
        L.push({
          key: "exp:" + m.id + b.no,
          type: "expired",
          sev: 5,
          title: "Expired — quarantined",
          text: `EXPIRED: ${m.name} (batch ${b.no}) expired ${-d} day(s) ago. ${b.qty} unit(s) are quarantined and blocked from sale.`,
          med: m.id,
          ts: Date.now(),
        });
      else if (d <= 7)
        L.push({
          key: "e7:" + m.id + b.no,
          type: "expiring",
          sev: 4,
          title: "Expiring within 7 days",
          text: `EXPIRING SOON: ${m.name} (batch ${b.no}) expires in ${d} day(s) — ${b.qty} unit(s), ${money(b.qty * m.purchase)} at risk.`,
          med: m.id,
          ts: Date.now(),
        });
      else if (d <= 30)
        L.push({
          key: "e30:" + m.id + b.no,
          type: "expiring",
          sev: 2,
          title: "Expiring within 30 days",
          text: `${m.name} (batch ${b.no}) expires in ${d} days — ${b.qty} unit(s).`,
          med: m.id,
          ts: Date.now(),
        });
    });
  });
  DB.log
    .filter((l) => l.type === "med.add" && Date.now() - l.ts < 7 * DAY)
    .slice(0, 5)
    .forEach((l) =>
      L.push({
        key: "new:" + l.ts,
        type: "new",
        sev: 1,
        title: "New medicine added",
        text: l.text,
        med: l.med,
        ts: l.ts,
      }),
    );
  DB.log
    .filter((l) => /^stock\./.test(l.type))
    .slice(0, 5)
    .forEach((l) =>
      L.push({
        key: "chg:" + l.ts,
        type: "change",
        sev: 1,
        title: "Inventory change",
        text: l.text + " — by " + l.user,
        med: l.med,
        ts: l.ts,
      }),
    );
  DB.orders
    .filter((o) => o.status === "Pending")
    .forEach((o) =>
      L.push({
        key: "ord:" + o.id,
        type: "order",
        sev: 3,
        title: "New online order",
        text: `Order ${o.id} from ${o.customer.name} is waiting for confirmation${o.rxRequired ? " (prescription check required)" : ""}.`,
        ts: o.ts,
      }),
    );
  return L.sort((a, b) => b.sev - a.sev || b.ts - a.ts);
}
const unreadNotifs = () =>
  notifications().filter((n) => n.sev >= 3 && !DB.reads[n.key]);

/* ---------- analytics primitives ---------- */
const txDay = (t) => iso(t.ts);
function txsBetween(a, b) {
  return DB.txs.filter((t) => t.ts >= a && t.ts < b);
}
const todayTxs = () => txsBetween(T0().getTime(), T0().getTime() + DAY);
const units = (t) => sum(t.items, (i) => i[1]);
function velocity(m, days = 14) {
  const from = Date.now() - days * DAY;
  let u = 0;
  for (let i = DB.txs.length - 1; i >= 0; i--) {
    const t = DB.txs[i];
    if (t.ts < from) break;
    t.items.forEach((it) => {
      if (it[0] === m.id) u += it[1];
    });
  }
  return u / days;
}
function velocityMap(days = 14) {
  const from = Date.now() - days * DAY,
    o = {};
  for (let i = DB.txs.length - 1; i >= 0; i--) {
    const t = DB.txs[i];
    if (t.ts < from) break;
    t.items.forEach((it) => (o[it[0]] = (o[it[0]] || 0) + it[1]));
  }
  Object.keys(o).forEach((k) => (o[k] /= days));
  return o;
}
function reorderSuggestions() {
  const vm = velocityMap(14),
    lead = DB.settings.lead || 5,
    out = [];
  DB.meds.forEach((m) => {
    const q = sellable(m),
      v = vm[m.id] || 0,
      left = v > 0 ? q / v : Infinity,
      below = q <= m.min;
    if (!(below || left <= lead + 7)) return;
    let qty = Math.max(
      Math.ceil((v * (lead + 21) - q) / 5) * 5,
      below
        ? Math.max(m.max - q, 0) > 0
          ? Math.ceil(Math.min(m.max - q, Math.max(m.min * 2, v * 21)) / 5) * 5
          : 0
        : 0,
      0,
    );
    qty = Math.max(qty, 5);
    const pr = q === 0 || left <= lead ? "urgent" : below ? "high" : "soon";
    const text = below
      ? `${m.name} is at ${q} unit(s), at or under its minimum of ${m.min}.${v ? ` Recent demand is about ${v.toFixed(1)} units/day.` : ""} Consider ordering ${qty} additional units.`
      : `Based on recent sales, ${m.name} may reach its minimum stock level in about ${Math.max(0, Math.round((q - m.min) / Math.max(v, 0.01)))} day(s). Consider ordering ${qty} additional units.`;
    out.push({ m, q, v, left, qty, pr, text, cost: qty * m.purchase });
  });
  return out.sort(
    (a, b) =>
      ({ urgent: 0, high: 1, soon: 2 })[a.pr] -
        { urgent: 0, high: 1, soon: 2 }[b.pr] || a.left - b.left,
  );
}
function demandTrends(days = 14) {
  const now = Date.now(),
    a = now - days * DAY,
    b = now - 2 * days * DAY,
    cur = {},
    prev = {};
  for (let i = DB.txs.length - 1; i >= 0; i--) {
    const t = DB.txs[i];
    if (t.ts < b) break;
    const tgt = t.ts >= a ? cur : prev;
    t.items.forEach((it) => (tgt[it[0]] = (tgt[it[0]] || 0) + it[1]));
  }
  return DB.meds
    .map((m) => {
      const c = cur[m.id] || 0,
        p = prev[m.id] || 0;
      const ch = p ? ((c - p) / p) * 100 : c ? 100 : 0;
      return {
        m,
        c,
        p,
        ch,
        dir:
          c + p >= 20 && ch >= 25
            ? "up"
            : c + p >= 20 && ch <= -25
              ? "down"
              : "flat",
      };
    })
    .filter((x) => x.c + x.p > 0);
}

/* =====================================================================
   SEED  ·  fictional demonstration data, generated relative to today
   ===================================================================== */
function seedData() {
  const rnd = mulberry32(77031),
    R = (a, b) => a + rnd() * (b - a),
    RI = (a, b) => Math.floor(R(a, b + 0.999)),
    pick = (a) => a[Math.floor(rnd() * a.length)];
  const now = Date.now(),
    t0 = T0().getTime();
  const D = {
    v: 3,
    seq: { tx: 0, ord: 1000, cus: 0, mv: 0, cnt: 0, med: 0 },
    meds: [],
    archived: [],
    txs: [],
    customers: [],
    staff: [],
    orders: [],
    moves: [],
    log: [],
    counts: [],
    reads: {},
    settings: { name: "Pharma Smart Demo Pharmacy", lead: 5, anim: true },
  };
  D.staff = [
    {
      id: "STF-001",
      name: "System Administrator",
      short: "Administrator",
      role: "admin",
      email: "admin@pharmasmart.demo",
      phone: "+251 900 000 001",
      status: "active",
      joined: "2024-01-10",
    },
    {
      id: "STF-002",
      name: "Dr. Selam Tadesse",
      short: "Selam",
      role: "pharmacist",
      email: "pharmacist@pharmasmart.demo",
      phone: "+251 900 000 002",
      status: "active",
      joined: "2024-03-04",
    },
    {
      id: "STF-003",
      name: "Daniel Bekele",
      short: "Daniel",
      role: "pharmacist",
      email: "daniel@pharmasmart.demo",
      phone: "+251 900 000 003",
      status: "active",
      joined: "2024-06-18",
    },
    {
      id: "STF-004",
      name: "Abel Mekonnen",
      short: "Abel",
      role: "inventory",
      email: "inventory@pharmasmart.demo",
      phone: "+251 900 000 004",
      status: "active",
      joined: "2024-02-12",
    },
    {
      id: "STF-005",
      name: "Hana Girma",
      short: "Hana",
      role: "cashier",
      email: "cashier@pharmasmart.demo",
      phone: "+251 900 000 005",
      status: "active",
      joined: "2024-09-01",
    },
    {
      id: "STF-006",
      name: "Rahel Alemu",
      short: "Rahel",
      role: "cashier",
      email: "rahel@pharmasmart.demo",
      phone: "+251 900 000 006",
      status: "active",
      joined: "2025-01-20",
    },
  ];
  const FN = [
    "Abebe",
    "Almaz",
    "Bekele",
    "Birtukan",
    "Dawit",
    "Eyerusalem",
    "Fikadu",
    "Genet",
    "Hana",
    "Henok",
    "Kidist",
    "Lemlem",
    "Mekdes",
    "Nardos",
    "Samuel",
    "Selamawit",
    "Tigist",
    "Yonas",
    "Zelalem",
    "Meron",
    "Mulugeta",
    "Rahel",
    "Tesfaye",
    "Saron",
    "Biruk",
    "Hiwot",
    "Robel",
    "Liya",
    "Yared",
    "Blen",
    "Kaleb",
    "Ruth",
  ];
  const LN = [
    "Alemu",
    "Bekele",
    "Tadesse",
    "Girma",
    "Haile",
    "Mengistu",
    "Assefa",
    "Desta",
    "Kebede",
    "Tesfaye",
    "Wolde",
    "Negash",
    "Abera",
    "Gebre",
    "Yilma",
    "Teshome",
  ];
  for (let i = 0; i < 32; i++)
    D.customers.push({
      id: "CUS-" + String(i + 1).padStart(4, "0"),
      name: FN[i] + " " + pick(LN),
      phone: "+251 900 000 " + String(100 + i * 7).padStart(3, "0"),
      reg: t0 - RI(5, 400) * DAY,
      notes: rnd() < 0.15 ? "Prefers SMS reminders (demo note)" : "",
    });
  D.seq.cus = 32;

  /* medicines */
  const mkBatchNo = () =>
    "B" +
    pad(RI(24, 26)) +
    "-" +
    pad(RI(1, 12)) +
    String.fromCharCode(65 + RI(0, 5)) +
    RI(10, 99);
  const expDays = () => {
    const r = rnd();
    return r < 0.03
      ? RI(2, 7)
      : r < 0.1
        ? RI(8, 30)
        : r < 0.2
          ? RI(31, 90)
          : RI(120, 900);
  };
  CATALOG.forEach((c, i) => {
    const price = c.p,
      purchase = Math.round(price * R(0.66, 0.82) * 100) / 100;
    let min = Math.max(4, Math.round((6 + c.pop * 4) * (c.pop <= 2 ? 0.5 : 1)));
    if (price > 1000) min = Math.max(3, Math.round(min * 0.25));
    else if (price > 300) min = Math.max(4, Math.round(min * 0.5));
    const r = rnd();
    let q =
      r < 0.02
        ? 0
        : r < 0.045
          ? Math.max(1, Math.floor(min * R(0.1, 0.5)))
          : r < 0.1
            ? Math.max(1, Math.floor(min * R(0.55, 1)))
            : Math.round(min * R(1.3, 4.2));
    const batches = [];
    if (q > 0) {
      const e1 = expDays();
      if (rnd() < 0.3 && q > 6) {
        const a = Math.round(q * R(0.3, 0.6));
        batches.push(
          { no: mkBatchNo(), qty: a, exp: iso(addDays(T0(), e1)) },
          {
            no: mkBatchNo(),
            qty: q - a,
            exp: iso(addDays(T0(), e1 + RI(60, 300))),
          },
        );
      } else
        batches.push({ no: mkBatchNo(), qty: q, exp: iso(addDays(T0(), e1)) });
    }
    if (rnd() < 0.04)
      batches.push({
        no: mkBatchNo(),
        qty: RI(4, 22),
        exp: iso(addDays(T0(), -RI(4, 120))),
      });
    const m = {
      id: c.id,
      code: "PS-" + c.id.slice(4),
      barcode: makeEAN(i + 1),
      name: c.n,
      cat: c.c,
      form: c.f,
      strength: c.s,
      rx: c.rx ? 1 : 0,
      ctl: c.rx === 2 ? 1 : 0,
      price,
      purchase,
      min,
      max: min * 5,
      supplier: SUPPLIERS[i % SUPPLIERS.length],
      loc: {
        sec: c.loc[0],
        rack: c.loc[1],
        shelf: c.loc[2],
        col: c.loc[3],
        bin: c.loc[4],
      },
      added: t0 - RI(20, 500) * DAY,
      pop: c.pop,
      batches,
    };
    D.meds.push(hydrate(m));
  });
  D.seq.med = CATALOG.length;
  const M = (n) => D.meds.find((m) => m.name === n);
  const pcm = M("Paracetamol 500mg");
  pcm.min = 20;
  pcm.max = 300;
  pcm.batches = [{ no: "PCM-26B12", qty: 24, exp: iso(addDays(T0(), 420)) }];
  const amx = M("Amoxicillin 500mg");
  amx.min = 30;
  amx.max = 200;
  amx.batches = [];
  const ors = M("Oral Rehydration Salts (ORS) Sachet 20.5g");
  ors.min = 40;
  ors.max = 400;
  ors.batches = [{ no: "ORS-26A03", qty: 148, exp: iso(addDays(T0(), 380)) }];
  const cet = M("Cetirizine 10mg");
  cet.min = 30;
  cet.batches = [{ no: "CTZ-26C07", qty: 22, exp: iso(addDays(T0(), 300)) }];
  const vtc = M("Vitamin C 500mg");
  vtc.min = 40;
  vtc.max = 240;
  vtc.batches = [{ no: "VTC-26A09", qty: 96, exp: iso(addDays(T0(), 330)) }];
  const ibu = M("Ibuprofen 400mg");
  ibu.min = 40;
  ibu.batches = [{ no: "IBU-26A21", qty: 9, exp: iso(addDays(T0(), 260)) }];

  /* transactions: 60 days of weighted, trending sales */
  const rising = new Set([
    "Cetirizine 10mg",
    "Vitamin C 500mg",
    "Cold and flu relief 500/2/5mg",
    "Paracetamol 500mg",
    "Salbutamol Inhaler 100mcg/dose",
    "Loratadine 10mg",
    "Ambroxol 30mg/5ml 100ml Syrup",
    "Multivitamin and minerals Pack of 30",
  ]);
  const falling = new Set([
    "Chloroquine 150mg",
    "Ciprofloxacin 500mg",
    "Albendazole 400mg",
    "Aspirin 300mg",
    "Metronidazole 500mg",
    "Chlorpheniramine 4mg",
  ]);
  const DOW = [0.8, 1, 1, 1.05, 1, 1.12, 1.2],
    HW = [3, 6, 8, 8, 6, 5, 5, 6, 7, 8, 8, 6, 3];
  const sellers = D.staff.filter(
      (s) => s.role === "cashier" || s.role === "pharmacist",
    ),
    pharm = D.staff.filter((s) => s.role === "pharmacist");
  const cum = (dayFrac) => {
    let t = 0;
    const c = D.meds.map((m) => {
      let w = Math.pow(m.pop, 2.6);
      if (rising.has(m.name)) w *= 1 + dayFrac * 2.4;
      if (falling.has(m.name)) w *= 1 - dayFrac * 0.7;
      if (m.price > 1500) w *= 0.2;
      if (m.ctl) w *= 0.3;
      t += w;
      return t;
    });
    return { c, t };
  };
  const raw = [];
  for (let d = 59; d >= 0; d--) {
    const day0 = t0 - d * DAY,
      dow = new Date(day0).getDay(),
      frac = (59 - d) / 59;
    const cm = cum(frac);
    let n = Math.round((48 + (59 - d) * 0.28) * DOW[dow] * R(0.86, 1.14));
    let endT = day0 + 21 * 3600e3;
    if (d === 0) {
      const el = clamp((now - t0 - 8 * 3600e3) / (13 * 3600e3), 0.25, 1);
      n = Math.max(30, Math.round(n * el));
      endT = Math.max(now - 60e3, t0 + 8.5 * 3600e3);
    }
    for (let k = 0; k < n; k++) {
      let hw = R(0, sum(HW)),
        h = 0;
      for (; h < HW.length; h++) {
        hw -= HW[h];
        if (hw <= 0) break;
      }
      let ts = day0 + (8 + h) * 3600e3 + RI(0, 3599) * 1000;
      if (ts > endT) ts = endT - RI(0, 3000) * 1000;
      if (d === 0 && ts > now) ts = now - RI(1, 7200) * 1000;
      if (d === 0 && ts < t0) ts = t0 + RI(8, 12) * 3600e3 * 0.5;
      const nItems = rnd() < 0.45 ? 1 : rnd() < 0.8 ? 2 : rnd() < 0.95 ? 3 : 4,
        items = [],
        seen = new Set();
      for (let j = 0; j < nItems; j++) {
        let r = rnd() * cm.t,
          lo = 0,
          hi = cm.c.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (cm.c[mid] >= r) hi = mid;
          else lo = mid + 1;
        }
        const m = D.meds[lo];
        if (seen.has(m.id)) continue;
        seen.add(m.id);
        let q = 1 + Math.floor(-Math.log(1 - rnd()) * 0.9);
        q = Math.min(q, price10(m));
        items.push([m.id, q, m.price]);
      }
      const rx = items.some((i) => medByIdD(D, i[0]).rx),
        emp = rx
          ? pick(pharm)
          : pick([
              ...sellers,
              sellers[2],
              sellers[3],
              sellers[2],
              sellers[3],
              sellers[0],
            ]);
      raw.push({
        ts,
        items,
        total: sum(items, (i) => i[1] * i[2]),
        cus: rnd() < 0.35 ? pick(D.customers).id : null,
        emp: emp.id,
        pay:
          rnd() < 0.6
            ? "Cash"
            : rnd() < 0.6
              ? "Mobile Money"
              : rnd() < 0.6
                ? "Card"
                : "Bank Transfer",
        rx: rx ? 1 : 0,
        src: "pos",
      });
    }
  }
  function price10(m) {
    return m.price < 40 ? 6 : m.price < 150 ? 4 : 2;
  }
  function medByIdD(DD, id) {
    return DD.meds.find((m) => m.id === id);
  }
  raw
    .sort((a, b) => a.ts - b.ts)
    .forEach((t) => {
      D.seq.tx++;
      t.id = "TX-" + String(D.seq.tx).padStart(6, "0");
      D.txs.push(t);
    });

  /* movement history: deliveries sized so the stock flow balances */
  const sold = {};
  D.txs.forEach((t) =>
    t.items.forEach((i) => (sold[i[0]] = (sold[i[0]] || 0) + i[1])),
  );
  const invMgr = D.staff[3];
  D.meds.forEach((m) => {
    const now_ = totalQty(m),
      s60 = sold[m.id] || 0,
      opening = Math.round(R(0.4, 1.1) * (sellable(m) + s60 * 0.5)),
      recv = Math.max(0, now_ + s60 - opening);
    if (!recv) return;
    const parts = recv > 12 && rnd() < 0.6 ? 2 : 1;
    let left = recv;
    for (let p = 0; p < parts; p++) {
      const q = p === parts - 1 ? left : Math.round(recv * R(0.3, 0.6));
      left -= q;
      if (q <= 0) continue;
      D.seq.mv++;
      D.moves.push({
        id: "MV-" + String(D.seq.mv).padStart(6, "0"),
        ts: now - RI(1, 57) * DAY - RI(0, 9) * 3600e3,
        med: m.id,
        type: "received",
        qty: q,
        by: rnd() < 0.8 ? invMgr.name : D.staff[0].name,
        batch: m.batches[0] ? m.batches[0].no : "—",
        note: "Delivery from " + m.supplier,
      });
    }
    m.batches
      .filter((b) => batchDays(b) < 0)
      .forEach((b) => {
        D.seq.mv++;
        D.moves.push({
          id: "MV-" + String(D.seq.mv).padStart(6, "0"),
          ts: Math.min(now - 3600e3, parseD(b.exp).getTime() + DAY),
          med: m.id,
          type: "quarantined",
          qty: -b.qty,
          by: "System",
          batch: b.no,
          note: "Batch expired — automatically quarantined",
        });
      });
  });
  for (let i = 0; i < 9; i++) {
    const m = pick(D.meds);
    D.seq.mv++;
    D.moves.push({
      id: "MV-" + String(D.seq.mv).padStart(6, "0"),
      ts: now - RI(1, 40) * DAY,
      med: m.id,
      type: "adjusted",
      qty: pick([-3, -2, -1, 2, 4, -5]),
      by: pick([invMgr.name, D.staff[0].name]),
      note: pick([
        "Stock count correction",
        "Damaged packaging",
        "Counting error found",
      ]),
    });
  }
  D.moves.sort((a, b) => a.ts - b.ts);

  /* orders */
  const otc = D.meds.filter((m) => !m.rx && sellable(m) > 20 && m.price < 400),
    rxm = D.meds.filter(
      (m) => m.rx && !m.ctl && sellable(m) > 20 && m.price < 300,
    );
  const OS = [
    "Pending",
    "Pending",
    "Confirmed",
    "Preparing",
    "Ready for collection",
    "Completed",
    "Completed",
    "Cancelled",
  ];
  OS.forEach((st, i) => {
    const its = [];
    const n = RI(1, 3);
    for (let k = 0; k < n; k++) {
      const m = pick(otc);
      if (!its.find((x) => x.id === m.id))
        its.push({ id: m.id, qty: RI(1, 3), price: m.price });
    }
    let rxReq = false;
    if (i === 1) {
      const m = pick(rxm);
      its.push({ id: m.id, qty: 1, price: m.price });
      rxReq = true;
    }
    const c = pick(D.customers),
      ts = now - (i * 5 + RI(1, 4)) * 3600e3 * (i > 4 ? 6 : 1);
    D.orders.push({
      id: "ORD-" + (1001 + i),
      ts,
      customer: { name: c.name, phone: c.phone },
      items: its,
      total: sum(its, (x) => x.qty * x.price),
      status: st,
      rxRequired: rxReq,
      rxVerified: false,
      note: "",
      history: [{ ts, status: "Pending", by: "Customer (online)" }].concat(
        st !== "Pending"
          ? [{ ts: ts + 25 * 60e3, status: st, by: D.staff[1].name }]
          : [],
      ),
    });
  });
  D.seq.ord = 1000 + OS.length;

  /* activity log */
  const L = D.log;
  const A_ = (agoMin, u, type, text, extra) =>
    L.push({
      ts: now - agoMin * 60e3,
      uid: u.id,
      user: u.name,
      role: u.role,
      type,
      text,
      ...(extra || {}),
    });
  const st = D.staff;
  A_(35, st[0], "med.edit", "Updated price of Ibuprofen 400mg", {
    med: ibu.id,
  });
  A_(
    80,
    st[3],
    "stock.add",
    "Registered delivery: +120 × Vitamin C 500mg (batch B26-05C41)",
  );
  A_(
    140,
    st[1],
    "customer.add",
    "Registered customer " +
      D.customers[31].name +
      " (" +
      D.customers[31].id +
      ")",
  );
  A_(
    210,
    st[3],
    "stock.adjust",
    "Adjusted Folic acid 5mg: 61 → 58 (Counting error found)",
  );
  A_(
    330,
    st[0],
    "med.add",
    "Added medicine Black seed oil capsules 500mg (demo)",
  );
  A_(520, st[1], "med.edit", "Updated shelf location of Cetirizine 10mg");
  A_(900, st[4], "sale", "Processed transaction " + D.txs[D.txs.length - 1].id);
  A_(
    1300,
    st[3],
    "stock.add",
    "Registered delivery: +300 × Paracetamol 500mg (batch PCM-26B12)",
  );
  A_(1500, st[0], "staff", "Created cashier account for Rahel Alemu");
  A_(
    2100,
    st[1],
    "order",
    "Verified prescription and confirmed order ORD-1003",
  );
  for (let i = 0; i < 14; i++) {
    const t = D.txs[D.txs.length - 1 - i * 3];
    const emp = staffById_(D, t.emp);
    L.push({
      ts: t.ts,
      uid: emp.id,
      user: emp.name,
      role: emp.role,
      type: "sale",
      text: `Processed transaction ${t.id} — ${t.items.length} item(s), ${money(t.total)}`,
      ref: t.id,
    });
  }
  function staffById_(DD, id) {
    return DD.staff.find((s) => s.id === id);
  }
  L.sort((a, b) => b.ts - a.ts);

  /* stock counts (inventory-loss monitoring) */
  [
    ["Folic acid 5mg", 3, "review"],
    ["Metformin 500mg", -2, "resolved"],
    ["Tramadol 50mg", -7, "review"],
    ["Cotton wool 100g", 1, "resolved"],
    ["Diazepam 5mg", -4, "review"],
    ["Omeprazole 20mg", -1, "resolved"],
  ].forEach(([n, diff, status], i) => {
    const m = M(n);
    const sys = sellable(m) - (status === "resolved" ? 0 : 0);
    D.seq.cnt++;
    D.counts.push({
      id: "CNT-" + String(D.seq.cnt).padStart(4, "0"),
      ts: now - (i * 2 + 1) * DAY,
      med: m.id,
      system: sys,
      physical: sys + diff,
      by: D.staff[3].name,
      status,
      note: status === "resolved" ? "Adjusted after recount" : "",
    });
  });
  return D;
}
/* =====================================================================
   UI INFRASTRUCTURE  ·  toasts, modals, tooltip, router, shell, autocomplete, drawer
   ===================================================================== */
const A = {}; // global action registry used by inline handlers
const PAGES = {}; // page registry: PAGES[id] = {title, icon, render(), mount()}
const NAV = [
  ["dashboard", "Overview Dashboard", "dashboard"],
  ["discovery", "Medicine Discovery", "search"],
  ["shelf", "3D Pharmacy Shelf", "box"],
  ["inventory", "Medicine Inventory", "package"],
  ["sales", "Sales & Transactions", "receipt"],
  ["customers", "Customers", "users"],
  ["ordering", "Medicine Ordering", "cart"],
  ["alerts", "Low Stock Alerts", "bell"],
  ["expiry", "Expiry Monitoring", "clock"],
  ["analytics", "Analytics & Reports", "chart"],
  ["staff", "Pharmacy Staff", "shield"],
  ["settings", "Settings", "sliders"],
];

/* ---------- toast ---------- */
function toast(msg, type = "ok", ms) {
  const t = document.createElement("div");
  t.className = "toast " + type;
  t.innerHTML = `<span class="ti">${ic({ ok: "check", warn: "alert", err: "x", alert: "bell", info: "info" }[type] || "info", 18)}</span><div>${msg}</div><button aria-label="Close" onclick="this.parentNode.remove()">${ic("x", 14)}</button>`;
  $("#toasts").appendChild(t);
  requestAnimationFrame(() => t.classList.add("in"));
  setTimeout(
    () => {
      t.classList.remove("in");
      setTimeout(() => t.remove(), 300);
    },
    ms || (type === "alert" ? 9000 : 4200),
  );
}
function toastAlerts(list) {
  list.forEach((a, i) =>
    setTimeout(
      () =>
        toast(
          `<b>${esc(a.st === "out" ? "Out of stock" : a.st === "critical" ? "Critical stock" : "Low stock")}</b><br>${esc(a.text)}`,
          "alert",
        ),
      450 + i * 500,
    ),
  );
}

/* ---------- modal ---------- */
function modal({ title, body, foot = "", size = "", cls = "" }) {
  closeModal(true);
  const el = document.createElement("div");
  el.className = "modal-bg";
  el.id = "modal";
  el.innerHTML = `<div class="modal ${size} ${cls}" role="dialog" aria-modal="true"><div class="modal-h"><h3>${title}</h3><button class="icon-btn" onclick="closeModal()" aria-label="Close">${ic("x", 18)}</button></div><div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ""}</div>`;
  el.addEventListener("mousedown", (e) => {
    if (e.target === el) closeModal();
  });
  $("#overlay-root").appendChild(el);
  requestAnimationFrame(() => el.classList.add("in"));
  const f = $("input:not([type=hidden]),select,textarea", el);
  if (f && !f.closest(".no-focus")) setTimeout(() => f.focus(), 60);
  return el;
}
function closeModal(instant) {
  const m = $("#modal");
  if (!m) return;
  if (instant) m.remove();
  else {
    m.classList.remove("in");
    setTimeout(() => m.remove(), 200);
  }
}
A.closeModal = closeModal;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (document.body.classList.contains("pb-menu-open")) {
      if ($(".pb-m-sub .sub.open")) {
        pbSubClose();
        const t = $(".pb-m-sub-t");
        if (t) t.focus();
        return;
      }
      A.pbMenu(false);
      return;
    }
    closeModal();
    closeDrawer();
    closeDropdowns();
  }
  if (e.key === "Tab" && document.body.classList.contains("pb-menu-open")) {
    const mob = $("#pb-mob");
    if (!mob) return;
    const f = $$(
      'button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])',
      mob,
    ).filter((el) => !el.disabled && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0],
      last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});
document.addEventListener("click", (e) => {
  if (!document.body.classList.contains("pb-menu-open")) return;
  if (e.target.closest("#pb-burger")) return;
  if (e.target.closest(".pb-mob-in")) {
    if (!e.target.closest(".pb-m-sub")) pbSubClose();
    return;
  }
  if (e.target.closest("#pb-mob")) A.pbMenu(false, { restoreFocus: false });
});

/* ---------- confirm ---------- */
function confirmBox(
  msg,
  onYes,
  { yes = "Confirm", danger = false, title = "Please confirm" } = {},
) {
  window.__cf = onYes;
  modal({
    title,
    size: "sm",
    body: `<p class="lead">${msg}</p>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn ${danger ? "danger" : "primary"}" onclick="closeModal();window.__cf()">${yes}</button>`,
  });
}

/* ---------- tooltip ---------- */
(function () {
  const tip = () => $("#tip");
  document.addEventListener("mouseover", (e) => {
    const el = e.target.closest && e.target.closest("[data-tip]");
    if (!el) return;
    const t = tip();
    t.innerHTML = el.dataset.tip;
    t.classList.add("on");
  });
  document.addEventListener("mousemove", (e) => {
    const t = tip();
    if (!t.classList.contains("on")) return;
    const w = t.offsetWidth,
      h = t.offsetHeight;
    let x = e.clientX + 14,
      y = e.clientY + 16;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    if (y + h > innerHeight - 8) y = e.clientY - h - 14;
    t.style.transform = `translate(${x}px,${y}px)`;
  });
  document.addEventListener("mouseout", (e) => {
    const el = e.target.closest && e.target.closest("[data-tip]");
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget)))
      tip().classList.remove("on");
  });
})();

/* ---------- dropdown management ---------- */
function closeDropdowns() {
  $$(".dd.open").forEach((d) => d.classList.remove("open"));
  $$(".sug.on").forEach((s) => s.classList.remove("on"));
}
document.addEventListener("click", (e) => {
  if (!e.target.closest(".dd,.sugwrap,[data-dd]")) closeDropdowns();
});
A.dd = (id, ev) => {
  ev && ev.stopPropagation();
  const d = $("#" + id),
    o = d.classList.contains("open");
  closeDropdowns();
  if (!o) d.classList.add("open");
};

/* ---------- router ---------- */
let shellBuilt = false,
  CURPAGE = "";
function showView(v) {
  ["landing", "shop", "app"].forEach((id) => {
    const e = $("#" + id);
    if (e) e.hidden = id !== v;
  });
  document.body.dataset.view = v;
}
function route() {
  const h = location.hash.replace(/^#\/?/, ""),
    parts = h.split("/"),
    page = parts[0],
    sub = parts.slice(1);
  closeDropdowns();
  closeDrawer();
  if (document.body.classList.contains("pb-menu-open"))
    A.pbMenu(false, { restoreFocus: false });
  else document.body.classList.remove("pb-menu-open");
  if (page === "shop") {
    heroParkForNoHero();
    showView("shop");
    document.title = "Online Store - PHARMA SMART";
    renderShop();
    return;
  }
  /* public website routes (available to everyone, before the staff login check) */
  const PUBR = [
      "about",
      "services",
      "find",
      "safety",
      "news",
      "contact",
      "login",
    ],
    homeExplicit = page === "" && (!S.user || location.hash === "#/");
  if (PUBR.includes(page) || homeExplicit || (page === "team" && !S.user)) {
    showView("landing");
    renderPublic(
      page === "team" ? "about" : page === "login" || !page ? "home" : page,
      page === "team" ? ["team"] : sub,
    );
    if (page === "login" && !S.user) setTimeout(() => A.loginModal(), 200);
    return;
  }
  if (!S.user) {
    showView("landing");
    renderPublic("home", []);
    setTimeout(() => A.loginModal(), 200);
    return;
  }
  const p = page || "dashboard",
    def = PAGES[p];
  if (!def || (p !== "team" && !ROLES[S.user.role].pages.includes(p))) {
    if (p && def)
      toast(
        `Your role (${ROLES[S.user.role].label}) cannot open ${def.title}.`,
        "warn",
      );
    location.hash = "#/dashboard";
    return;
  }
  showView("app");
  document.title = def.title + " · PHARMA SMART (staff)";
  if (!shellBuilt) buildShell();
  CURPAGE = p;
  $$(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.p === p));
  const main = $("#main");
  main.innerHTML = def.render();
  main.scrollTop = 0;
  $("#app").classList.remove("menu-open");
  def.mount && def.mount();
  updateBadges();
}
function refresh(keepScroll = true) {
  const m = $("#main"),
    y = m ? m.scrollTop : 0;
  if (S.user && !$("#app").hidden && PAGES[CURPAGE]) {
    m.innerHTML = PAGES[CURPAGE].render();
    PAGES[CURPAGE].mount && PAGES[CURPAGE].mount();
    if (keepScroll) m.scrollTop = y;
    updateBadges();
  } else route();
}
A.nav = (p) => {
  if (location.hash === "#/" + p) route();
  else location.hash = "#/" + p;
};
window.addEventListener("hashchange", route);

/* ---------- login / logout ---------- */
function login(user) {
  S.user = user;
  localStorage.setItem(SES_KEY, user.id);
  shellBuilt = false;
  location.hash = "#/dashboard";
  route();
}
A.logout = () => {
  S.user = null;
  localStorage.removeItem(SES_KEY);
  shellBuilt = false;
  location.hash = "#/";
  route();
};
A.switchUser = (id) => {
  const u = staffById(id);
  if (u) {
    login(u);
    toast(
      `Switched to <b>${esc(ROLES[u.role].label)}</b> demo account`,
      "info",
    );
  }
};

/* ---------- app shell ---------- */
function buildShell() {
  const u = S.user,
    r = ROLES[u.role],
    navs = NAV.filter((n) => r.pages.includes(n[0]));
  $("#app").innerHTML = `
  <aside class="side" id="side">
    <div class="brand" onclick="A.nav('dashboard')"><span class="logo">${logoSVG(30)}</span><div class="btx"><b>PHARMA SMART</b><small>Intelligent Pharmacy</small></div></div>
    <nav class="nav">${navs.map((n) => `<a href="#/${n[0]}" data-p="${n[0]}" title="${n[1]}">${ic(n[2], 19)}<span>${n[1]}</span><em class="nb" id="nb-${n[0]}" hidden></em></a>`).join("")}
      <div class="nav-sep"></div>
      <a href="#/team" data-p="team" title="Meet the Innovation Team">${ic("award", 19)}<span>Innovation Team</span></a>
      <a href="#/shop" title="Customer store" target="_blank">${ic("store", 19)}<span>Customer Store</span></a>
    </nav>
    <div class="side-foot"><button class="demo-btn" onclick="Demo.start()">${ic("play", 16)}<span>EXPLORE THE SMART PHARMACY</span></button><div class="proto">Exhibition prototype · demo data only</div></div>
  </aside>
  <div class="main-wrap">
    <header class="top">
      <button class="icon-btn" onclick="A.toggleSide()" aria-label="Toggle sidebar">${ic("menu", 20)}</button>
      <div class="sugwrap gsearch"><span class="si">${ic("search", 17)}</span><input id="gs" type="search" placeholder="Search medicine, brand, generic, code or scan barcode…" autocomplete="off"><button class="icon-btn sm" onclick="A.scanner()" title="Scan barcode">${ic("scan", 17)}</button><div class="sug" id="gs-sug"></div></div>
      <div class="top-r">
        <div class="today">${ic("calendar", 16)}<span id="today-d">${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div>
        <div class="dd"><button class="icon-btn qa" data-dd onclick="A.dd('qa-m',event)" title="Quick actions">${ic("plus", 19)}</button><div class="dd-m" id="qa-m">${quickActionsHTML()}</div></div>
        <div class="dd"><button class="icon-btn bell" data-dd onclick="A.dd('nt-m',event);A.renderBell()" title="Notifications">${ic("bell", 19)}<em id="bell-n" hidden>0</em></button><div class="dd-m wide" id="nt-m"></div></div>
        <div class="dd"><button class="user" data-dd onclick="A.dd('um-m',event)">${avatar(u, 34)}<div><b>${esc(u.short === "Administrator" ? "Administrator" : u.name)}</b><small>${r.label}</small></div>${ic("down2", 15)}</button>
          <div class="dd-m" id="um-m"><div class="dd-h">Demo accounts</div>${DB.staff
            .filter(
              (s) =>
                s.status === "active" &&
                ["admin", "pharmacist", "inventory", "cashier"].includes(
                  s.role,
                ),
            )
            .filter((s, i, a) => a.findIndex((x) => x.role === s.role) === i)
            .map(
              (s) =>
                `<button onclick="A.switchUser('${s.id}')">${avatar(s, 24)}<span>${ROLES[s.role].label}${s.id === u.id ? " ✓" : ""}</span></button>`,
            )
            .join(
              "",
            )}<div class="dd-sep"></div><button onclick="A.nav('team')">${ic("award", 16)}<span>Innovation Team</span></button><button onclick="window.open('#/shop')">${ic("store", 16)}<span>Customer store</span></button><button onclick="A.logout()">${ic("logout", 16)}<span>Log out</span></button></div></div>
      </div>
    </header>
    <main id="main"></main>
  </div>`;
  shellBuilt = true;
  if (localStorage.getItem("ps.side") === "1")
    $("#app").classList.add("collapsed");
  attachSuggest(
    $("#gs"),
    $("#gs-sug"),
    (m) => {
      $("#gs").value = "";
      A.openMed(m.id);
    },
    { showLoc: true },
  );
  const gs = $("#gs");
  gs.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !$("#gs-sug .on-row")) {
      const q = gs.value.trim();
      if (q) {
        A.discoverFor(q);
        gs.value = "";
      }
    }
  });
}
A.toggleSide = () => {
  const a = $("#app");
  if (innerWidth < 960) a.classList.toggle("menu-open");
  else {
    a.classList.toggle("collapsed");
    localStorage.setItem(
      "ps.side",
      a.classList.contains("collapsed") ? "1" : "0",
    );
  }
};
function quickActionsHTML() {
  const q = [
    ["Add Medicine", "plus", "A.addMed()", "meds.add"],
    ["Find Medicine", "search", "A.nav('discovery')", null],
    ["Register Sale", "receipt", "A.nav('sales')", "sell"],
    ["Add Stock", "truck", "A.receive()", "stock.add"],
    ["Register Customer", "users", "A.addCustomer()", "customers.add"],
    ["View Reports", "chart", "A.nav('analytics')", "analytics"],
  ];
  return (
    `<div class="dd-h">Quick actions</div>` +
    q
      .filter((x) => !x[3] || can(x[3]))
      .map(
        (x) =>
          `<button onclick="closeDropdowns();${x[2]}">${ic(x[1], 16)}<span>${x[0]}</span></button>`,
      )
      .join("")
  );
}
function updateBadges() {
  const set = (id, n) => {
    const e = $("#nb-" + id);
    if (e) {
      e.hidden = !n;
      e.textContent = n > 99 ? "99+" : n;
    }
  };
  const un = unreadNotifs();
  set("alerts", DB.meds.filter((m) => stockStatus(m) !== "ok").length);
  set("ordering", DB.orders.filter((o) => o.status === "Pending").length);
  set(
    "expiry",
    DB.meds.reduce(
      (a, m) =>
        a + m.batches.filter((b) => b.qty > 0 && batchDays(b) <= 7).length,
      0,
    ),
  );
  const b = $("#bell-n");
  if (b) {
    b.hidden = !un.length;
    b.textContent = un.length > 99 ? "99+" : un.length;
  }
}
A.renderBell = () => {
  const L = notifications().slice(0, 7),
    el = $("#nt-m");
  if (!el) return;
  const icn = {
    out: "x",
    critical: "alert",
    low: "alert",
    expired: "clock",
    expiring: "clock",
    new: "plus",
    change: "refresh",
    order: "cart",
  };
  el.innerHTML = `<div class="dd-h">Notifications <button class="link" onclick="A.markAllRead()">Mark all read</button></div>${L.map((n) => `<button class="nt ${n.type} ${DB.reads[n.key] ? "read" : ""}" onclick="closeDropdowns();A.readNotif('${esc(n.key)}');${n.med ? `A.openMed('${n.med}')` : "A.nav('ordering')"}"><i>${ic(icn[n.type] || "bell", 15)}</i><span><b>${esc(n.title)}</b>${esc(n.text)}</span></button>`).join("")}<button class="dd-all" onclick="closeDropdowns();A.nav('alerts')">Open notification center ${ic("right", 14)}</button>`;
};
A.readNotif = (k) => {
  DB.reads[k] = 1;
  save();
  updateBadges();
};
A.markAllRead = () => {
  notifications().forEach((n) => (DB.reads[n.key] = 1));
  save();
  updateBadges();
  A.renderBell();
};

function logoSVG(s = 32) {
  return `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#0d9488"/><rect x="16.5" y="8" width="7" height="24" rx="2.2" fill="#fff"/><rect x="8" y="16.5" width="24" height="7" rx="2.2" fill="#fff"/><circle cx="31" cy="9" r="3.6" fill="#7dd3fc"/></svg>`;
}
function avatar(u, s = 36) {
  const ini = (u.name || "?")
      .replace(/^Dr\.\s*/, "")
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase(),
    hue =
      { admin: 215, pharmacist: 172, inventory: 262, cashier: 28 }[u.role] ??
      200;
  return `<span class="av" style="width:${s}px;height:${s}px;font-size:${s * 0.38}px;background:linear-gradient(135deg,hsl(${hue} 70% 38%),hsl(${hue + 25} 70% 52%))">${ini}</span>`;
}

/* ---------- autocomplete (used by global search, POS, forms) ---------- */
function attachSuggest(input, box, onPick, o = {}) {
  let rows = [],
    cur = -1;
  const draw = () => {
    const q = input.value.trim();
    const res = q
      ? searchMeds(q, o.filters || {}).slice(0, o.limit || 8)
      : DB.meds
          .filter((m) => !o.filter || o.filter(m))
          .slice()
          .sort((a, b) => b.pop - a.pop)
          .slice(0, 6)
          .map((m) => ({ m }));
    rows = o.filter ? res.filter((r) => o.filter(r.m)) : res;
    cur = -1;
    const head = q ? "" : '<div class="sug-h">Popular medicines</div>';
    box.innerHTML = rows.length
      ? head +
        rows
          .map((r, i) => {
            const m = r.m,
              st = stockStatus(m),
              q2 = sellable(m);
            return `<div class="sug-r" data-i="${i}">${medImg(m, 38)}<div class="sr-t"><b>${hl(m.name, q)}</b><small>${esc(m.brand)} · ${esc(m.generic || "")} · ${esc(catName(m))}</small></div><div class="sr-r">${m.rx ? '<span class="badge rx">Rx</span>' : ""}<span class="badge ${STATUS[st].cls}">${q2 > 0 ? q2 + " in stock" : STATUS[st].label}</span>${o.showLoc ? `<small>${locShort(m.loc)}</small>` : `<small>${money(m.price)}</small>`}</div></div>`;
          })
          .join("")
      : `<div class="sug-empty">No medicine matches “${esc(q)}”.</div>`;
    box.classList.add("on");
  };
  const mark = () => {
    $$(".sug-r", box).forEach((r, i) => {
      r.classList.toggle("on-row", i === cur);
      if (i === cur) r.scrollIntoView({ block: "nearest" });
    });
  };
  input.addEventListener("input", draw);
  input.addEventListener("focus", draw);
  input.addEventListener("keydown", (e) => {
    if (!box.classList.contains("on")) return;
    if (e.key === "ArrowDown") {
      cur = Math.min(cur + 1, rows.length - 1);
      mark();
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      cur = Math.max(cur - 1, 0);
      mark();
      e.preventDefault();
    } else if (e.key === "Enter") {
      const r =
        rows[
          cur >= 0
            ? cur
            : /^\d{13}$/.test(input.value.trim()) || rows.length === 1
              ? 0
              : -1
        ];
      if (r) {
        e.preventDefault();
        box.classList.remove("on");
        onPick(r.m);
      }
    }
  });
  box.addEventListener("mousedown", (e) => {
    const r = e.target.closest(".sug-r");
    if (r) {
      e.preventDefault();
      box.classList.remove("on");
      onPick(rows[+r.dataset.i].m);
    }
  });
}
function hl(t, q) {
  if (!q) return esc(t);
  const tk = q
    .toLowerCase()
    .split(/\s+/)
    .filter((x) => x.length > 1);
  let s = esc(t);
  tk.forEach((k) => {
    s = s.replace(
      new RegExp("(" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"),
      "<mark>$1</mark>",
    );
  });
  return s;
}

/* ---------- drawer: full medicine details ---------- */
function closeDrawer() {
  const d = $("#drawer");
  if (d) {
    d.classList.remove("in");
    setTimeout(() => d.remove(), 250);
  }
}
A.closeDrawer = closeDrawer;
function miniLoc(l, size = "md") {
  let s = `<div class="miniloc ${size}">`;
  for (let r = 1; r <= 4; r++) {
    s += `<div class="ml-rack ${r === l.rack ? "hit" : ""}"><span>R${r}</span>`;
    for (let sh = 5; sh >= 1; sh--) {
      s += `<div class="ml-shelf ${r === l.rack && sh === l.shelf ? "hit" : ""}">`;
      for (let c = 1; c <= 6; c++)
        s += `<i class="${r === l.rack && sh === l.shelf && c === l.col ? "pin" : ""}"></i>`;
      s += "</div>";
    }
    s += "</div>";
  }
  return s + "</div>";
}
function locCrumbs(l) {
  return `<div class="crumbs">${[
    ["Section", l.sec],
    ["Rack", pad(l.rack)],
    ["Shelf", pad(l.shelf)],
    ["Column", pad(l.col)],
    ["Bin", pad(l.bin)],
  ]
    .map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`)
    .join("<i>›</i>")}</div>`;
}
A.openMed = (id) => {
  const m = medById(id);
  if (!m) return;
  closeDrawer();
  const st = stockStatus(m),
    q = sellable(m),
    qr = quarantined(m),
    ne = nearestExpiry(m),
    ned = ne ? batchDays(ne) : null;
  const d = document.createElement("div");
  d.id = "drawer";
  d.className = "drawer-bg";
  const info = (k, v) =>
    v ? `<div class="info-row"><h5>${k}</h5><p>${esc(v)}</p></div>` : "";
  const device = m.cat === "SP";
  d.innerHTML = `<div class="drawer" role="dialog"><div class="drawer-h"><div class="dh-img">${medImg(m, 92)}</div><div class="dh-t"><div class="dh-badges"><span class="badge ${STATUS[st].cls}">${STATUS[st].label}</span>${m.rx ? `<span class="badge rx">${m.ctl ? "Controlled · Rx only" : "Prescription only"}</span>` : '<span class="badge green-o">OTC</span>'}<span class="badge blue-o">${esc(catName(m))}</span></div><h2>${esc(m.name)}</h2><p>${esc(m.brand)} · <i>${esc(m.generic || "")}</i></p><small class="muted">${m.id} · ${m.code} · ${esc(m.form)} · ${esc(m.strength || "—")}</small></div><button class="icon-btn" onclick="closeDrawer()">${ic("x", 20)}</button></div>
  <div class="drawer-b">
    <div class="kpis4"><div><small>Unit price</small><b>${money(m.price)}</b><em>per ${esc(m.unit || "unit")}</em></div><div><small>Available</small><b style="color:${STATUS[st].color}">${q}</b><em>min ${m.min} · max ${m.max}</em></div><div><small>Nearest expiry</small><b class="${ne ? EXP[expBucket(ned)].cls + "-t" : ""}">${ne ? fdate(parseD(ne.exp)) : "—"}</b><em>${ne ? (ned < 0 ? -ned + " d ago" : ned + " days left") : "no stock"}</em></div><div><small>Stock value</small><b>${money(q * m.purchase)}</b><em>at cost</em></div></div>
    ${qr ? `<div class="callout red">${ic("shield", 18)}<div><b>${qr} unit(s) QUARANTINED</b> — expired stock is blocked from sale and must be written off.</div></div>` : ""}
    <div class="sec-t">${ic("pin", 16)} Exact storage location</div>
    <div class="loc-card">${locCrumbs(m.loc)}<div class="loc-flex">${miniLoc(m.loc)}<div class="loc-side"><p><b>${esc(SECTIONS[m.loc.sec])}</b> wall unit. ${m.rx ? "Prescription stock — keep behind the counter." : "Customer-accessible shelf."}${m.form === "Vaccine" ? " <b>Cold chain:</b> keep refrigerated 2–8 °C." : ""}</p><button class="btn primary" onclick="closeDrawer();A.showOnShelf('${m.id}')">${ic("box", 16)} Show on 3D shelf</button></div></div></div>
    <div class="act-row">${can("sell") && q > 0 ? `<button class="btn primary" onclick="closeDrawer();A.sellMed('${m.id}')">${ic("receipt", 16)} Sell</button>` : ""}${can("stock.add") ? `<button class="btn ghost" onclick="A.receive('${m.id}')">${ic("truck", 16)} Add stock</button>` : ""}${can("stock.adjust") ? `<button class="btn ghost" onclick="A.adjust('${m.id}')">${ic("sliders", 16)} Adjust</button>` : ""}${can("meds.edit") ? `<button class="btn ghost" onclick="A.editMed('${m.id}')">${ic("edit", 16)} Edit</button>` : ""}<button class="btn ghost" onclick="A.cmpAdd('${m.id}')">${ic("compare", 16)} Compare</button>${can("meds.delete") ? `<button class="btn ghost danger-t" onclick="A.delMed('${m.id}')">${ic("trash", 16)} Delete</button>` : ""}</div>
    <div class="sec-t">${ic("package", 16)} Batches &amp; expiry</div>
    <table class="tbl mini"><thead><tr><th>Batch</th><th>Qty</th><th>Expiry</th><th>Status</th></tr></thead><tbody>${
      m.batches.length
        ? m.batches
            .slice()
            .sort((a, b) => (a.exp < b.exp ? -1 : 1))
            .map((b) => {
              const dd = batchDays(b),
                k = EXP[expBucket(dd)];
              return `<tr><td>${esc(b.no)}</td><td>${b.qty}</td><td>${fdate(parseD(b.exp))}</td><td><span class="badge ${k.cls}">${dd < 0 ? "Quarantined" : dd + " d · " + k.label}</span></td></tr>`;
            })
            .join("")
        : '<tr><td colspan="4" class="muted center">No batches in stock</td></tr>'
    }</tbody></table>
    <div class="sec-t">${ic("file", 16)} Product details</div>
    <div class="dgrid">${[
      ["Manufacturer", m.mfr],
      ["Supplier", m.supplier],
      ["Dosage form", m.form],
      ["Strength", m.strength || "—"],
      ["Category", catName(m)],
      ["Purchase price", money(m.purchase)],
      ["Selling price", money(m.price)],
      ["Margin", (((m.price - m.purchase) / m.price) * 100).toFixed(0) + "%"],
      ["Date added", fdate(m.added)],
      ["Pack unit", m.unit || "unit"],
    ]
      .map(([k, v]) => `<div><small>${k}</small><b>${esc(v)}</b></div>`)
      .join("")}</div>
    <div class="barcode-box">${barcodeSVG(m.barcode, 40)}<small class="muted">Barcode (EAN-13, internal demo code)</small></div>
    <div class="sec-t">${ic("flask", 16)} Medicine information <span class="muted">(reference for pharmacy staff)</span></div>
    <div class="info-grid">${info(device ? "Product type" : "Drug class / use", m.use)}${info("Indications", m.ind)}${info("Mechanism of action", m.moa && m.moa !== "—" ? m.moa : "")}${info("Common side effects", m.se && m.se !== "—" ? m.se : "")}${info("Contraindications &amp; cautions", m.ci && m.ci !== "—" ? m.ci : "")}</div>
    <p class="disclaimer">${ic("info", 14)} Information is a general reference taken from a medicine list and is not medical advice. Pharma Smart gives no diagnosis or treatment recommendation — dispensing decisions belong to the licensed pharmacist.</p>
  </div></div>`;
  d.addEventListener("mousedown", (e) => {
    if (e.target === d) closeDrawer();
  });
  $("#overlay-root").appendChild(d);
  requestAnimationFrame(() => d.classList.add("in"));
};
A.discoverFor = (q) => {
  S.discQ = q;
  if (CURPAGE === "discovery") refresh(false);
  else A.nav("discovery");
};
A.sellMed = (id) => {
  CART.items = CART.items.filter((i) => i.id !== id).concat([{ id, qty: 1 }]);
  A.nav("sales");
};
A.showOnShelf = (id) => {
  SHELF.focusId = id;
  A.nav("shelf");
};

/* ---------- barcode scanner modal ---------- */
A.scanner = (cb) => {
  window.__scanCb = cb || ((m) => A.openMed(m.id));
  modal({
    title: `${ic("scan", 20)} Barcode scanner`,
    size: "md",
    cls: "no-focus",
    body: `<div class="scan-box"><video id="scan-v" autoplay playsinline muted></video><div class="scan-line"></div><div class="scan-msg" id="scan-msg">Starting camera…</div></div><div class="field"><label>Or type / scan a barcode or medicine code</label><div class="row-g"><input id="scan-in" class="input" placeholder="e.g. 2000000000014 or PS-0001" autocomplete="off"><button class="btn primary" onclick="A.scanLookup()">Find</button></div></div><div class="row-g wrap"><button class="btn ghost" onclick="A.scanSim()">${ic("sparkle", 15)} Simulate a scan</button><span class="muted">Hardware scanners type the code and press Enter, so they work in any search box.</span></div>`,
    foot: '<button class="btn ghost" onclick="closeModal()">Close</button>',
  });
  $("#scan-in").addEventListener("keydown", (e) => {
    if (e.key === "Enter") A.scanLookup();
  });
  const msg = (t) => {
    const e = $("#scan-msg");
    if (e) e.textContent = t;
  };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
    return msg(
      "Camera not available in this browser — use the manual field below.",
    );
  navigator.mediaDevices
    .getUserMedia({ video: { facingMode: "environment" } })
    .then((stream) => {
      const v = $("#scan-v");
      if (!v) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      v.srcObject = stream;
      window.__scanStream = stream;
      if (!("BarcodeDetector" in window))
        return msg(
          "Camera ready, but live decoding is not supported by this browser. Type the code below or use “Simulate a scan”.",
        );
      const det = new BarcodeDetector({
        formats: ["ean_13", "ean_8", "code_128", "upc_a"],
      });
      msg("Point the camera at a barcode…");
      const tick = async () => {
        if (!$("#scan-v")) return;
        try {
          const r = await det.detect(v);
          if (r.length) {
            $("#scan-in").value = r[0].rawValue;
            return A.scanLookup();
          }
        } catch (e) {}
        setTimeout(tick, 350);
      };
      tick();
    })
    .catch(() =>
      msg(
        "Camera permission denied or unavailable — use the manual field below.",
      ),
    );
  const obs = new MutationObserver(() => {
    if (!$("#modal")) {
      if (window.__scanStream)
        window.__scanStream.getTracks().forEach((t) => t.stop());
      obs.disconnect();
    }
  });
  obs.observe($("#overlay-root"), { childList: true });
};
A.scanLookup = () => {
  const q = ($("#scan-in").value || "").trim();
  if (!q) return;
  const m = DB.meds.find(
    (x) => x.barcode === q || x.code.toLowerCase() === q.toLowerCase(),
  );
  if (!m) {
    const msg = $("#scan-msg");
    msg.textContent = "No medicine found for “" + q + "”.";
    return toast("Unknown barcode: " + esc(q), "warn");
  }
  closeModal();
  toast(`Scanned: <b>${esc(m.name)}</b>`, "ok");
  window.__scanCb(m);
};
A.scanSim = () => {
  const m = DB.meds[Math.floor(Math.random() * DB.meds.length)];
  $("#scan-in").value = m.barcode;
  A.scanLookup();
};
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
/* =====================================================================
   3D PHARMACY SHELF  ·  real CSS-3D scene (no libraries, works offline)
   Section → Rack → Shelf → Column → Bin  ·  drag = rotate · wheel = zoom · shift/right-drag = pan
   ===================================================================== */
const SH_ = {
  PITCH: 38,
  BW: 32,
  BD: 24,
  SHH: 64,
  PL: 5,
  POST: 8,
  HEAD: 98,
  DEP: 62,
};
SH_.RW = 6 * SH_.PITCH + 14;
SH_.UW = 4 * SH_.RW + 5 * SH_.POST;
SH_.UH = SH_.HEAD + 5 * SH_.SHH + SH_.PL + 14;
const SHELF = {
  sec: "A",
  view: "3d",
  cam: { rx: 7, ry: -14, z: 0.78, px: 0, py: 10 },
  sel: null,
  focusId: null,
  mode: "cat",
  auto: false,
  drag: null,
};
const FORM_H = (f) =>
  /Syrup|Suspension|Solution|Lotion|IV fluid|Gas|Oil|Drops|drops/.test(f)
    ? 54
    : /Injection|Vaccine|Inhaler/.test(f)
      ? 40
      : /Cream|Ointment|Gel/.test(f)
        ? 36
        : /Device|Box|Pack|Roll|Strip|Test|Tea|Implant/.test(f)
          ? 46
          : 42;

function cube(x, y, z, w, h, d, cls, attrs = "", inner = "", vars = "") {
  return `<div class="cu ${cls}" style="width:${w}px;height:${h}px;transform:translate3d(${x}px,${y}px,${z}px);${vars}" ${attrs}><i class="f" style="width:${w}px;height:${h}px">${inner}</i><i class="r" style="width:${d}px;height:${h}px;left:${w - d / 2}px;transform:translateZ(${-d / 2}px) rotateY(90deg)"></i><i class="l" style="width:${d}px;height:${h}px;left:${-d / 2}px;transform:translateZ(${-d / 2}px) rotateY(-90deg)"></i><i class="t" style="width:${w}px;height:${d}px;top:${-d / 2}px;transform:translateZ(${-d / 2}px) rotateX(90deg)"></i><i class="bt" style="width:${w}px;height:${d}px;top:${h - d / 2}px;transform:translateZ(${-d / 2}px) rotateX(-90deg)"></i></div>`;
}
const rackX = (r) => (r - 1) * (SH_.RW + SH_.POST) + SH_.POST;
const levelY = (s) => SH_.HEAD + (6 - s) * SH_.SHH;
function boxPos(m) {
  const l = m.loc,
    h = FORM_H(m.form);
  return {
    x: rackX(l.rack) + 7 + (l.col - 1) * SH_.PITCH + (SH_.PITCH - SH_.BW) / 2,
    y: levelY(l.shelf) - h,
    z: l.bin === 1 ? -3 : -3 - SH_.BD - 3,
    h,
  };
}

function sceneHTML(sec) {
  const S_ = SH_,
    meds = DB.meds.filter((m) => m.loc.sec === sec),
    sel = SHELF.sel ? medById(SHELF.sel) : null,
    hl = sel && sel.loc.sec === sec ? sel.loc : null;
  const cats = uniq(meds.map((m) => m.cat));
  let h = "";
  /* back panel (teal like the real pharmacy wall) + side walls */
  h += `<div class="pl back" style="width:${S_.UW}px;height:${S_.UH}px;transform:translate3d(0,0,${-S_.DEP}px)"><div class="bp-title"><b>${esc(SECTIONS[sec].toUpperCase())}</b><span>SECTION ${sec}</span></div><div class="bp-cats">${cats.map((c) => `<i style="background:${catColor(c)}"></i><em>${esc(CATS[c].name)}</em>`).join("")}</div></div>`;
  h += `<div class="pl wall" style="width:${S_.DEP}px;height:${S_.UH}px;left:${-S_.DEP / 2}px;transform:translateZ(${-S_.DEP / 2}px) rotateY(90deg)"></div><div class="pl wall" style="width:${S_.DEP}px;height:${S_.UH}px;left:${S_.UW - S_.DEP / 2}px;transform:translateZ(${-S_.DEP / 2}px) rotateY(-90deg)"></div>`;
  h += `<div class="pl floor" style="width:${S_.UW + 160}px;height:${S_.DEP + 120}px;left:-80px;top:${S_.UH}px;transform:translateZ(${-S_.DEP - 8}px) rotateX(90deg);transform-origin:50% 0"></div>`;
  /* posts, rack labels, planks */
  for (let k = 0; k <= 4; k++)
    h += cube(
      k * (S_.RW + S_.POST),
      S_.HEAD - 6,
      0,
      S_.POST,
      5 * S_.SHH + S_.PL + 6,
      S_.DEP,
      "post" + (hl && (k === hl.rack || k === hl.rack - 1) ? " hl" : ""),
    );
  for (let r = 1; r <= 4; r++) {
    const rh = hl && hl.rack === r;
    h += `<div class="pl rlabel ${rh ? "hl" : ""}" style="width:${S_.RW}px;left:${rackX(r)}px;top:${S_.HEAD - 42}px;transform:translateZ(1px)"><b>RACK ${pad(r)}</b></div>`;
    for (let s = 1; s <= 5; s++) {
      const sh = hl && hl.rack === r && hl.shelf === s;
      h += cube(
        rackX(r),
        levelY(s),
        0,
        S_.RW,
        S_.PL,
        S_.DEP,
        "plank" + (sh ? " hl" : "") + (rh && !sh ? " rk" : ""),
      );
      h += `<div class="pl slabel ${sh ? "hl" : ""}" style="left:${rackX(r) + 2}px;top:${levelY(s) + S_.PL}px;transform:translateZ(2px)">S${s}</div>`;
    }
  }
  meds.forEach((m) => {
    const p = boxPos(m),
      st = stockStatus(m),
      l = m.loc,
      c = catColor(m.cat),
      isSel = hl && sel.id === m.id,
      inRack = hl && l.rack === hl.rack,
      inShelf = inRack && l.shelf === hl.shelf;
    const cls = [
      "med",
      st === "out" ? "oos" : "",
      isSel ? "sel" : "",
      hl && !isSel ? (inShelf ? "sh" : inRack ? "ir" : "dim") : "",
      "st-" + st,
    ].join(" ");
    h += cube(
      p.x,
      p.y,
      p.z,
      S_.BW,
      p.h,
      S_.BD,
      cls,
      `data-id="${m.id}" data-tip="${esc(`<b>${m.name}</b><br>${m.brand}<br>${sellable(m)} in stock · ${money(m.price)}<br><span style='opacity:.8'>${locShort(m.loc)}</span>`)}"`,
      `<span>${esc(initials(m.name))}</span><u></u>`,
      `--c:${c};--cd:${shade(c, -0.32)};--cl:${shade(c, 0.35)};--sc:${STATUS[st].color};--scd:${shade(STATUS[st].color, -0.3)}`,
    );
  });
  if (hl) {
    const p = boxPos(sel);
    h += `<div class="pin3d" id="pin3d" style="transform:translate3d(${p.x + S_.BW / 2}px,${p.y - 8}px,60px)" data-x="${p.x + S_.BW / 2}" data-y="${p.y - 8}" data-z="60"><div class="pin-b"><span>${esc(sel.name)}</span><i></i></div></div>`;
  }
  return h;
}
function applyCam(smooth) {
  const w = $("#world");
  if (!w) return;
  const c = SHELF.cam;
  c.rx = clamp(c.rx, -12, 58);
  c.ry = clamp(c.ry, -80, 80);
  c.z = clamp(c.z, 0.3, 3.2);
  w.style.transition = smooth
    ? "transform .85s cubic-bezier(.22,.8,.2,1)"
    : "none";
  w.style.transform = `translate3d(${c.px}px,${c.py}px,0) scale(${c.z}) rotateX(${c.rx}deg) rotateY(${c.ry}deg)`;
  const pin = $("#pin3d");
  if (pin)
    pin.style.transform = `translate3d(${pin.dataset.x}px,${pin.dataset.y}px,${pin.dataset.z}px) rotateY(${-c.ry}deg) rotateX(${-c.rx}deg)`;
  const z = $("#zlabel");
  if (z) z.textContent = Math.round(c.z * 100) + "%";
}
function focusCam(m, smooth = true) {
  const p = boxPos(m),
    z = 1.25;
  SHELF.cam.z = z;
  SHELF.cam.px = -(p.x + SH_.BW / 2 - SH_.UW / 2) * z;
  SHELF.cam.py = -(p.y + p.h / 2 - SH_.UH / 2) * z + 10;
  SHELF.cam.rx = 5;
  SHELF.cam.ry = -12;
  applyCam(smooth);
}
function resetCam(smooth = true) {
  SHELF.cam = {
    rx: 7,
    ry: -14,
    z: Math.min(0.78, (($("#stage").clientWidth - 30) / SH_.UW) * 1.02),
    px: 0,
    py: 10,
  };
  applyCam(smooth);
}
function buildScene() {
  const w = $("#world");
  if (!w) return;
  w.innerHTML = sceneHTML(SHELF.sec);
  w.style.width = SH_.UW + "px";
  w.style.height = SH_.UH + "px";
  w.style.marginLeft = -SH_.UW / 2 + "px";
  w.style.marginTop = -SH_.UH / 2 + "px";
  $("#stage").classList.toggle("ms", SHELF.mode === "status");
  applyCam(false);
}
function selectShelfMed(id, focus = true) {
  const m = medById(id);
  if (!m) return;
  SHELF.sel = id;
  if (m.loc.sec !== SHELF.sec) {
    SHELF.sec = m.loc.sec;
    renderTabs();
  }
  buildScene();
  shelfInfo();
  if (focus) {
    applyCam(false);
    void $("#world").offsetWidth;
    focusCam(m, true);
  }
}
A.shelfPick = (m) => selectShelfMed(m.id);
A.shelfSec = (s) => {
  SHELF.sec = s;
  SHELF.sel = null;
  renderTabs();
  buildScene();
  resetCam(true);
  shelfInfo();
};
A.shelfClear = () => {
  SHELF.sel = null;
  buildScene();
  shelfInfo();
  resetCam(true);
  const i = $("#sh-q");
  if (i) i.value = "";
};
A.cam = (k) => {
  const c = SHELF.cam;
  ({
    in: () => (c.z *= 1.2),
    out: () => (c.z /= 1.2),
    left: () => (c.ry -= 20),
    right: () => (c.ry += 20),
    up: () => (c.rx += 10),
    down: () => (c.rx -= 10),
    front: () => {
      c.rx = 0;
      c.ry = 0;
    },
    top: () => {
      c.rx = 52;
      c.ry = -8;
    },
    iso: () => {
      c.rx = 24;
      c.ry = -42;
    },
  })[k]();
  applyCam(true);
};
A.camReset = () => resetCam(true);
A.shelfMode = (m) => {
  SHELF.mode = m;
  $$(".mode-t button").forEach((b) =>
    b.classList.toggle("on", b.dataset.m === m),
  );
  $("#stage").classList.toggle("ms", m === "status");
};
A.shelfAuto = () => {
  SHELF.auto = !SHELF.auto;
  $("#auto-b").classList.toggle("on", SHELF.auto);
};
A.shelfView = (v) => {
  SHELF.view = v;
  refresh(false);
};

function renderTabs() {
  const el = $("#sec-tabs");
  if (!el) return;
  el.innerHTML = Object.keys(SECTIONS)
    .map((s) => {
      const n = DB.meds.filter((m) => m.loc.sec === s).length,
        low = DB.meds.filter(
          (m) => m.loc.sec === s && stockStatus(m) !== "ok",
        ).length;
      return `<button class="${s === SHELF.sec ? "on" : ""}" onclick="A.shelfSec('${s}')" title="${esc(SECTIONS[s])} · ${n} medicines"><b>${s}</b><small>${esc(SECTIONS[s].split(/[ ,&]+/)[0])}</small>${low ? `<i>${low}</i>` : ""}</button>`;
    })
    .join("");
}
function shelfInfo() {
  const el = $("#shelf-info");
  if (!el) return;
  const m = SHELF.sel ? medById(SHELF.sel) : null;
  if (m) {
    const st = stockStatus(m),
      q = sellable(m),
      ne = nearestExpiry(m),
      mx = Math.max(m.max, q);
    el.innerHTML = `<div class="si-top">${medImg(m, 84)}<div><span class="badge ${STATUS[st].cls}">${STATUS[st].label}</span> ${m.rx ? '<span class="badge rx">Rx</span>' : ""}<h3>${esc(m.name)}</h3><p>${esc(m.brand)} · ${esc(m.generic || "")}</p></div></div>
    <div class="locbig"><small>EXACT LOCATION</small>${locCrumbs(m.loc)}</div>
    ${miniLoc(m.loc, "lg")}
    <div class="si-stats"><div><small>Price</small><b>${money(m.price)}</b></div><div><small>In stock</small><b style="color:${STATUS[st].color}">${q}</b></div><div><small>Expiry</small><b>${ne ? fdate(parseD(ne.exp), { day: "2-digit", month: "short", year: "2-digit" }) : "—"}</b></div></div>
    <div class="meter"><div style="width:${(q / mx) * 100}%;background:${STATUS[st].color}"></div><i style="left:${(m.min / mx) * 100}%" title="Minimum stock"></i></div><small class="muted">Stock vs minimum level (${m.min})</small>
    <div class="act-row"><button class="btn primary" onclick="A.openMed('${m.id}')">${ic("eye", 15)} Full details</button>${can("sell") && q > 0 ? `<button class="btn ghost" onclick="A.sellMed('${m.id}')">${ic("receipt", 15)} Sell</button>` : ""}<button class="btn ghost" onclick="A.shelfClear()">Clear</button></div>`;
  } else {
    const meds = DB.meds.filter((m) => m.loc.sec === SHELF.sec),
      cats = uniq(meds.map((m) => m.cat)),
      bad = meds.filter((m) => stockStatus(m) !== "ok").length,
      out = meds.filter((m) => stockStatus(m) === "out").length;
    el.innerHTML = `<div class="si-sec"><span class="secbig">${SHELF.sec}</span><div><h3>${esc(SECTIONS[SHELF.sec])}</h3><p>${meds.length} medicines · ${bad} need attention · ${out} out of stock</p></div></div>
    <div class="sec-t">Categories on this wall</div><div class="catlist">${cats.map((c) => `<div><i style="background:${catColor(c)}"></i>${esc(CATS[c].name)}<b>${meds.filter((m) => m.cat === c).length}</b></div>`).join("")}</div>
    <div class="sec-t">Rack directory</div><div class="rackdir">${[1, 2, 3, 4]
      .map((r) => {
        const rm = meds.filter((m) => m.loc.rack === r);
        return `<div><b>Rack ${pad(r)}</b><span>${rm.length} items</span><small>${
          uniq(rm.map((m) => CATS[m.cat].name))
            .slice(0, 2)
            .join(", ") || "empty"
        }</small></div>`;
      })
      .join("")}</div>
    <div class="hint-b">${ic("target", 16)}<div>Search a medicine above, or <b>click any box</b> on the shelf. The exact rack, shelf level and bin light up.</div></div>`;
  }
}
function floorMap() {
  const sel = SHELF.sel ? medById(SHELF.sel) : null,
    hs = sel ? sel.loc.sec : null;
  const units = {
    A: [150, 66, 150, 34, "h"],
    B: [310, 66, 150, 34, "h"],
    C: [470, 66, 150, 34, "h"],
    D: [630, 66, 150, 34, "h"],
    H: [96, 120, 34, 130, "v"],
    G: [96, 262, 34, 130, "v"],
    E: [830, 120, 34, 130, "v"],
    F: [830, 262, 34, 130, "v"],
  };
  const doors = {
    A: [225, 112],
    B: [385, 112],
    C: [545, 112],
    D: [705, 112],
    H: [150, 185],
    G: [150, 327],
    E: [810, 185],
    F: [810, 327],
  };
  let s = `<svg viewBox="0 0 960 520" class="fmap"><defs><pattern id="tile" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#e8eef6" stroke-width="1"/></pattern></defs><rect x="70" y="40" width="820" height="440" rx="10" fill="#fff" stroke="#0b1f3a" stroke-width="4"/><rect x="74" y="44" width="812" height="432" fill="url(#tile)"/>`;
  s += `<rect x="425" y="474" width="110" height="12" fill="#fff"/><text x="480" y="506" text-anchor="middle" class="fm-l">ENTRANCE</text><path d="M480 500v-30" stroke="#0d9488" stroke-width="3" marker-end="url(#ar)"/>`;
  s += `<rect x="360" y="270" width="250" height="44" rx="8" fill="#0b1f3a"/><text x="485" y="297" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">DISPENSING COUNTER</text><rect x="620" y="270" width="64" height="44" rx="8" fill="#0d9488"/><text x="652" y="297" text-anchor="middle" fill="#fff" font-weight="700" font-size="11">CASH</text>`;
  s += `<rect x="200" y="190" width="120" height="26" rx="5" fill="#e2e8f0"/><text x="260" y="207" text-anchor="middle" class="fm-s">OTC display A</text><rect x="650" y="190" width="120" height="26" rx="5" fill="#e2e8f0"/><text x="710" y="207" text-anchor="middle" class="fm-s">Wellness display</text>`;
  s += `<rect x="110" y="420" width="130" height="40" rx="8" fill="#eef2f7"/><text x="175" y="445" text-anchor="middle" class="fm-s">Waiting area</text><rect x="700" y="410" width="160" height="50" rx="8" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="5 4"/><text x="780" y="440" text-anchor="middle" class="fm-s">Back store room</text><rect x="400" y="400" width="90" height="40" rx="8" fill="#e0f2fe"/><text x="445" y="424" text-anchor="middle" class="fm-s">Consultation</text>`;
  if (hs) {
    const d = doors[hs];
    s += `<path d="M480 468 V340 H${d[0]} V${d[1]}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="10 8" class="route"/><circle cx="${d[0]}" cy="${d[1]}" r="9" fill="#f59e0b" class="pulse-c"/>`;
  }
  Object.entries(units).forEach(([k, [x, y, w, h]]) => {
    const on = k === hs,
      cur = k === SHELF.sec,
      n = DB.meds.filter((m) => m.loc.sec === k).length;
    s += `<g class="fm-u ${on ? "hit" : ""}" onclick="A.mapOpen('${k}')" data-tip="<b>Section ${k}</b><br>${esc(SECTIONS[k])}<br>${n} medicines"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${on ? "#f59e0b" : cur ? "#0d9488" : "#14b8a6"}" opacity="${on ? 1 : 0.88}"/><text x="${x + w / 2}" y="${y + h / 2 + (w > h ? 5 : -4)}" text-anchor="middle" class="fm-k">${k}</text>${w > h ? `<text x="${x + w / 2}" y="${y + h + 14}" text-anchor="middle" class="fm-s">${esc(SECTIONS[k])}</text>` : `<text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" class="fm-s" fill="#fff">${n}</text>`}</g>`;
  });
  s += `<circle cx="150" cy="327" r="0"/><text x="113" y="404" class="fm-s" fill="#0369a1">❄ cold chain</text>`;
  if (sel)
    s += `<text x="480" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">▶ ${esc(sel.name)} — ${esc(locStr(sel.loc))}</text>`;
  return (
    s +
    '<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#0d9488"/></marker></defs></svg>'
  );
}
A.mapOpen = (s) => {
  SHELF.sec = s;
  SHELF.view = "3d";
  if (!(SHELF.sel && medById(SHELF.sel).loc.sec === s)) SHELF.sel = null;
  refresh(false);
};

function bindStage() {
  if (!$("#stage")) return;
  const st = $("#stage");
  let moved = 0;
  st.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".stage-ov button,.camtools")) return;
    SHELF.drag = {
      x: e.clientX,
      y: e.clientY,
      pan: e.shiftKey || e.button === 2,
    };
    moved = 0;
    st.setPointerCapture(e.pointerId);
    st.classList.add("grab");
  });
  st.addEventListener("pointermove", (e) => {
    const d = SHELF.drag;
    if (!d) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    moved += Math.abs(dx) + Math.abs(dy);
    d.x = e.clientX;
    d.y = e.clientY;
    const c = SHELF.cam;
    if (d.pan) {
      c.px += dx;
      c.py += dy;
    } else {
      c.ry += dx * 0.35;
      c.rx -= dy * 0.3;
    }
    applyCam(false);
  });
  const up = (e) => {
    if (SHELF.drag && moved < 5) {
      const t = document.elementFromPoint(e.clientX, e.clientY),
        b = t && t.closest && t.closest(".med");
      if (b) selectShelfMed(b.dataset.id, true);
    }
    SHELF.drag = null;
    st.classList.remove("grab");
  };
  st.addEventListener("pointerup", up);
  st.addEventListener("pointercancel", () => {
    SHELF.drag = null;
    st.classList.remove("grab");
  });
  st.addEventListener("contextmenu", (e) => e.preventDefault());
  st.addEventListener(
    "wheel",
    (e) => {
      if (st.classList.contains("pub") && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      SHELF.cam.z *= e.deltaY < 0 ? 1.1 : 1 / 1.1;
      applyCam(false);
    },
    { passive: false },
  );
  clearInterval(SHELF.timer);
  SHELF.timer = setInterval(() => {
    if (!SHELF.auto || !$("#stage") || SHELF.drag) return;
    SHELF.cam.ry += 0.5;
    if (Math.abs(SHELF.cam.ry) > 60)
      SHELF.cam.ry = -60 * Math.sign(SHELF.cam.ry);
    applyCam(false);
  }, 30);
}

PAGES.shelf = {
  title: "3D Pharmacy Shelf",
  icon: "box",
  render() {
    if (SHELF.focusId) {
      SHELF.sel = SHELF.focusId;
      const m = medById(SHELF.focusId);
      if (m) SHELF.sec = m.loc.sec;
      SHELF.view = "3d";
    }
    const tabs = `<div class="seg"><button class="${SHELF.view === "3d" ? "on" : ""}" onclick="A.shelfView('3d')">${ic("box", 15)} 3D Shelf</button><button class="${SHELF.view === "map" ? "on" : ""}" onclick="A.shelfView('map')">${ic("map", 15)} Floor map</button></div>`;
    const head = `<div class="page-h"><div><h1>3D Pharmacy Shelf</h1><p>A digital twin of the pharmacy wall — search any medicine and watch the exact rack, shelf level and bin light up.</p></div>${tabs}</div>`;
    if (SHELF.view === "map") {
      const rows = Object.keys(SECTIONS)
        .map((k) => {
          const ms = DB.meds.filter((m) => m.loc.sec === k),
            ok = ms.filter((m) => stockStatus(m) === "ok").length;
          return `<tr><td><span class="secpill">${k}</span></td><td><b>${esc(SECTIONS[k])}</b></td><td class="muted">${uniq(ms.map((m) => CATS[m.cat].name)).join(" · ")}</td><td>${ms.length}</td><td><div class="mini-bar"><div style="width:${(ok / ms.length) * 100}%"></div></div> ${Math.round((ok / ms.length) * 100)}%</td><td><button class="btn sm ghost" onclick="A.mapOpen('${k}')">Open in 3D</button></td></tr>`;
        })
        .join("");
      return (
        head +
        `<div class="card pad"><div class="card-h"><h3>${ic("map", 18)} Pharmacy floor plan</h3><span class="muted">Click a wall unit to open it in 3D. ${SHELF.sel ? "The dashed route leads from the entrance to the selected medicine." : "Search a medicine on the 3D tab to see its walking route."}</span></div>${floorMap()}</div><div class="card pad"><div class="card-h"><h3>Shelf directory — for new employees</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Section</th><th>What is stored</th><th>Medicines</th><th>Healthy stock</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`
      );
    }
    return (
      head +
      `<div class="shelf-layout"><div class="card shelf-main"><div class="stage-bar"><div class="sugwrap shsearch"><span class="si">${ic("search", 16)}</span><input id="sh-q" class="input" placeholder="Find a medicine on the shelf…" autocomplete="off"><div class="sug" id="sh-sug"></div></div><div class="mode-t" title="Colour boxes by"><button data-m="cat" class="${SHELF.mode === "cat" ? "on" : ""}" onclick="A.shelfMode('cat')">Category</button><button data-m="status" class="${SHELF.mode === "status" ? "on" : ""}" onclick="A.shelfMode('status')">Stock status</button></div></div><div class="sec-tabs" id="sec-tabs"></div>
      <div class="stage" id="stage"><div class="world" id="world"></div>
        <div class="stage-ov tl"><span class="chip">${ic("move", 13)} drag = rotate · scroll = zoom · shift+drag = pan</span></div>
        <div class="stage-ov tr"><div class="camtools"><button onclick="A.cam('in')" title="Zoom in">${ic("zin", 17)}</button><button onclick="A.cam('out')" title="Zoom out">${ic("zout", 17)}</button><span id="zlabel">78%</span><button onclick="A.cam('left')" title="Rotate left">${ic("left", 17)}</button><button onclick="A.cam('right')" title="Rotate right">${ic("right", 17)}</button><button onclick="A.cam('up')" title="Tilt">${ic("up2", 17)}</button><button onclick="A.cam('down')" title="Tilt">${ic("down2", 17)}</button><button id="auto-b" class="${SHELF.auto ? "on" : ""}" onclick="A.shelfAuto()" title="Auto-rotate">${ic("rotate", 17)}</button><button onclick="A.camReset()" class="rs" title="Reset camera">${ic("refresh", 15)} Reset</button></div></div>
        <div class="stage-ov bl"><div class="viewbtns"><button onclick="A.cam('front')">Front</button><button onclick="A.cam('iso')">Angled</button><button onclick="A.cam('top')">Top</button></div></div>
        <div class="stage-ov br legend3d"><span><i class="g"></i>Healthy</span><span><i class="y"></i>Low</span><span><i class="r"></i>Critical</span><span><i class="x"></i>Out</span></div></div></div>
      <aside class="card shelf-info pad" id="shelf-info"></aside></div>`
    );
  },
  mount() {
    if (SHELF.view !== "3d") return;
    renderTabs();
    buildScene();
    resetCam(false);
    shelfInfo();
    attachSuggest($("#sh-q"), $("#sh-sug"), A.shelfPick, { showLoc: true });
    if (SHELF.focusId) {
      const id = SHELF.focusId;
      SHELF.focusId = null;
      setTimeout(() => selectShelfMed(id), 120);
    } else if (SHELF.sel) {
      const m = medById(SHELF.sel);
      if (m) setTimeout(() => focusCam(m, true), 200);
    }
    bindStage();
  },
};
/* =====================================================================
   PAGES 1  ·  landing + login + Innovation Team · dashboard · medicine discovery
   ===================================================================== */
const TEAM_PHOTOS = {
  fetra: "assets/fetra image.JPG",
  lencho: "assets/lencho image.jpg",
};
const photoSrc = (k) =>
  localStorage.getItem("ps.photo." + k) || TEAM_PHOTOS[k] || `assets/${k}.jpg`;
A.photo = (k) => {
  const i = document.createElement("input");
  i.type = "file";
  i.accept = "image/*";
  i.onchange = () => {
    const f = i.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const s = Math.min(1, 900 / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = im.width * s;
        c.height = im.height * s;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        try {
          localStorage.setItem("ps.photo." + k, c.toDataURL("image/jpeg", 0.9));
        } catch (e) {
          toast("Photo too large to store locally.", "warn");
        }
        route();
        toast("Photo saved on this device.", "ok");
      };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  };
  i.click();
};
function teamHTML() {
  const card = (k, name, role, sub, desc, tags, badge) =>
    `<article class="tcard"><div class="tphoto" onclick="A.photo('${k}')" title="Click to upload / change photo"><img src="${photoSrc(k)}" alt="${esc(name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="tph" style="display:none">${ic("user", 34)}<b>${esc(name)}</b><small>Photo unavailable</small></div><span class="tedit">${ic("camera", 14)} Change photo</span><div class="tshade"></div><div class="tname"><h3>${esc(name)}</h3><p>${esc(role)}</p></div></div><div class="tbody"><div class="tbadge">${badge}</div><h4>${esc(sub)}</h4><p>${desc}</p><div class="ttags">${tags.map((t) => `<span>${t}</span>`).join("")}</div></div></article>`;
  return `<div class="team-grid">${card("fetra", "Fetra Oumer", "Lead Presenter & Project Lead", "Project Lead - Harambee University Exhibition", "Fetra conceived Pharma Smart and leads the project - from the pharmacy problem it solves to the exhibition demonstration. She presents the platform and guides judges through how technology can turn a traditional pharmacy into an intelligent, digitally managed one.", ["Project vision", "Product design", "Pharmacy workflows", "Presentation"], ic("star", 14) + " Lead Presenter")}${card("lencho", "Lencho Taye", "Computer Science Student (ASTU) / Software Development Assistant & Technical Collaborator", "Computer Science Student - Adama Science and Technology University (ASTU)", "Lencho supports the technical side of Pharma Smart as a Computer Science student at Adama Science and Technology University, assisting with development and technical problem-solving as an individual technical collaborator. <em>No official ASTU endorsement or institutional partnership is claimed.</em>", ["Software engineering", "Development support", "Technical collaboration", "ASTU"], ic("code", 14) + " Technical Collaborator")}</div>`;
}
/* the public landing page is now the multi-page website: see 31_public.js */
function renderLanding() {
  renderPublic("home", []);
}
A.doLogin = () => {
  const em = $("#lg-email").value.trim().toLowerCase(),
    pw = $("#lg-pass").value,
    u = DB.staff.find((s) => s.email === em);
  if (!u || pw !== "demo123") {
    $("#lg-err").textContent =
      "Invalid email or password. Use a demo account (password demo123).";
    return;
  }
  if (u.status !== "active") {
    $("#lg-err").textContent = "This account is deactivated.";
    return;
  }
  closeModal(true);
  login(u);
};
A.quickLogin = (em) => {
  $("#lg-email").value = em;
  $("#lg-pass").value = "demo123";
  A.doLogin();
};
PAGES.team = {
  title: "Innovation Team",
  icon: "award",
  render: () =>
    `<div class="page-h"><div><h1>Meet the Innovation Team</h1><p>The people behind Pharma Smart - Harambee University innovation exhibition.</p></div></div><div class="card pad team-wrap">${teamHTML()}</div><p class="disclaimer">${ic("info", 14)} Team photos use the actual project images in <code>assets/</code>. Click a portrait to replace it locally on this device. ASTU is listed only as Lencho's university affiliation - no official endorsement or institutional partnership is claimed.</p>`,
};
/* ---------- shared aggregation ---------- */
function dayAgg(from, to) {
  const n = Math.round((to - from) / DAY),
    a = Array.from({ length: n }, (_, i) => ({
      t: from + i * DAY,
      rev: 0,
      tx: 0,
      units: 0,
    }));
  for (const t of DB.txs) {
    if (t.ts < from || t.ts >= to) continue;
    const d = a[Math.floor((t.ts - from) / DAY)];
    if (!d) continue;
    d.rev += t.total;
    d.tx++;
    d.units += units(t);
  }
  return a;
}
function topMeds(from, to, n = 8, asc = false) {
  const o = {};
  for (const t of DB.txs) {
    if (t.ts < from || t.ts >= to) continue;
    t.items.forEach((i) => {
      const e = o[i[0]] || (o[i[0]] = { u: 0, r: 0 });
      e.u += i[1];
      e.r += i[1] * i[2];
    });
  }
  const l = Object.entries(o)
    .map(([id, e]) => ({ m: medById(id), ...e }))
    .filter((x) => x.m)
    .sort((a, b) => (asc ? a.u - b.u || a.r - b.r : b.u - a.u));
  return l.slice(0, n);
}
const lbl = (t) => fdate(t, { day: "2-digit", month: "short" });
const dayTip = (d, extra = "") =>
  `<b>${fdate(d.t, { weekday: "short", day: "2-digit", month: "short" })}</b><br>Revenue: ${money(d.rev)}<br>Transactions: ${d.tx}<br>Units: ${d.units}${extra}`;
const delta = (a, b) => (b ? ((a - b) / b) * 100 : 0);
const dTag = (p, inv) =>
  `<span class="delta ${p >= 0 !== !!inv ? "up" : "dn"}">${ic(p >= 0 ? "up" : "down", 12)} ${Math.abs(p).toFixed(1)}%</span>`;

/* ---------- DASHBOARD ---------- */
S.dashRange = 14;
A.dashRange = (n) => {
  S.dashRange = n;
  refresh();
};
PAGES.dashboard = {
  title: "Overview Dashboard",
  icon: "dashboard",
  render() {
    const u = S.user,
      h = new Date().getHours(),
      greet =
        h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening",
      nm = u.role === "admin" ? "Administrator" : u.name;
    const t0 = T0().getTime(),
      days = dayAgg(t0 - 29 * DAY, t0 + DAY),
      td = days[29],
      sp = days.slice(-14),
      ydAll = days[28],
      ydT = txsBetween(t0 - DAY, Date.now() - DAY),
      yd = {
        rev: sum(ydT, (t) => t.total),
        units: sum(ydT, units),
        tx: ydT.length,
      };
    const low = DB.meds.filter((m) => stockStatus(m) !== "ok"),
      exp = DB.meds.reduce(
        (a, m) =>
          a + m.batches.filter((b) => b.qty > 0 && batchDays(b) <= 30).length,
        0,
      );
    const invV = sum(DB.meds, (m) => sellable(m) * m.purchase),
      pend = DB.orders.filter((o) => o.status === "Pending").length;
    const showVal = u.role !== "cashier";
    const card = (ico, label, val, sub, color, series, go, d) =>
      `<div class="stat" onclick="A.nav('${go}')" style="--sc:${color}"><div class="st-i">${ic(ico, 20)}</div><div class="st-b"><small>${label}</small><b>${val}</b><span>${sub}${d != null ? " " + d : ""}</span></div>${series ? `<div class="st-s">${spark(series, color)}</div>` : ""}</div>`;
    const rng = S.dashRange,
      rs = days.slice(-rng);
    const recent = DB.txs.slice(-7).reverse(),
      lowL = low
        .sort(
          (a, b) =>
            ({ out: 0, critical: 1, low: 2 })[stockStatus(a)] -
              { out: 0, critical: 1, low: 2 }[stockStatus(b)] ||
            sellable(a) - sellable(b),
        )
        .slice(0, 6);
    const expL = [];
    DB.meds.forEach((m) =>
      m.batches.forEach((b) => {
        if (b.qty > 0 && batchDays(b) <= 30)
          expL.push({ m, b, d: batchDays(b) });
      }),
    );
    expL.sort((a, b) => a.d - b.d);
    const top = topMeds(t0 - 6 * DAY, t0 + DAY, 6),
      hrs = Array(13).fill(0);
    todayTxs().forEach((t) => {
      const hh = new Date(t.ts).getHours() - 8;
      if (hh >= 0 && hh < 13) hrs[hh] += t.total;
    });
    const qa = [
      ["plus", "Add Medicine", "A.addMed()", "meds.add"],
      ["search", "Find Medicine", "A.nav('discovery')", null],
      ["receipt", "Register Sale", "A.nav('sales')", "sell"],
      ["truck", "Add Stock", "A.receive()", "stock.add"],
      ["users", "Register Customer", "A.addCustomer()", "customers.add"],
      ["chart", "View Reports", "A.nav('analytics')", "analytics"],
    ].filter((x) => !x[3] || can(x[3]));
    const health =
      (DB.meds.filter((m) => stockStatus(m) === "ok").length / DB.meds.length) *
      100;
    return `<div class="page-h dash-h"><div><h1>${greet}, ${esc(nm)}</h1><p>Welcome to Pharma Smart. <span class="muted">${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></p></div><div class="row-g wrap"><button class="btn primary" onclick="Demo.start()">${ic("play", 16)} Explore the Smart Pharmacy</button><button class="btn ghost" onclick="Demo.runFresh()">${ic("refresh", 15)} Run Smart Pharmacy Demo</button></div></div>
    <div class="stats8">
      ${card("pill", "Total Medicines", fmt(DB.meds.length), `${uniq(DB.meds.map((m) => m.cat)).length} categories`, "#0d9488", null, "inventory")}
      ${card("dollar", "Inventory Value", showVal ? money(invV) : "—", "at purchase cost", "#2563eb", null, "inventory")}
      ${card(
        "package",
        "Today's Sales",
        fmt(td.units) + " units",
        td.tx + " transactions",
        "#7c3aed",
        sp.map((d) => d.units),
        "sales",
        dTag(delta(td.units, yd.units)),
      )}
      ${card(
        "activity",
        "Today's Revenue",
        money(td.rev),
        "vs yesterday (same time)",
        "#16a34a",
        sp.map((d) => d.rev),
        "analytics",
        dTag(delta(td.rev, yd.rev)),
      )}
      ${card("bell", "Low Stock Medicines", low.length, `${DB.meds.filter((m) => stockStatus(m) === "out").length} out of stock`, "#f59e0b", null, "alerts")}
      ${card("clock", "Expiring Medicines", exp, "batches within 30 days / expired", "#ea580c", null, "expiry")}
      ${card("cart", "Pending Orders", pend, "online orders waiting", "#0ea5e9", null, "ordering")}
      ${card("users", "Total Customers", DB.customers.length, "registered (fictional)", "#db2777", null, "customers")}
    </div>
    <div class="grid g-main"><div class="card pad"><div class="card-h"><h3>${ic("chart", 18)} Sales performance</h3><div class="seg sm">${[7, 14, 30].map((n) => `<button class="${rng === n ? "on" : ""}" onclick="A.dashRange(${n})">${n}d</button>`).join("")}</div></div><div class="chart-lg">${areaChart({ pts: rs.map((d) => ({ l: lbl(d.t), v: d.rev, tip: dayTip(d) })), pts2: rs.map((d) => ({ l: "", v: d.tx })), name: "Revenue", name2: "Transactions" })}</div><div class="chart-leg"><span><i style="background:#0d9488"></i>Revenue (ETB)</span><span><i class="dash" style="border-color:#2563eb"></i>Transactions</span></div></div>
      <div class="card pad"><div class="card-h"><h3>${ic("sparkle", 18)} Quick actions</h3></div><div class="qa-grid">${qa.map((x) => `<button onclick="${x[2]}">${ic(x[0], 22)}<span>${x[1]}</span></button>`).join("")}</div><div class="gauge-c">${gauge({ pct: health, label: "Inventory health", sub: `${DB.meds.filter((m) => stockStatus(m) === "ok").length} of ${DB.meds.length} medicines healthy`, color: health > 80 ? "#16a34a" : health > 60 ? "#f59e0b" : "#dc2626", size: 190 })}</div></div></div>
    <div class="grid g-2"><div class="card pad"><div class="card-h"><h3>${ic("receipt", 18)} Recent transactions</h3><a class="link" onclick="A.nav('sales')">View all</a></div><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>ID</th><th>Medicines</th><th>Total</th><th>By</th><th>Time</th></tr></thead><tbody>${recent.map((t) => `<tr class="click" onclick="A.receipt('${t.id}')"><td><b>${t.id}</b></td><td>${esc(medById(t.items[0][0]).name)}${t.items.length > 1 ? ` <span class="muted">+${t.items.length - 1}</span>` : ""}</td><td>${money(t.total)}</td><td>${esc((staffById(t.emp) || {}).short || "")}</td><td class="muted">${ftime(t.ts)}</td></tr>`).join("")}</tbody></table></div></div>
      <div class="card pad"><div class="card-h"><h3>${ic("bell", 18)} Low-stock alerts</h3><a class="link" onclick="A.nav('alerts')">All alerts</a></div><div class="alist">${lowL
        .map((m) => {
          const st = stockStatus(m);
          return `<div class="al ${STATUS[st].cls}" onclick="A.openMed('${m.id}')"><i>${ic(st === "out" ? "x" : "alert", 16)}</i><div><b>${esc(m.name)}</b><small>${st === "out" ? "Out of stock" : sellable(m) + " left · min " + m.min}</small></div><span class="badge ${STATUS[st].cls}">${STATUS[st].label}</span></div>`;
        })
        .join("")}</div></div></div>
    <div class="grid g-3"><div class="card pad"><div class="card-h"><h3>${ic("clock", 18)} Expiry warnings</h3><a class="link" onclick="A.nav('expiry')">Monitor</a></div><div class="alist">${
      expL
        .slice(0, 5)
        .map((x) => {
          const k = EXP[expBucket(x.d)];
          return `<div class="al ${k.cls}" onclick="A.openMed('${x.m.id}')"><i>${ic("clock", 16)}</i><div><b>${esc(x.m.name)}</b><small>Batch ${esc(x.b.no)} · ${x.b.qty} units</small></div><span class="badge ${k.cls}">${x.d < 0 ? "Expired" : x.d + " d"}</span></div>`;
        })
        .join("") || '<p class="muted">No expiry risks.</p>'
    }</div></div>
      <div class="card pad"><div class="card-h"><h3>${ic("star", 18)} Top-selling (7 days)</h3></div>${hbars({ items: top.map((x) => ({ l: x.m.name, v: x.u, tip: `<b>${esc(x.m.name)}</b><br>${x.u} units · ${money(x.r)}` })) })}</div>
      <div class="card pad"><div class="card-h"><h3>${ic("clock", 18)} Today by hour</h3></div><div class="chart-sm">${barChart({ pts: hrs.map((v, i) => ({ l: 8 + i + "h", v, tip: `<b>${8 + i}:00</b><br>${money(v)}` })), h: 200, color: "#14b8a6" })}</div></div></div>
    <div class="card pad"><div class="card-h"><h3>${ic("history", 18)} Recent activities</h3><span class="muted">Audit trail</span></div><div class="timeline">${DB.log
      .slice(0, 7)
      .map(
        (l) =>
          `<div><i class="tl-${l.type.split(".")[0]}"></i><div><b>${esc(l.user)}</b> <span class="muted">(${ROLES[l.role].label})</span><p>${esc(l.text)}</p></div><small>${ago(l.ts)}</small></div>`,
      )
      .join("")}</div></div>`;
  },
};

/* ---------- MEDICINE DISCOVERY ---------- */
S.disc = {
  q: "",
  avail: "",
  cat: "",
  brand: "",
  min: "",
  max: "",
  rx: "",
  exp: false,
  sort: "rel",
  sel: null,
  page: 1,
};
S.cmp = [];
function discFilter() {
  const d = S.disc,
    t = performance.now();
  let l = searchMeds(d.q, {
    cat: d.cat,
    brand: d.brand,
    min: d.min,
    max: d.max,
    avail: d.avail,
    expiring: d.exp,
    rx: d.rx,
  });
  const sorts = {
    name: (a, b) => a.m.name.localeCompare(b.m.name),
    pa: (a, b) => a.m.price - b.m.price,
    pd: (a, b) => b.m.price - a.m.price,
    sh: (a, b) => sellable(b.m) - sellable(a.m),
    sl: (a, b) => sellable(a.m) - sellable(b.m),
    ex: (a, b) =>
      (nearestExpiry(a.m) || { exp: "9999" }).exp <
      (nearestExpiry(b.m) || { exp: "9999" }).exp
        ? -1
        : 1,
  };
  if (d.sort !== "rel" || !d.q)
    l = l.slice().sort(sorts[d.sort === "rel" ? "name" : d.sort]);
  return { l, ms: (performance.now() - t).toFixed(1) };
}
function medCard(m) {
  const st = stockStatus(m),
    q = sellable(m),
    ne = nearestExpiry(m),
    c = S.cmp.includes(m.id);
  return `<div class="mcard ${S.disc.sel === m.id ? "sel" : ""}" onclick="A.discSelect('${m.id}')"><div class="mc-top">${medImg(m, 66)}<div class="mc-t"><b>${esc(m.name)}</b><small>${esc(m.brand)}</small><small class="muted">${esc(catName(m))}</small></div></div><div class="mc-badges"><span class="badge ${STATUS[st].cls}">${q > 0 ? q + " in stock" : STATUS[st].label}</span>${m.rx ? '<span class="badge rx">Rx</span>' : ""}${ne && batchDays(ne) <= 30 ? `<span class="badge ${EXP[expBucket(batchDays(ne))].cls}">${batchDays(ne) < 0 ? "Expired batch" : "Exp " + batchDays(ne) + "d"}</span>` : ""}</div><div class="mc-f"><b>${money(m.price)}</b><span class="loc-chip">${ic("pin", 12)} ${locShort(m.loc)}</span></div><label class="cmp-chk" onclick="event.stopPropagation()"><input type="checkbox" ${c ? "checked" : ""} onchange="A.cmpAdd('${m.id}')"> Compare</label></div>`;
}
function selectedHero(m) {
  const st = stockStatus(m),
    q = sellable(m),
    ne = nearestExpiry(m),
    l = m.loc;
  const row = [
    ["Medicine name", m.name],
    ["Brand name", m.brand],
    ["Generic name", m.generic || "—"],
    ["Category", catName(m)],
    ["Strength", m.strength || "—"],
    ["Dosage form", m.form],
    ["Available quantity", q + " × " + (m.unit || "unit")],
    ["Unit price", money(m.price)],
    ["Shelf number", "Shelf " + pad(l.shelf)],
    ["Rack number", "Rack " + pad(l.rack)],
    ["Column number", "Column " + pad(l.col)],
    ["Row / Bin", "Bin " + pad(l.bin)],
    ["Storage location", `Section ${l.sec} — ${SECTIONS[l.sec]}`],
    [
      "Expiry date",
      ne
        ? fdate(parseD(ne.exp)) +
          (batchDays(ne) < 0 ? " (EXPIRED)" : " · " + batchDays(ne) + " days")
        : "—",
    ],
    [
      "Availability",
      STATUS[st].label + (m.rx ? " · prescription only" : " · OTC"),
    ],
    ["Medicine code", m.code + " · " + m.id],
  ];
  return `<div class="card hero-sel"><div class="hs-img">${medImg(m, 170)}<span class="badge ${STATUS[st].cls} big">${q > 0 ? "Available · " + q : STATUS[st].label}</span></div>
  <div class="hs-info"><div class="hs-h"><div><small class="eyebrow dark">Selected medicine</small><h2>${esc(m.name)}</h2><p>${esc(m.brand)} · ${esc(m.generic || "")}</p></div><button class="icon-btn" onclick="A.discSelect(null)" title="Close">${ic("x", 18)}</button></div><div class="hs-grid">${row.map(([k, v]) => `<div><small>${k}</small><b>${esc(v)}</b></div>`).join("")}</div>
  <div class="act-row"><button class="btn primary" onclick="A.showOnShelf('${m.id}')">${ic("box", 16)} Locate on 3D shelf</button><button class="btn ghost" onclick="A.openMed('${m.id}')">${ic("file", 16)} Full medicine information</button>${can("sell") && q > 0 ? `<button class="btn ghost" onclick="A.sellMed('${m.id}')">${ic("receipt", 16)} Sell</button>` : ""}<button class="btn ghost" onclick="A.cmpAdd('${m.id}')">${ic("compare", 16)} Compare</button></div></div>
  <div class="hs-loc"><small class="eyebrow dark">Visual location</small>${locCrumbs(l)}${miniLoc(l, "lg")}<p class="muted center">Bright cell = exact position (Shelf ${pad(l.shelf)}, Column ${pad(l.col)})</p></div></div>`;
}
A.discSelect = (id) => {
  S.disc.sel = id;
  discRender();
  if (id) {
    const el = $("#disc-hero");
    el && el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
};
A.discUpdate = () => {
  const d = S.disc,
    g = (id) => {
      const e = $("#" + id);
      return e ? (e.type === "checkbox" ? e.checked : e.value) : "";
    };
  Object.assign(d, {
    q: g("d-q"),
    cat: g("d-cat"),
    brand: g("d-brand"),
    min: g("d-min"),
    max: g("d-max"),
    rx: g("d-rx"),
    sort: g("d-sort"),
    exp: g("d-exp"),
  });
  d.page = 1;
  discRender();
};
A.discAvail = (v) => {
  S.disc.avail = v;
  S.disc.page = 1;
  $$("#d-avail button").forEach((b) =>
    b.classList.toggle("on", b.dataset.v === v),
  );
  discRender();
};
A.discMore = () => {
  S.disc.page++;
  discRender();
};
A.discClear = () => {
  S.disc = {
    q: "",
    avail: "",
    cat: "",
    brand: "",
    min: "",
    max: "",
    rx: "",
    exp: false,
    sort: "rel",
    sel: null,
    page: 1,
  };
  refresh(false);
};
function discRender() {
  const d = S.disc,
    { l, ms } = discFilter(),
    n = d.page * 24,
    el = $("#disc-res");
  if (!el) return;
  const sel = d.sel ? medById(d.sel) : null;
  $("#disc-hero").innerHTML = sel ? selectedHero(sel) : "";
  el.innerHTML = `<div class="res-h"><b>${fmt(l.length)} result${l.length === 1 ? "" : "s"}</b><span class="muted">in ${ms} ms${d.q ? " for “" + esc(d.q) + "”" : ""}</span></div><div class="mgrid">${
    l
      .slice(0, n)
      .map((r) => medCard(r.m))
      .join("") ||
    `<div class="empty">${ic("search", 34)}<b>No medicine found</b><p>Try a shorter name, the generic name, a brand, a category (e.g. “antibiotic”) or a code.</p><button class="btn ghost" onclick="A.discClear()">Reset filters</button></div>`
  }</div>${l.length > n ? `<div class="center"><button class="btn ghost" onclick="A.discMore()">Show more (${l.length - n} remaining)</button></div>` : ""}`;
  cmpTray();
}
function cmpTray() {
  let t = $("#cmp-tray");
  if (!t) {
    t = document.createElement("div");
    t.id = "cmp-tray";
    $("#overlay-root").appendChild(t);
  }
  t.className = S.cmp.length && !$("#app").hidden ? "on" : "";
  t.innerHTML = S.cmp.length
    ? `<div>${ic("compare", 18)} <b>Compare medicines</b> ${S.cmp.map((id) => `<span class="chip">${esc(medById(id).name)}<button onclick="A.cmpAdd('${id}')">${ic("x", 12)}</button></span>`).join("")}</div><div><button class="btn ghost-w" onclick="S.cmp=[];cmpTray();discRender&&$('#disc-res')&&discRender()">Clear</button><button class="btn teal" ${S.cmp.length < 2 ? "disabled" : ""} onclick="A.cmpShow()">Compare ${S.cmp.length}</button></div>`
    : "";
}
A.cmpAdd = (id) => {
  const i = S.cmp.indexOf(id);
  if (i >= 0) S.cmp.splice(i, 1);
  else if (S.cmp.length >= 3)
    return toast("You can compare up to 3 medicines.", "warn");
  else S.cmp.push(id);
  cmpTray();
  if ($("#disc-res")) discRender();
};
A.cmpShow = () => {
  const ms = S.cmp.map(medById),
    lo = Math.min(...ms.map((m) => m.price));
  const rows = [
    ["Brand", (m) => m.brand],
    ["Generic", (m) => m.generic],
    ["Category", catName],
    ["Strength", (m) => m.strength || "—"],
    ["Dosage form", (m) => m.form],
    ["Pack unit", (m) => m.unit],
    [
      "Price",
      (m) =>
        `<b class="${m.price === lo ? "green-t" : ""}">${money(m.price)}</b>${m.price === lo ? ' <small class="green-t">lowest</small>' : ""}`,
    ],
    ["In stock", (m) => sellable(m) + " units"],
    ["Prescription", (m) => (m.rx ? "Prescription only" : "OTC")],
    ["Manufacturer", (m) => m.mfr],
    ["Location", (m) => locShort(m.loc)],
  ];
  modal({
    title: `${ic("compare", 20)} Medicine comparison`,
    size: "lg",
    body: `<div class="tbl-wrap"><table class="tbl cmp-t"><thead><tr><th></th>${ms.map((m) => `<th>${medImg(m, 70)}<div>${esc(m.name)}</div></th>`).join("")}</tr></thead><tbody>${rows.map(([k, f]) => `<tr><td class="muted">${k}</td>${ms.map((m) => `<td>${/^<b/.test(String(f(m))) ? f(m) : esc(f(m))}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="disclaimer">${ic("info", 14)} Basic product information only. This is <b>not</b> a clinical substitution recommendation — any substitution decision belongs to the pharmacist.</p>`,
    foot: '<button class="btn primary" onclick="closeModal()">Close</button>',
  });
};
PAGES.discovery = {
  title: "Medicine Discovery",
  icon: "search",
  render() {
    const d = S.disc;
    if (S.discQ != null) {
      d.q = S.discQ;
      d.sel = null;
      S.discQ = null;
    }
    const cats = Object.entries(CATS),
      brands = uniq(DB.meds.map((m) => m.brand)).sort();
    return `<div class="page-h"><div><h1>Medicine Discovery</h1><p>Find any medicine in seconds — see its image, stock, price and exact shelf position without walking the pharmacy.</p></div><div class="row-g"><button class="btn ghost" onclick="A.scanner(m=>A.discSelect(m.id))">${ic("scan", 16)} Scan barcode</button></div></div>
    <div class="card search-hero"><div class="sugwrap big"><span class="si">${ic("search", 22)}</span><input id="d-q" class="input xl" value="${esc(d.q)}" placeholder="Type a medicine name, brand, generic, category, code or barcode…  (e.g. “paracet”, “antibiotic”, “Panadol”)" autocomplete="off"><div class="sug" id="d-sug"></div></div>
      <div class="filters"><div class="seg" id="d-avail">${[
        ["", "All"],
        ["in", "Available"],
        ["out", "Out of stock"],
      ]
        .map(
          ([v, t]) =>
            `<button data-v="${v}" class="${d.avail === v ? "on" : ""}" onclick="A.discAvail('${v}')">${t}</button>`,
        )
        .join("")}</div>
      <select id="d-cat" class="select" onchange="A.discUpdate()"><option value="">All categories</option>${cats.map(([k, c]) => `<option value="${k}" ${d.cat === k ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
      <select id="d-brand" class="select" onchange="A.discUpdate()"><option value="">All brands</option>${brands.map((b) => `<option ${d.brand === b ? "selected" : ""}>${esc(b)}</option>`).join("")}</select>
      <div class="price-f"><input id="d-min" class="input" type="number" min="0" placeholder="Min ETB" value="${esc(d.min)}" oninput="A.discUpdateD()"><span>–</span><input id="d-max" class="input" type="number" min="0" placeholder="Max ETB" value="${esc(d.max)}" oninput="A.discUpdateD()"></div>
      <select id="d-rx" class="select" onchange="A.discUpdate()"><option value="">Rx &amp; OTC</option><option value="otc" ${d.rx === "otc" ? "selected" : ""}>OTC only</option><option value="rx" ${d.rx === "rx" ? "selected" : ""}>Prescription only</option></select>
      <label class="chk"><input id="d-exp" type="checkbox" ${d.exp ? "checked" : ""} onchange="A.discUpdate()"> Expiring ≤ 90 days</label>
      <select id="d-sort" class="select" onchange="A.discUpdate()">${[
        ["rel", "Sort: relevance"],
        ["name", "Name A–Z"],
        ["pa", "Price low → high"],
        ["pd", "Price high → low"],
        ["sh", "Stock high → low"],
        ["sl", "Stock low → high"],
        ["ex", "Expiry soonest"],
      ]
        .map(
          ([v, t]) =>
            `<option value="${v}" ${d.sort === v ? "selected" : ""}>${t}</option>`,
        )
        .join(
          "",
        )}</select><button class="btn ghost sm" onclick="A.discClear()">Reset</button></div></div>
    <div id="disc-hero"></div><div id="disc-res"></div>`;
  },
  mount() {
    const q = $("#d-q");
    A.discUpdateD = debounce(A.discUpdate, 200);
    attachSuggest(
      q,
      $("#d-sug"),
      (m) => {
        q.value = m.name;
        S.disc.q = m.name;
        S.disc.sel = m.id;
        discRender();
        const el = $("#disc-hero");
        el && el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      },
      { showLoc: true },
    );
    q.addEventListener(
      "input",
      debounce(() => {
        S.disc.q = q.value;
        S.disc.page = 1;
        discRender();
      }, 140),
    );
    q.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !$("#d-sug .on-row")) {
        const r = searchMeds(q.value);
        if (r.length) {
          S.disc.sel = r[0].m.id;
          $("#d-sug").classList.remove("on");
          discRender();
        }
      }
    });
    discRender();
    if (!S.disc.q && !S.disc.sel) q.focus();
  },
};
/* =====================================================================
   PUBLIC WEBSITE  ·  shared header + footer · Home · login modal · hero video
   Routes: #/ (home) · #/about · #/services · #/find · #/safety · #/news · #/contact · #/shop
   ===================================================================== */
S.pub = {
  q: "",
  cat: "",
  avail: "",
  rx: "",
  sort: "rel",
  min: "",
  max: "",
  page: 1,
  tour: 0,
  news: "",
};
const pubOK = (m) => !m.ctl && !SHOP_HIDE.has(m.cat); // same visibility rule as the customer store
const PCM = () =>
  DB.meds.find((m) => m.name === "Paracetamol 500mg") || DB.meds[0];
const reducedMotion = () =>
  window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const HERO_IMG = "assets/pharmacy-shelf.png";
const HERO_VIDEOS = [
  { src: "assets/hero1.mp4", pos: "62% 50%", posM: "68% 45%" },
  { src: "assets/hero2.mp4", pos: "50% 50%", posM: "55% 45%" },
  { src: "assets/hero3.mp4", pos: "58% 48%", posM: "66% 42%" },
];
const HERO_SEQ = [0, 1, 2, 1];
const PB_TITLES = {
  home: "Smarter Pharmacy. Faster Discovery. Better Management.",
  about: "About",
  services: "Services",
  find: "Find a Medicine",
  safety: "Safety Guide",
  news: "News",
  contact: "Contact",
  shop: "Online Store",
};
const PB_NAV = [
  ["Home", "/", "home"],
  ["Features", "/services", "services"],
  ["Medicine Discovery", "/find", "find"],
  ["Inventory", "/inventory", "inventory"],
  ["About", "/about", "about"],
  ["Team", "/about/team", "team"],
  ["Contact", "/contact", "contact"],
];

/* ---------- shared header ---------- */
function pubHeader(active, solid) {
  const a = (k) => (active === k ? ' class="on" aria-current="page"' : "");
  const about = [
    ["story", "Our Story"],
    ["vision", "Vision and Mission"],
    ["team", "Meet the Innovation Team"],
  ];
  return `<a class="skip" href="#pb-main" onclick="var m=document.getElementById('pb-main');if(m){m.focus();m.scrollIntoView()}return false">Skip to content</a>
  <header class="pb-hdr ${solid ? "solid" : ""}" id="pb-hdr"><div class="pb-hin">
    <a class="pb-brand" href="#/" aria-label="Pharma Smart home">${logoSVG(38)}<span><b>PHARMA SMART</b><small>Intelligent Pharmacy</small></span></a>
    <nav class="pb-nav" aria-label="Main menu">
      <a href="#/"${a("home")}>Home</a>
      <div class="pb-dd"><a href="#/about"${a("about")} aria-haspopup="true">About ${ic("down2", 14)}</a><div class="pb-dd-m">${about.map((x) => `<a href="#/about/${x[0]}">${x[1]}</a>`).join("")}</div></div>
      <a href="#/services"${a("services")}>Services</a><a href="#/find"${a("find")}>Find a Medicine</a><a href="#/shop"${a("shop")}>Online Store</a><a href="#/safety"${a("safety")}>Safety Guide</a><a href="#/news"${a("news")}>News</a><a href="#/contact"${a("contact")}>Contact</a>
    </nav>
    <div class="pb-act"><a class="pb-cart" href="#/shop" aria-label="Store cart">${ic("cart", 20)}<em id="pb-cart-n" hidden>0</em></a><button class="btn ghost-w pb-auth" onclick="A.pbAuth()">${ic("lock", 15)}<span>${S.user ? "Open Dashboard" : "Staff Login"}</span></button></div>
    <button class="pb-burger" id="pb-burger" aria-label="Open menu" aria-expanded="false" aria-controls="pb-mob" onclick="A.pbMenu()">${ic("menu", 26)}</button>
  </div></header>
  <div class="pb-mob" id="pb-mob" aria-hidden="true"><div class="pb-mob-in" role="dialog" aria-modal="true" aria-label="Site menu">
    <button class="pb-mob-x" aria-label="Close menu" onclick="A.pbMenu(false)">${ic("x", 26)}</button>
    <a href="#/"${a("home")} onclick="A.pbMenu(false)">Home</a>
    <div class="pb-m-sub" id="pb-m-about">
      <div class="pb-m-sub-h"><a href="#/about"${a("about")} onclick="A.pbMenu(false)">About</a><button type="button" class="pb-m-sub-t" aria-expanded="false" aria-controls="pb-m-about-list" aria-label="Show About submenu" onclick="A.pbSubToggle(this)">${ic("down2", 18)}</button></div>
      <div class="sub" id="pb-m-about-list"><a href="#/about/story" onclick="A.pbMenu(false)">Our Story</a><a href="#/about/vision" onclick="A.pbMenu(false)">Vision and Mission</a><a href="#/about/team" onclick="A.pbMenu(false)">Meet the Innovation Team</a></div>
    </div>
    <a href="#/services"${a("services")} onclick="A.pbMenu(false)">Services</a><a href="#/find"${a("find")} onclick="A.pbMenu(false)">Find a Medicine</a><a href="#/shop"${a("shop")} onclick="A.pbMenu(false)">Online Store</a><a href="#/safety"${a("safety")} onclick="A.pbMenu(false)">Safety Guide</a><a href="#/news"${a("news")} onclick="A.pbMenu(false)">News</a><a href="#/contact"${a("contact")} onclick="A.pbMenu(false)">Contact</a>
    <div class="pb-mob-b"><button class="btn primary block lg" onclick="A.pbMenu(false);A.pbAuth()">${ic("lock", 17)} ${S.user ? "Open Dashboard" : "Staff Login"}</button></div>
  </div></div>`;
}
A.pbMenu = (force, opts = {}) => {
  const open =
    typeof force === "boolean"
      ? force
      : !document.body.classList.contains("pb-menu-open");
  document.body.classList.toggle("pb-menu-open", open);
  if (!open) pbSubClose();
  $$(".pb-burger").forEach((b) => {
    b.setAttribute("aria-expanded", String(open));
    b.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  const mob = $("#pb-mob");
  if (mob) mob.setAttribute("aria-hidden", String(!open));
  if (open) {
    const first = mob && mob.querySelector("button,a");
    first && first.focus({ preventScroll: true });
  } else if (opts.restoreFocus !== false) {
    const b = $("#pb-burger");
    if (b && b.offsetParent !== null) b.focus({ preventScroll: true });
  }
};
A.pbSubToggle = (btn) => {
  if (!btn) return;
  const sub = document.getElementById(btn.getAttribute("aria-controls") || "");
  if (!sub) return;
  const open = !sub.classList.contains("open");
  sub.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
  btn.setAttribute(
    "aria-label",
    open ? "Hide About submenu" : "Show About submenu",
  );
};
function pbSubClose() {
  $$(".pb-m-sub .sub.open").forEach((s) => s.classList.remove("open"));
  $$(".pb-m-sub-t").forEach((b) => {
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-label", "Show About submenu");
  });
}
A.pbAuth = () => {
  if (S.user) A.nav("dashboard");
  else A.loginModal();
};
function pbAuthRefresh() {
  $$(".pb-auth span").forEach(
    (s) => (s.textContent = S.user ? "Open Dashboard" : "Staff Login"),
  );
}
function pbCartBadge() {
  let n = 0;
  try {
    n = sum(
      JSON.parse(localStorage.getItem("pharmasmart.v3.cart") || "[]"),
      (i) => i.qty,
    );
  } catch (e) {}
  $$("#pb-cart-n").forEach((e) => {
    e.textContent = n;
    e.hidden = !n;
  });
}
function pbScroll() {
  $$(".pb-hdr").forEach((h) =>
    h.classList.toggle("scrolled", window.scrollY > 30),
  );
}
window.addEventListener("scroll", pbScroll, { passive: true });

/* ---------- shared footer ---------- */
function pubFooter() {
  return `<footer class="pb-ftr"><div class="pb-ftr-in">
    <div class="pb-f1"><a class="pb-brand" href="#/">${logoSVG(40)}<span><b>PHARMA SMART</b><small>Intelligent Pharmacy</small></span></a><p>Transforming the pharmacy experience through intelligent technology — find any medicine in seconds, see exactly where it sits on the shelf, and run the whole pharmacy from one connected platform.</p>
      <div class="pb-f-cta"><a class="btn teal" href="#/services">${ic("sparkle", 15)} Discover Our Technology</a><button class="btn ghost-w" onclick="A.pbAuth()">${ic("lock", 15)} ${S.user ? "Open Dashboard" : "Staff Login"}</button></div></div>
    <div><h5>Explore</h5><a href="#/">Home</a><a href="#/about">About</a><a href="#/services">Services</a><a href="#/find">Find a Medicine</a><a href="#/shop">Online Store</a></div>
    <div><h5>Learn</h5><a href="#/about/story">Our Story</a><a href="#/about/vision">Vision and Mission</a><a href="#/about/team">Innovation Team</a><a href="#/safety">Safety Guide</a><a href="#/news">News</a></div>
    <div><h5>Contact</h5><span>${ic("pin", 15)} Adama, Oromia, Ethiopia</span><span>${ic("clock", 15)} Open daily 08:00-21:00</span><a class="pb-ftr-link" href="mailto:fetraourmer@eaglopen.org">${ic("mail", 15)} fetraourmer@eaglopen.org</a><a class="pb-ftr-link" href="tel:+251931491598">${ic("phone", 15)} +251 93 149 1598</a><a href="#/contact">Send a message &rarr;</a></div>
  </div>
  <div class="pb-notice"><b>${ic("info", 15)} Demo notice</b><span>All data on this site is <b>fictional demonstration data</b>. <b>No real payment</b> is processed. Pharma Smart is an exhibition prototype and <b>not a certified dispensing system</b>. It gives no diagnosis or medical advice. Lencho Taye collaborates as an individual — there is <b>no official ASTU endorsement or institutional partnership</b>.</span></div>
  <div class="pb-copy"><span>© ${new Date().getFullYear()} Pharma Smart — Harambee University innovation exhibition prototype.</span><span>Smarter Pharmacy. Faster Discovery. Better Management.</span></div></footer>`;
}

/* ---------- login modal (Staff Login) ---------- */
A.loginModal = () => {
  if (S.user) return A.nav("dashboard");
  const accts = [
    ["admin", "admin@pharmasmart.demo"],
    ["pharmacist", "pharmacist@pharmasmart.demo"],
    ["inventory", "inventory@pharmasmart.demo"],
    ["cashier", "cashier@pharmasmart.demo"],
  ];
  modal({
    title: `${ic("lock", 20)} Staff sign in`,
    size: "sm",
    body: `<p class="muted" style="margin-bottom:14px">Use a demo account — all data is fictional.</p><div class="field"><label for="lg-email">Email</label><input id="lg-email" class="input" value="admin@pharmasmart.demo" autocomplete="off"></div><div class="field"><label for="lg-pass">Password</label><input id="lg-pass" type="password" class="input" value="demo123"></div><div id="lg-err" class="form-err" role="alert"></div><button class="btn primary block lg" onclick="A.doLogin()">Sign in</button><div class="lg-or"><span>or jump in as</span></div><div class="acct-grid">${accts.map((a) => `<button onclick="A.quickLogin('${a[1]}')"><b>${ROLES[a[0]].label}</b><small>${ROLES[a[0]].desc.split(",")[0]}</small></button>`).join("")}</div><div class="lg-note">${ic("lock", 13)} Demo password for all accounts: <b>demo123</b></div>`,
  });
  ["lg-email", "lg-pass"].forEach((id) =>
    $("#" + id).addEventListener("keydown", (e) => {
      if (e.key === "Enter") A.doLogin();
    }),
  );
};

/* ---------- hero video (persistent playlist, same order; page-specific start) ---------- */
const HERO = {
  seq: HERO_SEQ,
  idx: 0,
  a: null,
  b: null,
  wrap: null,
  park: null,
  active: 0,
  timer: null,
  reduced: false,
  started: false,
  boundVis: false,
  boundResize: false,
  boundLife: false,
  lastSave: 0,
  restoring: false,
  page: "",
  navToken: 0,
};
const HERO_STATE_KEY = "pharmasmart.hero.v2";
const HERO_PAGE_START = {
  home: 0,
  about: 1,
  services: 2,
  find: 3,
  safety: 0,
  news: 1,
  contact: 2,
};
function heroClearTimer() {
  if (HERO.timer) {
    clearTimeout(HERO.timer);
    HERO.timer = null;
  }
}
function heroVideo(idx) {
  return HERO_VIDEOS[HERO.seq[idx % HERO.seq.length]];
}
function heroCur() {
  return HERO.active === 0 ? HERO.a : HERO.b;
}
function heroNext() {
  return HERO.active === 0 ? HERO.b : HERO.a;
}
function heroSetPos(v, cfg) {
  if (!v || !cfg) return;
  const mobile = window.matchMedia("(max-width: 700px)").matches;
  v.style.objectPosition = mobile ? cfg.posM || cfg.pos : cfg.pos;
}
function heroApplyPos() {
  [HERO.a, HERO.b].forEach((v) => {
    if (!v) return;
    const idx = +(v.dataset.v || 0);
    heroSetPos(v, HERO_VIDEOS[idx] || HERO_VIDEOS[0]);
  });
}
function heroSave(force) {
  try {
    if (!HERO.a || !HERO.b) return;
    const now = Date.now();
    if (!force && now - (HERO.lastSave || 0) < 900) return;
    HERO.lastSave = now;
    const st = {
      v: 1,
      seq: HERO.seq.slice(),
      idx: HERO.idx,
      active: HERO.active,
      started: HERO.started,
      reduced: !!HERO.reduced,
      a: {
        src: HERO.a.dataset.src || "",
        t: isFinite(HERO.a.currentTime) ? HERO.a.currentTime : 0,
      },
      b: {
        src: HERO.b.dataset.src || "",
        t: isFinite(HERO.b.currentTime) ? HERO.b.currentTime : 0,
      },
      ts: now,
    };
    sessionStorage.setItem(HERO_STATE_KEY, JSON.stringify(st));
  } catch (e) {}
}
function heroLoad() {
  try {
    const raw = sessionStorage.getItem(HERO_STATE_KEY);
    if (!raw) return null;
    const st = JSON.parse(raw);
    if (!st || st.v !== 1) return null;
    if (!Array.isArray(st.seq) || st.seq.join(",") !== HERO_SEQ.join(","))
      return null;
    if (typeof st.idx !== "number" || st.idx < 0 || st.idx >= HERO.seq.length)
      return null;
    if (st.active !== 0 && st.active !== 1) return null;
    return st;
  } catch (e) {
    return null;
  }
}
function heroParkNode() {
  if (HERO.park && HERO.park.isConnected) return HERO.park;
  let p = document.getElementById("hero-park");
  if (!p) {
    p = document.createElement("div");
    p.id = "hero-park";
    p.setAttribute("aria-hidden", "true");
    p.style.cssText =
      "position:fixed;left:-99999px;top:0;width:1px;height:1px;overflow:hidden;pointer-events:none;opacity:0";
    document.body.appendChild(p);
  }
  HERO.park = p;
  return p;
}
function heroMakeVideo(slot) {
  const v = document.createElement("video");
  v.className = "pb-vid hero-auto" + (slot === 0 ? " on" : "");
  v.dataset.heroSlot = String(slot);
  v.muted = true;
  v.defaultMuted = true;
  v.autoplay = true;
  v.playsInline = true;
  v.loop = false;
  v.preload = slot === 0 ? "auto" : "metadata";
  v.setAttribute("muted", "");
  v.setAttribute("playsinline", "");
  v.setAttribute("webkit-playsinline", "");
  v.setAttribute("autoplay", "");
  v.setAttribute("aria-hidden", "true");
  v.setAttribute("tabindex", "-1");
  v.poster = HERO_IMG;
  return v;
}
function heroPrep(layer, cfg, preload) {
  if (!layer || !cfg) return;
  const i = HERO_VIDEOS.indexOf(cfg);
  layer.dataset.v = String(i);
  heroSetPos(layer, cfg);
  if (layer.dataset.src !== cfg.src) {
    layer.dataset.src = cfg.src;
    layer.preload = preload || "auto";
    layer.src = cfg.src;
    layer.load();
  }
  layer.muted = true;
  layer.defaultMuted = true;
  layer.playsInline = true;
  layer.loop = false;
}
function heroPlay(layer) {
  if (!layer) return Promise.resolve();
  try {
    const p = layer.play();
    return p && p.catch ? p.catch(() => {}) : Promise.resolve();
  } catch (e) {
    return Promise.resolve();
  }
}
function heroResumeActive() {
  if (HERO.reduced) return;
  const cur = heroCur();
  if (!cur) return;
  heroPlay(cur).then(() => {
    if (!HERO.started) {
      HERO.started = true;
      heroSchedule();
      heroPrimeNext();
    }
  });
}
function heroEnsure() {
  if (HERO.wrap && HERO.a && HERO.b) return HERO.wrap;
  HERO.wrap = document.createElement("div");
  HERO.wrap.className = "pb-vid-wrap";
  HERO.wrap.setAttribute("aria-hidden", "true");
  HERO.a = heroMakeVideo(0);
  HERO.b = heroMakeVideo(1);
  HERO.wrap.appendChild(HERO.a);
  HERO.wrap.appendChild(HERO.b);
  [HERO.a, HERO.b].forEach((v) => {
    v.addEventListener("ended", () => {
      if (HERO.reduced) return;
      if (v !== heroCur()) return;
      heroSwap();
    });
    v.addEventListener("error", () => {
      if (v === heroCur() && !HERO.reduced) heroSchedule(700);
    });
    v.addEventListener("timeupdate", () => {
      if (v === heroCur()) heroSave(false);
    });
    v.addEventListener("playing", () => {
      if (v === heroCur()) {
        HERO.started = true;
        heroSchedule();
        heroPrimeNext();
        heroSave(false);
      }
    });
    v.addEventListener("loadedmetadata", () => {
      if (v === heroCur() && !HERO.started && !HERO.reduced) heroSchedule();
    });
  });
  return HERO.wrap;
}
function heroBindGlobal() {
  if (!HERO.boundResize) {
    HERO.boundResize = true;
    window.addEventListener("resize", heroApplyPos, { passive: true });
  }
  if (!HERO.boundVis) {
    HERO.boundVis = true;
    document.addEventListener("visibilitychange", () => {
      if (!HERO.a || !HERO.b) return;
      if (document.hidden) {
        heroSave(true);
        heroClearTimer();
        [HERO.a, HERO.b].forEach((v) => {
          try {
            v.pause();
          } catch (e) {}
        });
      } else if (!HERO.reduced) {
        heroResumeActive();
        heroSchedule(400);
      }
    });
  }
  if (!HERO.boundLife) {
    HERO.boundLife = true;
    window.addEventListener("pagehide", () => heroSave(true));
    window.addEventListener("beforeunload", () => heroSave(true));
  }
}
function heroSchedule(ms) {
  heroClearTimer();
  if (HERO.reduced || !HERO.a || !HERO.b) return;
  const cur = heroCur();
  const dur =
    cur && isFinite(cur.duration) && cur.duration > 0 ? cur.duration : 8;
  const rem = cur && isFinite(cur.currentTime) ? dur - cur.currentTime : dur;
  const wait = typeof ms === "number" ? ms : Math.max(900, rem * 1000 - 1100);
  HERO.timer = setTimeout(heroSwap, wait);
}
function heroPrimeNext() {
  if (HERO.reduced || !HERO.a || !HERO.b) return;
  const next = heroNext();
  const cfg = heroVideo((HERO.idx + 1) % HERO.seq.length);
  heroPrep(next, cfg, "auto");
}
function heroSwap() {
  if (HERO.reduced || !HERO.a || !HERO.b || HERO.restoring) return;
  const cur = heroCur();
  const next = heroNext();
  HERO.idx = (HERO.idx + 1) % HERO.seq.length;
  const cfg = heroVideo(HERO.idx);
  heroPrep(next, cfg, "auto");
  const doSwap = () => {
    if (HERO.reduced || !HERO.a || !HERO.b) return;
    heroClearTimer();
    try {
      next.currentTime = 0;
    } catch (e) {}
    const finish = () => {
      next.classList.add("on");
      cur.classList.remove("on");
      HERO.active = HERO.active === 0 ? 1 : 0;
      HERO.started = true;
      const prev = cur;
      setTimeout(() => {
        if (prev && !prev.classList.contains("on")) {
          try {
            prev.pause();
          } catch (e) {}
        }
      }, 1300);
      heroSave(true);
      heroSchedule();
      heroPrimeNext();
    };
    const p = next.play();
    if (p && p.then)
      p.then(finish).catch(() => {
        heroSchedule(1500);
      });
    else finish();
  };
  if (next.readyState >= 2) doSwap();
  else {
    const onReady = () => {
      next.removeEventListener("loadeddata", onReady);
      next.removeEventListener("canplay", onReady);
      doSwap();
    };
    next.addEventListener("loadeddata", onReady, { once: true });
    next.addEventListener("canplay", onReady, { once: true });
    setTimeout(() => {
      if (next.readyState < 2) heroSchedule(1400);
    }, 2600);
  }
}
function heroDetachForNav() {
  if (!HERO.wrap) return;
  heroSave(true);
  heroClearTimer();
  if (HERO.wrap.parentNode) HERO.wrap.parentNode.removeChild(HERO.wrap);
  heroParkNode().appendChild(HERO.wrap);
}
function heroParkForNoHero() {
  heroDetachForNav();
  [HERO.a, HERO.b].forEach((v) => {
    if (v) {
      try {
        v.pause();
      } catch (e) {}
    }
  });
  heroSave(true);
}
async function heroStartAt(seqIndex, token) {
  HERO.idx = ((seqIndex % HERO.seq.length) + HERO.seq.length) % HERO.seq.length;
  HERO.active = 0;
  HERO.started = false;
  heroClearTimer();
  [HERO.a, HERO.b].forEach((v) => {
    if (!v) return;
    try {
      v.pause();
    } catch (e) {}
  });
  const first = heroVideo(HERO.idx);
  const second = heroVideo((HERO.idx + 1) % HERO.seq.length);
  heroPrep(HERO.a, first, "auto");
  heroPrep(HERO.b, second, "auto");
  HERO.a.classList.add("on");
  HERO.b.classList.remove("on");
  try {
    HERO.a.currentTime = 0;
  } catch (e) {}
  try {
    HERO.b.currentTime = 0;
  } catch (e) {}
  heroApplyPos();
  if (token !== HERO.navToken) return;
  const p = HERO.a.play();
  if (p && p.catch)
    p.catch(() => {
      const resume = () => {
        if (token !== HERO.navToken || !HERO.a) return;
        const pp = HERO.a.play();
        if (pp && pp.catch) pp.catch(() => {});
        HERO.started = true;
        heroSchedule();
        heroPrimeNext();
        document.removeEventListener("click", resume);
        document.removeEventListener("touchstart", resume);
      };
      document.addEventListener("click", resume, { once: true });
      document.addEventListener("touchstart", resume, { once: true });
    });
  if (token !== HERO.navToken) return;
  HERO.started = true;
  heroSchedule();
  heroPrimeNext();
  heroSave(true);
}
function heroMountOrResume(page) {
  const slot = document.querySelector(".hero-slot");
  const heroSection = document.querySelector(
    ".pb-hero.cinematic, .pb-phero.cinematic",
  );
  if (!slot || !heroSection) {
    heroParkForNoHero();
    return;
  }
  heroEnsure();
  heroBindGlobal();
  HERO.reduced = reducedMotion();
  if (HERO.wrap.parentNode !== slot) {
    slot.innerHTML = "";
    slot.appendChild(HERO.wrap);
  }
  heroApplyPos();
  if (HERO.reduced) {
    heroClearTimer();
    const cfg = HERO_VIDEOS[HERO.seq[HERO.idx] || 0] || HERO_VIDEOS[0];
    heroPrep(HERO.a, cfg, "metadata");
    HERO.a.classList.add("on");
    HERO.b.classList.remove("on");
    HERO.b.removeAttribute("src");
    HERO.b.load();
    try {
      HERO.a.pause();
    } catch (e) {}
    heroSection.classList.add("reduced-motion");
    return;
  }
  heroSection.classList.remove("reduced-motion");
  const startIdx = Object.prototype.hasOwnProperty.call(HERO_PAGE_START, page)
    ? HERO_PAGE_START[page]
    : 0;
  // Same playlist order always (1->2->3->2->repeat), but each page starts at a different point for visual page-change clarity.
  const samePage =
    HERO.page === (page || "") && HERO.started && HERO.a && HERO.a.dataset.src;
  HERO.page = page || "";
  if (samePage) {
    heroResumeActive();
    heroSchedule();
    heroPrimeNext();
    heroSave(false);
    return;
  }
  const token = ++HERO.navToken;
  heroStartAt(startIdx, token).catch(() => {
    if (token === HERO.navToken) heroStartAt(0, token);
  });
}
function heroUnmount() {
  heroParkForNoHero();
}
function heroMount() {
  heroMountOrResume();
}
A.watchStory = () => {
  modal({
    title: `${ic("play", 20)} Our story`,
    size: "lg",
    cls: "story-m",
    body: `<div class="story-v"><video id="story-v" src="${HERO_VIDEOS[0].src}" poster="${HERO_IMG}" controls autoplay playsinline preload="metadata"></video><div class="story-miss" id="story-miss" hidden><img src="${HERO_IMG}" alt=""><div><b>The story video is not available yet</b><p>The hero video could not be loaded.</p></div></div></div><p class="muted" style="margin-top:12px">Pharma Smart - The future of intelligent pharmacy management.</p>`,
    foot: '<button class="btn primary" onclick="closeModal()">Close</button>',
  });
  const v = $("#story-v");
  if (v)
    v.addEventListener("error", () => {
      v.hidden = true;
      const m = $("#story-miss");
      if (m) m.hidden = false;
    });
};

/* ---------- page renderer ---------- */
function renderPublic(page, sub = []) {
  const L = $("#landing"),
    R = {
      home: pgHome,
      about: pgAbout,
      services: pgServices,
      find: pgFind,
      safety: pgSafety,
      news: pgNews,
      contact: pgContact,
    };
  if (!R[page]) page = "home";
  heroDetachForNav();
  SHELF.auto = false;
  clearInterval(SHELF.timer);
  SHELF.sel = null;
  L.innerHTML =
    pubHeader(page, false) +
    `<main id="pb-main" tabindex="-1" class="pb-main">${R[page](sub)}</main>` +
    pubFooter();
  document.title =
    (page === "home" ? "" : PB_TITLES[page] + " - ") +
    "PHARMA SMART" +
    (page === "home" ? " - " + PB_TITLES.home : "");
  window.scrollTo(0, 0);
  pbScroll();
  pbCartBadge();
  pbReveal();
  const mount = {
    home: homeMount,
    find: findMount,
    safety: safetyMount,
    contact: contactMount,
    news: newsMount,
  }[page];
  mount && mount(sub);
  heroMountOrResume(page);
  if (sub[0] && page === "about")
    setTimeout(() => {
      const e = document.getElementById(sub[0]);
      e &&
        window.scrollTo({
          top: e.getBoundingClientRect().top + scrollY - 90,
          behavior: "smooth",
        });
    }, 120);
}
function pbReveal() {
  const els = $$("#landing [data-rv]"),
    cnt = $$("#landing [data-count]"),
    done = () => {
      els.forEach((e) => e.classList.add("in"));
      cnt.forEach((e) => (e.textContent = fmt(+e.dataset.count)));
    };
  if (!("IntersectionObserver" in window) || reducedMotion()) return done();
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((en) => {
        if (!en.isIntersecting) return;
        const e = en.target;
        e.classList.add("in");
        if (e.dataset.count) {
          const to = +e.dataset.count,
            t0 = performance.now();
          (function f(t) {
            const k = Math.min((t - t0) / 1400, 1);
            e.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3))));
            if (k < 1) requestAnimationFrame(f);
          })(t0);
        }
        io.unobserve(e);
      }),
    { threshold: 0.18 },
  );
  els.forEach((e) => io.observe(e));
  cnt.forEach((e) => io.observe(e));
}
const phero = (
  eyebrow,
  title,
  sub,
  crumb,
  opts = {},
) => `<section class="pb-phero cinematic ${opts.compact ? "compact" : "full"}" style="--hero:url('${HERO_IMG}')">
  <div class="hero-slot" aria-hidden="true"></div>
  <div class="pb-hero-ov"></div><div class="pb-hero-grain" aria-hidden="true"></div>
  <div class="pb-wrap pb-phero-in"><nav class="pb-crumb" aria-label="Breadcrumb"><a href="#/">Home</a> ${ic("right", 13)} <span>${crumb}</span></nav><span class="eyebrow hero-eyebrow">${eyebrow}</span><h1>${title}</h1><p>${sub}</p></div>
  ${opts.compact ? "" : heroScrollHTML()}
</section>`;
const sectH = (eye, t, p) =>
  `<div class="pb-sh" data-rv><span class="eyebrow dark">${eye}</span><h2>${t}</h2>${p ? `<p>${p}</p>` : ""}</div>`;
const heroScrollHTML =
  () => `<button type="button" class="hero-scroll" aria-label="Scroll to the next section" onclick="A.heroScrollNext(this)">
  <span class="hs-label" aria-hidden="true">Scroll to explore</span>
  <span class="hs-track" aria-hidden="true"><span class="hs-beam"></span><span class="hs-chevron"></span></span>
</button>`;
A.heroScrollNext = (el) => {
  const hero =
    (el && el.closest(".pb-hero,.pb-phero")) ||
    document.querySelector("#landing .pb-hero, #landing .pb-phero");
  if (!hero) return;
  let next = hero.nextElementSibling;
  while (next && !(next.matches("section") && next.offsetHeight > 60))
    next = next.nextElementSibling;
  const smooth = reducedMotion() ? "auto" : "smooth";
  if (!next) {
    window.scrollBy({
      top: Math.round(window.innerHeight * 0.9),
      behavior: smooth,
    });
    return;
  }
  window.scrollTo({
    top: next.getBoundingClientRect().top + window.scrollY - 70,
    behavior: smooth,
  });
};

/* ---------- HOME ---------- */
function pgHome() {
  const rm = reducedMotion(),
    nSec = Object.keys(SECTIONS).length,
    nMod = NAV.length,
    nRole = Object.keys(ROLES).length,
    nCat = Object.keys(CATS).length;
  const vid = `<div class="hero-slot" aria-hidden="true"></div>`;
  const pillars = [
    [
      "search",
      "Find medicines quickly",
      "Pharmacists and employees locate any medicine in seconds - no walking the shelves.",
    ],
    [
      "chart",
      "Monitor the pharmacy",
      "Owners track inventory, sales and daily operations in real time.",
    ],
    [
      "cart",
      "Discover and order",
      "Customers browse available medicines and order them for collection.",
    ],
    [
      "sparkle",
      "Decide with intelligence",
      "Administrators act on live stock alerts, expiry warnings and analytical reports.",
    ],
  ];
  const wwd = [
    [
      "search",
      "Smart medicine discovery",
      "Search by name, brand, generic, category or barcode with instant autocomplete.",
      "#/services",
      "#0d9488",
    ],
    [
      "box",
      "3D shelf locator",
      "A rotating digital twin of the pharmacy wall lights up the exact rack, shelf and bin.",
      "#/services",
      "#2563eb",
    ],
    [
      "bell",
      "Stock & expiry alerts",
      "Low-stock warnings and a reorder assistant; expired stock is quarantined and never sold.",
      "#/services",
      "#f59e0b",
    ],
    [
      "shield",
      "Prescription safeguards",
      "Prescription-only medicines need verification by authorized pharmacy staff.",
      "#/safety",
      "#7c3aed",
    ],
    [
      "cart",
      "Online ordering",
      "Order from the customer store and collect at the pharmacy - no online payment.",
      "#/shop",
      "#0ea5e9",
    ],
    [
      "chart",
      "Sales & reports",
      "Daily, weekly and monthly reports calculated from every recorded transaction.",
      "#/services",
      "#16a34a",
    ],
  ];
  const stats = [
    [CATALOG.length, "medicines catalogued"],
    [nSec, "3D shelf sections"],
    [nMod, "working modules"],
    [nRole, "role-based accounts"],
    [nCat, "medicine categories"],
  ];
  const tour = ["Discover", "Locate", "Monitor", "Analyze", "Order"],
    news = newsData().slice(0, 3),
    cats = Object.entries(CATS);
  const mq = cats
    .map(
      ([k, c]) =>
        `<a href="#/find" onclick="S.pub.cat='${k}';S.pub.q='';S.pub.page=1"><i style="background:${c.color}"></i>${esc(c.name)}</a>`,
    )
    .join("");
  const tm = (k, n, r, img, ini) =>
    `<a class="tm" href="#/about/team"><span class="tmp"><img src="${img}" alt="${esc(n)}" onerror="this.style.display='none'"><b>${ini}</b></span><span><b>${n}</b><small>${r}</small></span></a>`;
  return `<section class="pb-hero cinematic" style="--hero:url('${HERO_IMG}')">${vid}<div class="pb-hero-ov"></div><div class="pb-hero-grain" aria-hidden="true"></div>
    <div class="pb-wrap pb-hero-in"><div class="pb-hero-t" data-rv><span class="eyebrow hero-eyebrow">PHARMA SMART</span><h1 class="hero-title"><span class="hero-line">THE FUTURE OF</span><span class="hero-line"><em>INTELLIGENT</em> PHARMACY</span><span class="hero-line">MANAGEMENT.</span></h1><p class="hero-sub">Discover medicines faster. Manage inventory smarter. Experience a new generation of connected pharmacy operations.</p>
      <div class="pb-hero-btns"><a class="btn hero-cta primary-hero lg" href="#/shop">${ic("store", 18)} EXPLORE SMART PHARMACY</a><a class="btn hero-cta secondary-hero lg" href="#/services">${ic("sparkle", 17)} DISCOVER OUR TECHNOLOGY</a></div></div></div>
    ${heroScrollHTML()}
  </section>
  <section class="pb-pillars"><div class="pb-wrap pb-pill-grid">${pillars.map((p, i) => `<div class="pb-pill" data-rv style="--d:${i * 90}ms"><i>${ic(p[0], 24)}</i><h3>${p[1]}</h3><p>${p[2]}</p></div>`).join("")}</div></section>
  <section class="pb-sec"><div class="pb-wrap">${sectH("What we do", "One platform for the whole pharmacy", "Six connected capabilities that turn a traditional pharmacy into an intelligent, digitally managed one.")}<div class="pb-cards3">${wwd.map((c, i) => `<a class="pb-card" href="${c[3]}" data-rv style="--d:${i * 70}ms;--c:${c[4]}"><i>${ic(c[0], 26)}</i><h3>${c[1]}</h3><p>${c[2]}</p><span>Learn more ${ic("right", 15)}</span></a>`).join("")}</div></div></section>
  <section class="pb-marq" aria-label="Medicine categories"><div class="pb-marq-t"><div>${mq}</div><div aria-hidden="true">${mq}</div></div></section>
  <section class="pb-sec alt"><div class="pb-wrap">${sectH("See it in action", "Real features, running on demo data", "These panels are rendered live from the same fictional data that powers the staff dashboard.")}
    <div class="tour" data-rv><div class="tour-tabs" role="tablist">${tour.map((t, i) => `<button role="tab" aria-selected="${i === S.pub.tour}" class="${i === S.pub.tour ? "on" : ""}" onclick="A.tourTab(${i})">${ic(["search", "box", "bell", "chart", "cart"][i], 17)} ${t}</button>`).join("")}</div><div class="tour-body" id="tour-body"></div></div></div></section>
  <section class="pb-stats"><div class="pb-wrap pb-stat-grid">${stats.map((s) => `<div class="pb-stat" data-rv><b data-count="${s[0]}">0</b><span>${s[1]}</span></div>`).join("")}</div></section>
  <section class="pb-sec"><div class="pb-wrap">${sectH("Latest news", "Project updates", "Short notes on what the Pharma Smart prototype can do.")}<div class="pb-cards3">${news.map((n, i) => newsCard(n, i)).join("")}</div><div class="center" style="margin-top:28px"><a class="btn ghost" href="#/news">All news ${ic("right", 15)}</a></div></div></section>
  <section class="pb-sec alt"><div class="pb-wrap pb-teamprev"><div data-rv>${sectH("The people behind it", "Meet the Innovation Team", "Pharma Smart is led and presented by Fetra Oumer, with technical collaboration from Lencho Taye.")}<a class="btn primary" href="#/about/team">Meet the team ${ic("right", 15)}</a></div><div class="tm-row" data-rv>${tm("fetra", "Fetra Oumer", "Lead Presenter &amp; Project Lead", TEAM_PHOTOS.fetra, "FO")}${tm("lencho", "Lencho Taye", "Computer Science Student (ASTU) / Software Development Assistant &amp; Technical Collaborator", TEAM_PHOTOS.lencho, "LT")}</div></div></section>
  <section class="pb-cta"><div class="pb-wrap" data-rv><h2>Ready to see the smart pharmacy?</h2><p>Take the guided 8-step tour — search, locate, sell, get alerted, report and order — in about two minutes.</p><div class="pb-hero-btns" style="justify-content:center"><button class="btn teal lg" onclick="Demo.start()">${ic("play", 18)} EXPLORE THE SMART PHARMACY</button><a class="btn ghost-w lg" href="#/shop">${ic("store", 17)} Visit the online store</a></div></div></section>`;
}
function homeMount() {
  A.tourTab(S.pub.tour);
}
A.homeSearch = (e) => {
  e.preventDefault();
  const v = $("#hs-q").value.trim();
  if ($("#hs-sug .on-row")) return false;
  S.pub.q = v;
  S.pub.cat = "";
  S.pub.page = 1;
  S.pub.sel = null;
  location.hash = "#/find";
  return false;
};

/* ---- product tour (real components, live data) ---- */
function tourPane(i) {
  const pcm = PCM();
  if (i === 0) {
    const ex = ["Paracetamol 500mg", "Cetirizine 10mg", "Amoxicillin 500mg"]
      .map((n) => DB.meds.find((m) => m.name === n))
      .filter(Boolean);
    return `<div class="tour-g"><div><div class="mock-sb">${ic("search", 18)}<span>paracet<i></i></span></div><div class="mock-res">${ex
      .map((m, k) => {
        const st = stockStatus(m),
          q = sellable(m);
        return `<div class="mr ${k === 0 ? "on" : ""}">${medImg(m, 42)}<div><b>${esc(m.name)}</b><small>${esc(m.brand)} · ${esc(catName(m))}</small></div><span class="badge ${STATUS[st].cls}">${q > 0 ? q + " in stock" : STATUS[st].label}</span></div>`;
      })
      .join(
        "",
      )}</div><p class="tour-c"><b>Smart search</b> understands partial names, brands, generics, categories and typos — and shows stock and shelf position instantly.</p></div><div class="spot">${medImg(pcm, 130)}<div><span class="badge ${STATUS[stockStatus(pcm)].cls}">${STATUS[stockStatus(pcm)].label}</span><h4>${esc(pcm.name)}</h4><p class="muted">${esc(pcm.brand)} · ${money(pcm.price)} per ${esc(pcm.unit)}</p>${locCrumbs(pcm.loc)}${miniLoc(pcm.loc, "md")}</div></div></div>`;
  }
  if (i === 1)
    return `<div class="tour-g one"><div class="stage pub" id="stage"><div class="world" id="world"></div><div class="stage-ov tl"><span class="chip">${ic("move", 13)} drag to rotate · Ctrl+scroll to zoom</span></div><div class="stage-ov tr"><div class="camtools"><button onclick="A.cam('in')" aria-label="Zoom in">${ic("zin", 17)}</button><button onclick="A.cam('out')" aria-label="Zoom out">${ic("zout", 17)}</button><button onclick="A.cam('left')" aria-label="Rotate left">${ic("left", 17)}</button><button onclick="A.cam('right')" aria-label="Rotate right">${ic("right", 17)}</button><button class="rs" onclick="tourStage()">${ic("refresh", 15)} Reset</button></div></div></div><p class="tour-c"><b>3D shelf locator</b> — ${esc(pcm.name)} sits in ${locStr(pcm.loc)}. The rack, shelf level and box glow so nobody has to search.</p></div>`;
  if (i === 2) {
    const ok =
        (DB.meds.filter((m) => stockStatus(m) === "ok").length /
          DB.meds.length) *
        100,
      bad = DB.meds
        .filter((m) => stockStatus(m) !== "ok")
        .sort((a, b) => sellable(a) / a.min - sellable(b) / b.min)
        .slice(0, 3),
      bul = DB.meds
        .filter((m) => m.min > 0)
        .map((m) => ({ m, q: sellable(m) }))
        .filter((x) => x.q > 0)
        .sort((a, b) => a.q / a.m.min - b.q / b.m.min)
        .slice(0, 6);
    return `<div class="tour-g"><div class="center">${gauge({ pct: ok, label: "Inventory health", sub: `${DB.meds.filter((m) => stockStatus(m) === "ok").length} of ${DB.meds.length} medicines healthy`, color: ok > 80 ? "#16a34a" : "#f59e0b", size: 230 })}</div><div>${stockBullets(bul)}<div class="alist" style="margin-top:14px">${bad
      .map((m) => {
        const st = stockStatus(m);
        return `<div class="al ${STATUS[st].cls}"><i>${ic("alert", 16)}</i><div><b>${esc(m.name)}</b><small>${esc(alertText(m, st))}</small></div></div>`;
      })
      .join("")}</div></div></div>`;
  }
  if (i === 3) {
    const t0 = T0().getTime(),
      d = dayAgg(t0 - 13 * DAY, t0 + DAY),
      cr = {};
    txsBetween(t0 - 29 * DAY, t0 + DAY).forEach((t) =>
      t.items.forEach((it) => {
        const m = medById(it[0]);
        if (m) cr[m.cat] = (cr[m.cat] || 0) + it[1] * it[2];
      }),
    );
    const cd = Object.entries(cr)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([c, v]) => ({ l: CATS[c].name, v, color: CATS[c].color }));
    return `<div class="tour-g"><div><h5 class="tour-h">Revenue — last 14 days (ETB, fictional)</h5>${areaChart({ pts: d.map((x) => ({ l: lbl(x.t), v: x.rev, tip: dayTip(x) })), h: 230 })}</div><div><h5 class="tour-h">Revenue by category — 30 days</h5><div class="donut-row">${donut({ data: cd, center: [short(sum(cd, (x) => x.v)), "ETB"], size: 170 })}${legend(cd, (v) => short(v))}</div></div></div>`;
  }
  const ps = DB.meds.filter(
    (m) =>
      pubOK(m) &&
      sellable(m) > 20 &&
      ["Paracetamol 500mg", "Vitamin C 500mg", "Cetirizine 10mg"].includes(
        m.name,
      ),
  );
  return `<div class="tour-g one"><div class="pgrid tour-p">${ps.map((m) => `<article class="pcard"><div class="pc-img">${medImg(m, 96)}</div><div class="pc-b"><small class="muted">${esc(catName(m))}</small><h4>${esc(m.name)}</h4><p>${esc(m.desc || "")}</p><div class="pc-f"><b>${money(m.price)}</b><button class="btn primary sm" onclick="A.pubAdd('${m.id}')">${ic("cart", 14)} Add to cart</button></div></div></article>`).join("")}</div><p class="tour-c"><b>Online store</b> — customers order for collection; prescription items are verified by a pharmacist. No online payment.</p></div>`;
}
function tourStage() {
  const m = PCM();
  SHELF.sel = m.id;
  SHELF.sec = m.loc.sec;
  SHELF.mode = "cat";
  buildScene();
  resetCam(false);
  focusCam(m, false);
  SHELF.cam.ry = -22;
  applyCam(false);
  bindStage();
  SHELF.auto = !reducedMotion();
}
A.tourTab = (i) => {
  S.pub.tour = i;
  SHELF.auto = false;
  const b = $("#tour-body");
  if (!b) return;
  b.innerHTML = `<div class="tour-pane">${tourPane(i)}</div>`;
  $$(".tour-tabs button").forEach((x, k) => {
    x.classList.toggle("on", k === i);
    x.setAttribute("aria-selected", k === i);
  });
  if (i === 1) tourStage();
};
A.pubAdd = (id) => {
  const m = medById(id),
    q = sellable(m);
  if (q <= 0) return toast(`<b>${esc(m.name)}</b> is out of stock.`, "err");
  shopCartLoad();
  const e = SHOP.cart.find((x) => x.id === id);
  if (e) {
    if (e.qty >= q) return toast(`Only ${q} available.`, "warn");
    e.qty++;
  } else SHOP.cart.push({ id, qty: 1 });
  shopCartSave();
  pbCartBadge();
  toast(
    `<b>${esc(m.name)}</b> added to your cart. <a class="link" href="#/shop">Open the store →</a>`,
    "ok",
  );
};
/* =====================================================================
   PUBLIC PAGES  ·  About · Services · Find a Medicine · Safety Guide · News · Contact
   Content uses only facts that exist in this project — no invented partners, awards or statistics.
   ===================================================================== */

/* ---------- NEWS ---------- */
function newsData() {
  const nSec = Object.keys(SECTIONS).length,
    nCat = Object.keys(CATS).length,
    slots = nSec * 4 * 5 * 6 * 2,
    nMod = NAV.length,
    nRole = Object.keys(ROLES).length;
  return [
    {
      id: "exhibition",
      tag: "Exhibition",
      icon: "award",
      c: "#0d9488",
      title:
        "Pharma Smart is ready for the Harambee University innovation exhibition",
      excerpt: `A complete, working smart-pharmacy prototype with ${nMod} modules and ${nRole} role-based demo accounts.`,
      body: [
        `Pharma Smart is an intelligent pharmacy management, medicine discovery, inventory monitoring and digital ordering platform, built for the Harambee University innovation exhibition.`,
        `The project is led and presented by Fetra Oumer, Lead Presenter and Project Lead, with technical collaboration from Lencho Taye, a Computer Science student at Adama Science and Technology University (ASTU) who supports the development as an individual collaborator.`,
        `The prototype includes ${nMod} working modules and ${nRole} demo accounts — Administrator, Pharmacist, Inventory Manager and Cashier — so judges can see how each role works. Everything runs in the browser on fictional demonstration data.`,
      ],
    },
    {
      id: "shelf",
      tag: "Feature",
      icon: "box",
      c: "#2563eb",
      title: "A 3D pharmacy shelf that shows exactly where a medicine sits",
      excerpt: `${nSec} wall sections, ${slots.toLocaleString("en-US")} storage positions — and one search to find any of them.`,
      body: [
        `Instead of walking around searching every shelf, the pharmacist types the medicine name. The interactive 3D shelf then rotates to the right wall unit and highlights the exact rack, shelf level, column and bin.`,
        `The pharmacy is modelled as ${nSec} sections (A–${String.fromCharCode(64 + nSec)}), each with 4 racks, 5 shelf levels, 6 columns and 2 bins — ${slots.toLocaleString("en-US")} storage positions in total. You can rotate, zoom, pan and click any box, and there is also a floor map for new employees.`,
        `Try it yourself: search for Paracetamol 500mg on the Find a Medicine page and open the 3D locator.`,
      ],
    },
    {
      id: "catalogue",
      tag: "Product",
      icon: "pill",
      c: "#7c3aed",
      title: `The medicine catalogue reaches ${CATALOG.length} products`,
      excerpt: `Built from the Ethiopia Drugs A–Z list and extended with common everyday medicines.`,
      body: [
        `The catalogue starts with the 222 medicines of the Ethiopia Drugs A–Z list and adds ${CATALOG.length - 222} more — everyday medicines, common strengths and brands, vitamins, herbal products and medical supplies — for ${CATALOG.length} products in ${nCat} categories.`,
        `Every product has its form, strength, price, stock, expiry, shelf location and reference information such as its drug class, indications, common side effects and cautions. All prices, stock levels and sales are fictional demonstration data.`,
      ],
    },
    {
      id: "expiry",
      tag: "Safety",
      icon: "clock",
      c: "#dc2626",
      title: "Expired medicines can never be sold through Pharma Smart",
      excerpt:
        "Every batch is classified automatically and expired stock is quarantined.",
      body: [
        `Pharmacies can lose money — and put people at risk — when medicines expire unnoticed. Pharma Smart classifies every batch as Expired, expiring within 7, 30 or 90 days, or Safe.`,
        `Expired stock is automatically quarantined: the system blocks it from any sale and shows the inventory value at risk, so it can be reviewed and written off. Expired stock also cannot be registered as sellable during a delivery.`,
      ],
    },
    {
      id: "store",
      tag: "Feature",
      icon: "store",
      c: "#0ea5e9",
      title: "Order online, collect at the pharmacy",
      excerpt:
        "A customer store that feeds orders straight into the pharmacy dashboard — with no online payment.",
      body: [
        `The customer store works like a modern online pharmacy: browse available medicines, check price and availability, add to a cart and submit an order for collection.`,
        `It is a prototype, so there is no payment processing. Prescription-only medicines need verification by authorized pharmacy staff before an order can be confirmed, and controlled or hospital-use medicines are not sold online at all.`,
        `Orders appear instantly in the staff Medicine Ordering board, where they move from Pending to Confirmed, Preparing, Ready for collection and Completed.`,
      ],
    },
    {
      id: "tour",
      tag: "Exhibition",
      icon: "play",
      c: "#f59e0b",
      title: "Take the guided tour: eight steps from search to order",
      excerpt:
        "An interactive walkthrough that drives the real application — not a video.",
      body: [
        `“Explore the Smart Pharmacy” launches a guided demonstration of the real application: search for Paracetamol 500mg, see its image, price and exact shelf location, highlight it on the 3D shelf, register a sale of 5 units, watch the stock fall, receive the low-stock alert, open the daily report and place an online order.`,
        `A Reset button restores the original demo data so the demonstration can be repeated as often as needed.`,
      ],
    },
    {
      id: "safety-guide",
      tag: "Safety",
      icon: "shield",
      c: "#16a34a",
      title: "New: a general medicine Safety Guide",
      excerpt:
        "Plain-language tips on labels, expiry dates, storage, antibiotics and asking a pharmacist.",
      body: [
        `The new Safety Guide collects general good-practice tips: reading medicine labels, checking expiry dates, storing medicines properly, understanding why antibiotics are prescription medicines, and when to ask a pharmacist.`,
        `It is general information only — it gives no diagnosis and no dosing advice. For any question about your own health or medicines, speak to a pharmacist or doctor.`,
      ],
    },
  ];
}
function newsCard(n, i) {
  return `<a class="pb-card news" href="#/news/${n.id}" data-rv style="--d:${i * 70}ms;--c:${n.c}"><i>${ic(n.icon, 26)}</i><span class="ntag">${n.tag}</span><h3>${esc(n.title)}</h3><p>${esc(n.excerpt)}</p><span>Read more ${ic("right", 15)}</span></a>`;
}
function pgNews(sub) {
  const all = newsData(),
    art = all.find((n) => n.id === sub[0]);
  if (art) {
    const rel = all.filter((n) => n.id !== art.id).slice(0, 3);
    const hero = `<section class="pb-phero cinematic full art" style="--hero:url('${HERO_IMG}')">
  <div class="pb-vid-wrap" aria-hidden="true">
    <video class="pb-vid hero-auto on" data-hero-slot="0" poster="${HERO_IMG}" muted playsinline webkit-playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>
    <video class="pb-vid hero-auto" data-hero-slot="1" poster="${HERO_IMG}" muted playsinline webkit-playsinline preload="metadata" aria-hidden="true" tabindex="-1"></video>
  </div>
  <div class="pb-hero-ov"></div><div class="pb-hero-grain" aria-hidden="true"></div>
  <div class="pb-wrap pb-phero-in"><nav class="pb-crumb" aria-label="Breadcrumb"><a href="#/">Home</a> ${ic("right", 13)} <a href="#/news">News</a> ${ic("right", 13)} <span>${esc(art.tag)}</span></nav><span class="eyebrow hero-eyebrow">${art.tag} - Project update</span><h1>${esc(art.title)}</h1></div>
  ${heroScrollHTML()}
</section>`;
    return (
      hero +
      `<section class="pb-sec"><div class="pb-wrap pb-article"><article data-rv>${art.body.map((p) => `<p>${esc(p)}</p>`).join("")}<div class="callout blue">${ic("info", 18)}<div>All figures and data in this update refer to the Pharma Smart exhibition prototype and its fictional demonstration data.</div></div><a class="btn ghost" href="#/news">${ic("left", 15)} Back to news</a></article><aside><h4>More updates</h4>${rel.map((n) => `<a class="rel" href="#/news/${n.id}"><i style="background:${n.c}">${ic(n.icon, 18)}</i><span><b>${esc(n.title)}</b><small>${n.tag}</small></span></a>`).join("")}</aside></div></section>`
    );
  }
  const tags = ["All", ...uniq(all.map((n) => n.tag))];
  return (
    phero(
      "News",
      "Project updates",
      "Short notes on what the Pharma Smart exhibition prototype can do.",
      "News",
    ) +
    `<section class="pb-sec"><div class="pb-wrap"><div class="pb-chips" role="group" aria-label="Filter news">${tags.map((t) => `<button class="${(S.pub.news || "All") === t ? "on" : ""}" onclick="A.newsFilter('${t}')">${t}</button>`).join("")}</div><div class="pb-cards3" id="news-list"></div></div></section>`
  );
}
A.newsFilter = (t) => {
  S.pub.news = t === "All" ? "" : t;
  $$(".pb-chips button").forEach((b) =>
    b.classList.toggle("on", b.textContent === t),
  );
  newsMount();
};
function newsMount(sub) {
  const l = $("#news-list");
  if (!l) return;
  l.innerHTML = newsData()
    .filter((n) => !S.pub.news || n.tag === S.pub.news)
    .map((n, i) => newsCard(n, i))
    .join("");
  pbReveal();
}

/* ---------- ABOUT ---------- */
function pgAbout() {
  const nMod = NAV.length,
    nRole = Object.keys(ROLES).length,
    nSec = Object.keys(SECTIONS).length;
  const problems = [
    [
      "search",
      "Searching shelf by shelf",
      "In a pharmacy with hundreds or thousands of medicines, staff lose time walking around looking for a single product.",
    ],
    [
      "bell",
      "Stock-outs that go unnoticed",
      "Without continuous monitoring, a medicine can run out before anyone prepares a new order.",
    ],
    [
      "clock",
      "Medicines that expire unseen",
      "Expired stock costs money and must never reach a customer.",
    ],
    [
      "chart",
      "Decisions without data",
      "Owners need to know what sells, what is running low and what needs replenishing — from real records.",
    ],
  ];
  const mile = [
    [
      "The idea",
      "Replace walking the shelves with instant, visual medicine discovery.",
    ],
    [
      "The catalogue",
      `Start from the Ethiopia Drugs A–Z list (222 medicines) and extend it to ${CATALOG.length} products.`,
    ],
    [
      "The platform",
      `Build ${nMod} working modules, ${nRole} role-based accounts, a ${nSec}-section 3D shelf and safety safeguards.`,
    ],
    [
      "The exhibition",
      "Present a guided, interactive 8-step demonstration at Harambee University.",
    ],
  ];
  return (
    phero(
      "About Pharma Smart",
      "Smarter pharmacies, built step by step",
      "An intelligent pharmacy management, medicine discovery, inventory monitoring and digital ordering platform.",
      "About",
    ) +
    `<section class="pb-sec" id="story"><div class="pb-wrap pb-two">${`<div data-rv>${sectH("Our Story", "From a simple question to a smart pharmacy", "")}<p class="lead2">Pharma Smart began with a simple question: what if a pharmacist could type a medicine name and instantly see its picture, stock, price and exactly where it sits — instead of searching every shelf?</p><p class="lead2">The project was developed for the Harambee University innovation exhibition to show how technology can transform a traditional pharmacy into an intelligent, efficient, digitally managed environment. It is a prototype: every name, price, stock level and transaction in it is fictional demonstration data.</p><div class="pb-btns"><button class="btn primary" onclick="Demo.start()">${ic("play", 16)} Explore the Smart Pharmacy</button><button class="btn ghost" onclick="A.watchStory()">${ic("play", 16)} Watch our story</button></div></div>`}<div class="tl" data-rv>${mile.map((m, i) => `<div><i>${i + 1}</i><div><h4>${m[0]}</h4><p>${m[1]}</p></div></div>`).join("")}</div></div></section>
  <section class="pb-sec alt"><div class="pb-wrap">${sectH("The problem we solve", "Everyday pharmacy friction", "Four problems the platform is designed around.")}<div class="pb-cards4">${problems.map((p, i) => `<div class="pb-card flat" data-rv style="--d:${i * 70}ms;--c:#0d9488"><i>${ic(p[0], 24)}</i><h3>${p[1]}</h3><p>${p[2]}</p></div>`).join("")}</div></div></section>
  <section class="pb-sec" id="vision"><div class="pb-wrap">${sectH("Vision and Mission", "Where we are heading — and how", "")}<div class="vm"><div class="vm-c v" data-rv><i>${ic("eye", 28)}</i><h3>Our Vision</h3><p>To transform traditional pharmacies into modern, digitally connected and intelligently managed environments — where finding a medicine, managing stock and serving customers are fast, safe and effortless.</p></div><div class="vm-c m" data-rv style="--d:90ms"><i>${ic("target", 28)}</i><h3>Our Mission</h3><ul><li>Help pharmacists and employees find medicines quickly.</li><li>Help pharmacy owners monitor inventory, sales and operations.</li><li>Help customers discover and order available medicines.</li><li>Help administrators decide with real-time inventory intelligence and reports.</li></ul></div></div>
    <div class="values">${[
      [
        "shield",
        "Safety first",
        "Expired stock is quarantined and prescription medicines need pharmacist verification.",
      ],
      [
        "lock",
        "Privacy by design",
        "Customer records hold only name, phone and purchase history — no medical records.",
      ],
      [
        "info",
        "Honest about what it is",
        "A prototype with fictional data — not a certified dispensing system.",
      ],
      [
        "users",
        "Built for every role",
        "Administrators, pharmacists, inventory managers and cashiers each get the right tools.",
      ],
    ]
      .map(
        (v, i) =>
          `<div data-rv style="--d:${i * 60}ms"><i>${ic(v[0], 20)}</i><b>${v[1]}</b><span>${v[2]}</span></div>`,
      )
      .join("")}</div></div></section>
  <section class="pb-sec alt" id="team"><div class="pb-wrap">${sectH("The people behind the project", "Meet the Innovation Team", "Pharma Smart was designed and presented for the Harambee University innovation exhibition.")}<div data-rv>${teamHTML()}</div><p class="disclaimer" style="max-width:1000px;margin:26px auto 0">${ic("info", 14)} ASTU is listed only as Lencho Taye’s university affiliation. He collaborates as an individual technical collaborator — there is no official ASTU endorsement or institutional partnership.</p></div></section>
  <section class="pb-cta"><div class="pb-wrap" data-rv><h2>See it for yourself</h2><p>Search a medicine, find it on the 3D shelf, or take the guided tour.</p><div class="pb-hero-btns" style="justify-content:center"><a class="btn teal lg" href="#/find">${ic("search", 18)} Find a medicine</a><button class="btn ghost-w lg" onclick="Demo.start()">${ic("play", 17)} Explore the Smart Pharmacy</button></div></div></section>`
  );
}

/* ---------- SERVICES ---------- */
function pgServices() {
  const sv = [
    [
      "search",
      "Medicine search",
      "#0d9488",
      "Find any medicine in seconds.",
      [
        "Search by name, brand, generic, category, code or barcode",
        "Autocomplete with typo tolerance",
        "Image, price, stock, expiry and exact shelf location",
        "Filters for availability, category, brand, price and expiry",
      ],
      ["#/find", "Find a medicine"],
    ],
    [
      "box",
      "3D shelf locator",
      "#2563eb",
      "See exactly where it sits.",
      [
        "Interactive 3D model of the pharmacy wall",
        "Rack, shelf level, column and bin highlighted",
        "Rotate, zoom, pan and click any box",
        "Floor map and shelf directory for new employees",
      ],
      ["#/find", "Try the locator"],
    ],
    [
      "bell",
      "Stock & expiry alerts",
      "#f59e0b",
      "Never run out, never sell expired.",
      [
        "Live low-stock, critical and out-of-stock alerts",
        "Smart reorder assistant based on recent sales",
        "Expired, 7-, 30- and 90-day expiry monitoring",
        "Expired stock quarantined and blocked from sale",
      ],
      ["#/news/expiry", "Read more"],
    ],
    [
      "shield",
      "Prescription check",
      "#7c3aed",
      "A safer dispensing workflow.",
      [
        "Prescription-only items flagged on every screen",
        "Pharmacist verification required before dispensing",
        "Controlled medicines never sold online",
        "Role-based access and a full audit log",
      ],
      ["#/safety", "Safety guide"],
    ],
    [
      "cart",
      "Online ordering for collection",
      "#0ea5e9",
      "Order now, collect at the pharmacy.",
      [
        "Browse available medicines with live stock",
        "Cart, checkout and order tracking",
        "Orders flow into the staff dashboard",
        "No online payment in this prototype",
      ],
      ["#/shop", "Visit the store"],
    ],
    [
      "chart",
      "Sales & reports",
      "#16a34a",
      "Decisions from real records.",
      [
        "Sales, receipts and transaction history",
        "Daily, weekly and monthly reports with charts",
        "Top sellers, demand trends and inventory flow",
        "CSV export and printable reports",
      ],
      ["javascript:Demo.start()", "See it in the demo"],
    ],
  ];
  const steps = [
    ["search", "Search", "Type a few letters of any medicine."],
    ["pin", "Locate", "See the image and exact shelf position."],
    [
      "receipt",
      "Dispense & record",
      "Register the sale; stock updates automatically.",
    ],
    ["bell", "Monitor & report", "Alerts and reports update in real time."],
  ];
  return (
    phero(
      "Services",
      "Everything a smart pharmacy needs",
      "Six connected services, one platform — from the shelf to the customer to the report.",
      "Services",
    ) +
    `<section class="pb-sec"><div class="pb-wrap"><div class="svc">${sv.map((s, i) => `<article class="svc-c" data-rv style="--c:${s[2]};--d:${(i % 2) * 80}ms"><div class="svc-h"><i>${ic(s[0], 28)}</i><div><h3>${s[1]}</h3><p>${s[3]}</p></div></div><ul>${s[4].map((x) => `<li>${ic("check", 15)} ${x}</li>`).join("")}</ul><a class="btn ghost sm" href="${s[5][0]}">${s[5][1]} ${ic("right", 14)}</a></article>`).join("")}</div></div></section>
  <section class="pb-sec alt"><div class="pb-wrap">${sectH("How it works", "From question to answer in four steps", "")}<div class="steps4">${steps.map((s, i) => `<div data-rv style="--d:${i * 90}ms"><span>${i + 1}</span><i>${ic(s[0], 24)}</i><h4>${s[1]}</h4><p>${s[2]}</p></div>`).join("")}</div></div></section>
  <section class="pb-sec"><div class="pb-wrap">${sectH("Built for every role", "Four accounts, four views", "Role-based access shows each person exactly what they need.")}<div class="pb-cards4">${Object.values(
    ROLES,
  )
    .map(
      (r, i) =>
        `<div class="pb-card flat" data-rv style="--d:${i * 70}ms;--c:${["#2563eb", "#0d9488", "#7c3aed", "#ea580c"][i]}"><i>${ic(["shield", "pill", "package", "receipt"][i], 24)}</i><h3>${r.label}</h3><p>${r.desc}.</p><small class="muted">${r.pages.length} modules</small></div>`,
    )
    .join(
      "",
    )}</div><div class="center" style="margin-top:26px"><button class="btn primary lg" onclick="A.pbAuth()">${ic("lock", 17)} Staff Login</button></div></div></section>`
  );
}

/* ---------- FIND A MEDICINE (public search) ---------- */
function pubList() {
  const f = S.pub;
  let l = searchMeds(f.q, {
    cat: f.cat,
    avail: f.avail,
    rx: f.rx,
    min: f.min,
    max: f.max,
  }).filter((r) => pubOK(r.m));
  const so = {
    name: (a, b) => a.m.name.localeCompare(b.m.name),
    pa: (a, b) => a.m.price - b.m.price,
    pd: (a, b) => b.m.price - a.m.price,
    sh: (a, b) => sellable(b.m) - sellable(a.m),
  };
  if (f.sort !== "rel" || !f.q)
    l = l.slice().sort(so[f.sort === "rel" ? "name" : f.sort]);
  return l.map((r) => r.m);
}
function pgFind() {
  const f = S.pub,
    cats = uniq(DB.meds.filter(pubOK).map((m) => m.cat)).sort((a, b) =>
      CATS[a].name.localeCompare(CATS[b].name),
    );
  return (
    phero(
      "Find a Medicine",
      "Is it in stock — and where is it?",
      "Search the demo pharmacy. See the image, price, availability and exact shelf location. Controlled and hospital-only medicines are not listed.",
      "Find a Medicine",
      { compact: true },
    ) +
    `<section class="pb-sec tight"><div class="pb-wrap"><div class="pf-box"><div class="sugwrap big"><span class="si">${ic("search", 22)}</span><input id="pf-q" class="input xl" type="search" value="${esc(f.q)}" placeholder="Medicine name, brand, generic, category or code…" autocomplete="off" aria-label="Search medicines"><div class="sug" id="pf-sug"></div></div>
    <div class="filters"><div class="seg" role="group" aria-label="Availability">${[
      ["", "All"],
      ["in", "In stock"],
      ["out", "Out of stock"],
    ]
      .map(
        ([v, t]) =>
          `<button class="${f.avail === v ? "on" : ""}" onclick="A.pfSet('avail','${v}')">${t}</button>`,
      )
      .join("")}</div>
    <select class="select" aria-label="Category" onchange="A.pfSet('cat',this.value)"><option value="">All categories</option>${cats.map((c) => `<option value="${c}" ${f.cat === c ? "selected" : ""}>${esc(CATS[c].name)}</option>`).join("")}</select>
    <select class="select" aria-label="Prescription" onchange="A.pfSet('rx',this.value)"><option value="">Rx &amp; OTC</option><option value="otc" ${f.rx === "otc" ? "selected" : ""}>OTC only</option><option value="rx" ${f.rx === "rx" ? "selected" : ""}>Prescription only</option></select>
    <div class="price-f"><input class="input" type="number" min="0" placeholder="Min ETB" value="${esc(f.min)}" aria-label="Minimum price" oninput="A.pfPrice('min',this.value)"><span>–</span><input class="input" type="number" min="0" placeholder="Max ETB" value="${esc(f.max)}" aria-label="Maximum price" oninput="A.pfPrice('max',this.value)"></div>
    <select class="select" aria-label="Sort" onchange="A.pfSet('sort',this.value)">${[
      ["rel", "Sort: relevance"],
      ["name", "Name A–Z"],
      ["pa", "Price low → high"],
      ["pd", "Price high → low"],
      ["sh", "Most in stock"],
    ]
      .map(
        ([v, t]) =>
          `<option value="${v}" ${f.sort === v ? "selected" : ""}>${t}</option>`,
      )
      .join(
        "",
      )}</select><button class="btn ghost sm" onclick="A.pfReset()">Reset</button></div>
    <div class="pf-cats">${cats
      .slice(0, 14)
      .map(
        (c) =>
          `<button class="${f.cat === c ? "on" : ""}" onclick="A.pfSet('cat','${f.cat === c ? "" : c}')"><i style="background:${catColor(c)}"></i>${esc(CATS[c].name)}</button>`,
      )
      .join("")}</div></div>
    <div id="pf-res" aria-live="polite"></div>
    <p class="disclaimer">${ic("info", 14)} Stock and prices are fictional demonstration data. Information on this page is general and is not medical advice — ask a pharmacist about your medicines.</p></div></section>`
  );
}
A.pfSet = (k, v) => {
  S.pub[k] = v;
  S.pub.page = 1;
  const y = scrollY;
  renderPublic("find", []);
  window.scrollTo(0, y);
};
A.pfReset = () => {
  S.pub = {
    ...S.pub,
    q: "",
    cat: "",
    avail: "",
    rx: "",
    sort: "rel",
    min: "",
    max: "",
    page: 1,
  };
  const y = scrollY;
  renderPublic("find", []);
  window.scrollTo(0, y);
};
A.pfPrice = debounce((k, v) => {
  S.pub[k] = v;
  S.pub.page = 1;
  pfDraw();
}, 250);
A.pfMore = () => {
  S.pub.page++;
  pfDraw();
};
function pfDraw() {
  const el = $("#pf-res");
  if (!el) return;
  const t = performance.now(),
    l = pubList(),
    n = S.pub.page * 18,
    ms = (performance.now() - t).toFixed(1);
  el.innerHTML = `<div class="res-h"><b>${fmt(l.length)} result${l.length === 1 ? "" : "s"}</b><span class="muted">in ${ms} ms${S.pub.q ? " for “" + esc(S.pub.q) + "”" : ""}</span></div><div class="pf-grid">${
    l
      .slice(0, n)
      .map((m) => {
        const st = stockStatus(m),
          q = sellable(m);
        return `<article class="pfc"><div class="pfc-top"><button class="pfc-img" onclick="A.pubMed('${m.id}')" aria-label="Details of ${esc(m.name)}">${medImg(m, 84)}</button><div><span class="badge ${STATUS[st].cls}">${q > 0 ? (st === "ok" ? "In stock" : "Low stock") + " · " + q : "Out of stock"}</span>${m.rx ? ' <span class="badge rx">Prescription required</span>' : ""}<h4>${esc(m.name)}</h4><small>${esc(m.brand)} · ${esc(m.form)}</small></div></div><p>${esc(m.desc || m.ind || "")}</p><div class="pfc-loc">${ic("pin", 14)} <span>${locStr(m.loc)}</span></div><div class="pfc-f"><b>${money(m.price)}</b><div class="row-g"><button class="btn ghost sm" onclick="A.pubLocate('${m.id}')">${ic("box", 14)} 3D locate</button><button class="btn ghost sm" onclick="A.pubMed('${m.id}')">Details</button>${q > 0 ? `<button class="btn primary sm" onclick="A.pubAdd('${m.id}')" aria-label="Add ${esc(m.name)} to cart">${ic("cart", 14)}</button>` : ""}</div></div></article>`;
      })
      .join("") ||
    `<div class="empty">${ic("search", 34)}<b>No medicine found</b><p>Try a shorter name, the generic name, a brand or a category.</p><button class="btn ghost" onclick="A.pfReset()">Reset filters</button></div>`
  }</div>${l.length > n ? `<div class="center pad"><button class="btn ghost" onclick="A.pfMore()">Show more (${l.length - n} remaining)</button></div>` : ""}`;
}
function findMount() {
  const q = $("#pf-q");
  attachSuggest(
    q,
    $("#pf-sug"),
    (m) => {
      q.value = m.name;
      S.pub.q = m.name;
      S.pub.page = 1;
      pfDraw();
      A.pubMed(m.id);
    },
    { filter: pubOK, showLoc: true },
  );
  q.addEventListener(
    "input",
    debounce(() => {
      S.pub.q = q.value;
      S.pub.page = 1;
      pfDraw();
    }, 140),
  );
  pfDraw();
  if (S.pub.sel) {
    const id = S.pub.sel;
    S.pub.sel = null;
    setTimeout(() => A.pubMed(id), 250);
  }
}
A.pubMed = (id) => {
  const m = medById(id);
  if (!m || !pubOK(m)) return;
  const st = stockStatus(m),
    q = sellable(m),
    ne = nearestExpiry(m),
    row = (k, v) =>
      v && v !== "—"
        ? `<div class="info-row"><h5>${k}</h5><p>${esc(v)}</p></div>`
        : "";
  modal({
    title: esc(m.name),
    size: "lg",
    body: `<div class="pm"><div class="pm-l">${medImg(m, 150)}<span class="badge ${STATUS[st].cls} big">${q > 0 ? "Available · " + q : STATUS[st].label}</span>${m.rx ? '<span class="badge rx">Prescription required</span>' : '<span class="badge green-o">Over the counter</span>'}<b class="pm-p">${money(m.price)}</b><small class="muted">per ${esc(m.unit)}</small></div>
    <div class="pm-r"><p class="muted">${esc(m.brand)} · ${esc(m.generic || "")} · ${esc(m.form)} ${esc(m.strength || "")}</p><div class="sec-t">${ic("pin", 16)} Where to find it</div>${locCrumbs(m.loc)}<div style="margin:12px 0">${miniLoc(m.loc, "md")}</div><div class="dgrid"><div><small>Category</small><b>${esc(catName(m))}</b></div><div><small>Nearest expiry</small><b>${ne ? fdate(parseD(ne.exp)) : "—"}</b></div><div><small>Manufacturer</small><b>${esc(m.mfr)}</b></div><div><small>Barcode</small><b>${esc(m.barcode)}</b></div></div></div></div>
    <div class="sec-t">${ic("flask", 16)} General information</div><div class="info-grid">${row("Drug class / use", m.use)}${row("Indications", m.ind)}${row("Common side effects", m.se)}${row("Contraindications &amp; cautions", m.ci)}</div>
    <p class="disclaimer">${ic("info", 14)} General reference information only — not medical advice, a diagnosis or a dosing instruction. Ask a pharmacist before using any medicine.${m.rx ? " This is a prescription medicine: a pharmacist must verify a valid prescription." : ""}</p>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Close</button><button class="btn ghost" onclick="A.pubLocate('${m.id}')">${ic("box", 15)} Locate in 3D</button>${q > 0 ? `<button class="btn primary" onclick="A.pubAdd('${m.id}')">${ic("cart", 15)} Add to store cart</button>` : ""}`,
  });
};
A.pubLocate = (id) => {
  const m = medById(id);
  if (!m || !pubOK(m)) return;
  modal({
    title: `${ic("box", 20)} ${esc(m.name)} — 3D shelf locator`,
    size: "lg",
    cls: "loc-m",
    body: `<div class="stage pub" id="stage"><div class="world" id="world"></div><div class="stage-ov tl"><span class="chip">${ic("move", 13)} drag to rotate · Ctrl+scroll to zoom</span></div><div class="stage-ov tr"><div class="camtools"><button onclick="A.cam('in')" aria-label="Zoom in">${ic("zin", 17)}</button><button onclick="A.cam('out')" aria-label="Zoom out">${ic("zout", 17)}</button><button onclick="A.cam('left')" aria-label="Rotate left">${ic("left", 17)}</button><button onclick="A.cam('right')" aria-label="Rotate right">${ic("right", 17)}</button><button class="rs" onclick="focusCam(medById('${m.id}'),true)">${ic("target", 15)} Re-center</button></div></div></div><div class="pm-loc">${locCrumbs(m.loc)}<p class="muted">${esc(SECTIONS[m.loc.sec])} wall unit · the highlighted box is the exact position.</p></div>`,
    foot: '<button class="btn primary" onclick="closeModal()">Close</button>',
  });
  SHELF.sel = m.id;
  SHELF.sec = m.loc.sec;
  SHELF.mode = "cat";
  buildScene();
  resetCam(false);
  focusCam(m, false);
  bindStage();
  const obs = new MutationObserver(() => {
    if (!$("#modal")) {
      SHELF.sel = null;
      SHELF.auto = false;
      obs.disconnect();
    }
  });
  obs.observe($("#overlay-root"), { childList: true });
};

/* ---------- SAFETY GUIDE ---------- */
const LABEL = [
  {
    k: "name",
    s: "SAMPLE MEDICINE",
    t: "Name & active ingredient",
    x: 8,
    y: 6,
    w: 84,
    h: 16,
    a: "Tells you exactly which medicine this is. Brand and generic names can differ — the active ingredient is what matters when comparing products.",
    c: "Check it matches the medicine you were prescribed or asked a pharmacist for.",
  },
  {
    k: "strength",
    s: "500 mg · tablets · 10 tablets",
    t: "Strength & form",
    x: 8,
    y: 24,
    w: 84,
    h: 11,
    a: "Shows how much active ingredient is in each unit and whether it is a tablet, syrup, cream or injection.",
    c: "Similar names can have different strengths — read the number carefully.",
  },
  {
    k: "dir",
    s: "Directions: see leaflet or ask your pharmacist",
    t: "Directions",
    x: 8,
    y: 37,
    w: 84,
    h: 12,
    a: "Medicine labels carry directions for use. This guide does not give any — they come from the label, your prescriber or your pharmacist.",
    c: "If anything is unclear, ask a pharmacist before using the medicine.",
  },
  {
    k: "warn",
    s: "⚠ Warnings: read the leaflet before use. Keep out of reach of children.",
    t: "Warnings",
    x: 8,
    y: 51,
    w: 84,
    h: 17,
    a: "Lists cautions, who should not use the medicine, and what to avoid taking with it.",
    c: "Tell the pharmacist about allergies, pregnancy, other medicines and any health conditions.",
  },
  {
    k: "exp",
    s: "EXP 12/2028",
    t: "Expiry date (EXP)",
    x: 8,
    y: 70,
    w: 38,
    h: 11,
    a: "The date after which the medicine should not be used. Pharma Smart quarantines expired stock so it can never be sold.",
    c: "Never use or buy a medicine that is past its expiry date.",
  },
  {
    k: "lot",
    s: "LOT B26-05C41",
    t: "Batch / lot number",
    x: 50,
    y: 70,
    w: 42,
    h: 11,
    a: "Identifies the production batch. It helps pharmacies trace stock and act quickly if a batch is recalled.",
    c: "Keep the box or note the batch number if you need to report a problem.",
  },
  {
    k: "store",
    s: "Store as stated on the leaflet",
    t: "Storage",
    x: 8,
    y: 83,
    w: 50,
    h: 11,
    a: "Tells you how to keep the medicine. Heat, sunlight and moisture can damage some medicines; a few need a fridge.",
    c: "Store as the label says, and always out of reach of children.",
  },
  {
    k: "mfr",
    s: "Made by Sample Maker",
    t: "Manufacturer",
    x: 60,
    y: 83,
    w: 32,
    h: 11,
    a: "Names the company that made the medicine.",
    c: "Look for clear manufacturer details and intact, unopened packaging.",
  },
];
const SAFE_TIPS = [
  [
    "file",
    "Read the label first",
    [
      "Check the name, strength and form.",
      "Look at the expiry date and batch number.",
      "Read the warnings and storage instructions.",
      "Keep the original box and leaflet.",
    ],
  ],
  [
    "clock",
    "Check the expiry date",
    [
      "Do not use or buy medicines past their expiry date.",
      "Check the date again if a medicine has been at home for a while.",
      "Pharmacies should quarantine expired stock — as Pharma Smart does.",
    ],
  ],
  [
    "package",
    "Store medicines properly",
    [
      "Keep them in their original packaging.",
      "Avoid heat, direct sunlight and damp places unless the label says otherwise.",
      "Some medicines need a fridge — follow the label.",
      "Always keep medicines out of reach of children.",
    ],
  ],
  [
    "shield",
    "Antibiotics are prescription medicines",
    [
      "Antibiotics should only be used when prescribed by a qualified professional.",
      "Do not share antibiotics or keep leftovers for later.",
      "Follow the instructions your prescriber and pharmacist give you.",
    ],
  ],
  [
    "users",
    "Ask a pharmacist",
    [
      "Ask about allergies, pregnancy, children and other medicines you take.",
      "Ask what a medicine is for and what to watch out for.",
      "If you feel unwell or unsure, speak to a pharmacist or doctor.",
    ],
  ],
  [
    "lock",
    "Prescription-only medicines",
    [
      "They need a valid prescription checked by a pharmacist.",
      "Controlled medicines are never sold online by Pharma Smart.",
      "Never buy prescription medicines from unverified sources.",
    ],
  ],
];
const CHECK = [
  "I checked the medicine name and strength",
  "I checked the expiry date",
  "The packaging is sealed and undamaged",
  "I read the warnings on the label",
  "I know how it should be stored",
  "I asked the pharmacist if I was unsure",
];
function pgSafety() {
  return (
    phero(
      "Safety Guide",
      "Using medicines safely",
      "General good-practice tips for reading labels, checking expiry dates, storing medicines and knowing when to ask a pharmacist.",
      "Safety Guide",
    ) +
    `<section class="pb-sec tight"><div class="pb-wrap"><div class="callout amber big" data-rv>${ic("alert", 22)}<div><b>Not medical advice.</b> This guide is general information only. It does not diagnose, recommend treatment or give any dosing advice. For questions about your own health or medicines, speak to a pharmacist or doctor. In an emergency, contact your local emergency services.</div></div></div></section>
  <section class="pb-sec tight"><div class="pb-wrap">${sectH("Interactive", "How to read a medicine label", "Tap a part of the sample box to see what it tells you. (This is a generic example, not a real product.)")}<div class="lr" data-rv><div class="lr-box" id="lr-box">${LABEL.map((l, i) => `<button class="lr-hot k-${l.k} ${i === 0 ? "on" : ""}" data-i="${i}" style="left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%" aria-label="${l.t}" onclick="A.lrPick(${i})">${l.s}</button>`).join("")}</div><div class="lr-info" id="lr-info" aria-live="polite"></div></div></div></section>
  <section class="pb-sec alt"><div class="pb-wrap">${sectH("Good practice", "Six habits for safer medicine use", "")}<div class="tips">${SAFE_TIPS.map((t, i) => `<details class="tip" data-rv style="--d:${i * 60}ms" ${i < 2 ? "open" : ""}><summary><i>${ic(t[0], 22)}</i><b>${t[1]}</b>${ic("down2", 18)}</summary><ul>${t[2].map((x) => `<li>${ic("check", 14)} ${x}</li>`).join("")}</ul></details>`).join("")}</div></div></section>
  <section class="pb-sec"><div class="pb-wrap pb-two">${`<div data-rv>${sectH("Before you buy", "Your pre-purchase checklist", "Tick each item — the ring shows how many you have covered.")}<div class="chk-ring" id="chk-ring"></div></div>`}<div class="chk-l" data-rv>${CHECK.map((c, i) => `<label><input type="checkbox" class="chk-i" onchange="A.chkUpd()"> <span>${c}</span></label>`).join("")}</div></div></section>
  <section class="pb-cta"><div class="pb-wrap" data-rv><h2>Questions about a medicine?</h2><p>Ask a pharmacist — and use Find a Medicine to see what is in stock.</p><div class="pb-hero-btns" style="justify-content:center"><a class="btn teal lg" href="#/find">${ic("search", 18)} Find a medicine</a><a class="btn ghost-w lg" href="#/contact">${ic("mail", 17)} Contact us</a></div></div></section>`
  );
}
A.lrPick = (i) => {
  const l = LABEL[i];
  $$(".lr-hot").forEach((b, k) => b.classList.toggle("on", k === i));
  $("#lr-info").innerHTML =
    `<span class="eyebrow dark">What it tells you</span><h3>${l.t}</h3><p>${l.a}</p><div class="lr-chk">${ic("check", 16)} <span><b>What to check:</b> ${l.c}</span></div><div class="lr-nav"><button class="btn ghost sm" onclick="A.lrPick(${(i + LABEL.length - 1) % LABEL.length})">${ic("left", 14)} Previous</button><button class="btn ghost sm" onclick="A.lrPick(${(i + 1) % LABEL.length})">Next ${ic("right", 14)}</button></div>`;
};
A.chkUpd = () => {
  const all = $$(".chk-i"),
    n = all.filter((c) => c.checked).length,
    p = (n / all.length) * 100;
  $("#chk-ring").innerHTML =
    ring({
      pct: p,
      color: p === 100 ? "#16a34a" : "#0d9488",
      size: 130,
      text: n + "/" + all.length,
    }) +
    `<p>${n === all.length ? '<b class="green-t">Well done — you covered every check.</b>' : "Keep going — " + (all.length - n) + " more to check."}</p>`;
};
function safetyMount() {
  A.lrPick(0);
  A.chkUpd();
}

/* ---------- CONTACT ---------- */
const CONTACT_ENDPOINT = (
  window.PHARMA_SMART_CONTACT_ENDPOINT ||
  "PASTE_YOUR_PHARMA_SMART_APPS_SCRIPT_URL_HERE"
).trim();
const CONTACT_PUBLIC_EMAIL = "fetraourmer@eaglopen.org";
const CONTACT_SUCCESS_HTML = `<div class="ct-status-in">${ic("check", 18)}<div><b>Message Sent Successfully!</b><span>Thank you for contacting Pharma Smart. Your message has been received successfully. Our team will get back to you as soon as possible.</span></div></div>`;
const FAQ = [
  [
    "Is Pharma Smart a real pharmacy?",
    "No. It is an exhibition prototype for the Harambee University innovation exhibition. All medicines, stock, prices, customers and transactions are fictional demonstration data.",
  ],
  [
    "Can I buy medicines here?",
    "No. The online store demonstrates ordering for collection only. No payment is processed and nothing is dispensed.",
  ],
  [
    "How are prescription medicines handled?",
    "Prescription-only items are flagged everywhere and need verification by authorized pharmacy staff. Controlled and hospital-use medicines are not sold online.",
  ],
  [
    "How do I contact the team?",
    "Use the contact form on this page or reach us directly at fetraourmer@eaglopen.org / +251 93 149 1598.",
  ],
  [
    "Does Pharma Smart give medical advice?",
    "No. It gives no diagnosis, treatment or dosing advice. Reference information is general. Please ask a pharmacist or doctor about your health.",
  ],
  [
    "Is the project endorsed by a university?",
    "It was developed for the Harambee University innovation exhibition. Lencho Taye collaborates technically as an individual ASTU student - there is no official ASTU endorsement or institutional partnership.",
  ],
  [
    "How do I try the staff side?",
    'Use Staff Login with a demo account (password demo123), or press \"Explore the Smart Pharmacy\" for the guided tour.',
  ],
];
function pgContact() {
  return (
    phero(
      "Contact",
      "Get in touch",
      "Questions about the project, a demo request, or collaboration? Send us a message and we will get back to you.",
      "Contact",
    ) +
    `<section class="pb-sec ct-form-sec"><div class="pb-wrap ct-main"><div class="ct-card" data-rv id="ct-card"><div class="ct-card-head"><span class="eyebrow dark">Send a message</span><h3>We&apos;d love to hear from you</h3><p class="muted">Fill in the form and our team will respond as soon as possible.</p></div>
    <form id="ct-form" onsubmit="return A.pubContact(event)" novalidate>
      <div class="ct-hp" aria-hidden="true"><label for="ct-company">Company</label><input id="ct-company" name="company" tabindex="-1" autocomplete="off"></div>
      <div class="form-grid">
        <div class="field"><label for="ct-n">Full name *</label><input id="ct-n" class="input" autocomplete="name" maxlength="80" required placeholder="Your full name"></div>
        <div class="field"><label for="ct-e">Email address *</label><input id="ct-e" class="input" type="email" autocomplete="email" maxlength="120" required placeholder="you@example.com"></div>
        <div class="field"><label for="ct-p">Phone number <span class="muted">(optional)</span></label><input id="ct-p" class="input" type="tel" autocomplete="tel" maxlength="30" placeholder="+251 ..."></div>
        <div class="field"><label for="ct-s">Subject *</label><input id="ct-s" class="input" maxlength="120" required placeholder="How can we help?"></div>
        <div class="field span2"><label for="ct-m">Message *</label><textarea id="ct-m" class="input ct-textarea" rows="6" maxlength="2000" required placeholder="Write your message here..."></textarea><div class="ct-meta"><span id="ct-count">0 / 2000</span></div></div>
      </div>
      <div id="ct-status" class="ct-status" role="status" aria-live="polite"></div>
      <div id="ct-err" class="form-err" role="alert" aria-live="assertive"></div>
      <div class="ct-actions"><button id="ct-submit" class="btn primary lg ct-submit" type="submit"><span class="ct-submit-label">${ic("mail", 17)} Send message</span><span class="ct-submit-wait" aria-hidden="true"><span class="ct-spinner"></span> Sending...</span></button><p class="fine ct-fine">${ic("lock", 13)} Your message is sent securely to the Pharma Smart team.</p></div>
    </form></div>
    <div class="ct-side" data-rv style="--d:90ms"><div class="ct-info"><h3>Contact information</h3><p class="ct-info-lead">Reach out directly or send a message using the form.</p>
      <a class="ct-info-row" href="mailto:fetraourmer@eaglopen.org"><i>${ic("mail", 18)}</i><span><b>Email</b><em>fetraourmer@eaglopen.org</em></span></a>
      <a class="ct-info-row" href="tel:+251931491598"><i>${ic("phone", 18)}</i><span><b>Phone</b><em>+251 93 149 1598</em></span></a>
      <div class="ct-info-row"><i>${ic("pin", 18)}</i><span><b>Location</b><em>Adama, Oromia, Ethiopia</em></span></div>
      <div class="ct-info-row"><i>${ic("clock", 18)}</i><span><b>Availability</b><em>We respond as soon as possible</em></span></div>
      <div class="ct-info-note">${ic("sparkle", 15)} <span>PHARMA SMART - Smarter Pharmacy. Faster Discovery. Better Management.</span></div>
    </div></div></div></section>
  <section class="pb-sec alt ct-map-sec"><div class="pb-wrap"><div class="ct-map" data-rv><div class="ct-map-head"><div><span class="eyebrow dark">Inside the pharmacy</span><h3>${ic("map", 20)} Pharmacy floor layout</h3><p class="muted">Floor plan of the demo pharmacy - eight wall units, dispensing counter and entrance.</p></div></div><div class="ct-map-plan">${floorMap().replace(/ onclick="A\.mapOpen\('[A-H]'\)"/g, "")}</div></div></div></section>
  <section class="pb-sec ct-faq-sec"><div class="pb-wrap">${sectH("FAQ", "Frequently asked questions", "")}<div class="faq">${FAQ.map((f, i) => `<details data-rv style="--d:${i * 40}ms"><summary>${f[0]}${ic("down2", 18)}</summary><p>${f[1]}</p></details>`).join("")}</div></div></section>`
  );
}
function contactMount() {
  const msg = $("#ct-m"),
    count = $("#ct-count");
  const max = msg ? msg.getAttribute("maxlength") || 2000 : 2000;
  if (msg && count) {
    const upd = () => {
      count.textContent = msg.value.length + " / " + max;
    };
    msg.addEventListener("input", upd);
    upd();
  }
  const form = $("#ct-form");
  if (form)
    form.querySelectorAll("input,textarea").forEach((el) =>
      el.addEventListener("input", () => {
        el.classList.remove("bad");
        el.removeAttribute("aria-invalid");
        const err = $("#ct-err");
        if (err) err.textContent = "";
        const st = $("#ct-status");
        if (st && st.classList.contains("ok")) contactShowStatus("", "");
      }),
    );
}
function contactSetSending(on) {
  const btn = $("#ct-submit"),
    form = $("#ct-form");
  if (btn) {
    btn.disabled = !!on;
    btn.classList.toggle("is-loading", !!on);
    btn.setAttribute("aria-busy", on ? "true" : "false");
  }
  if (form)
    form.querySelectorAll("input,textarea,button,select").forEach((el) => {
      if (el.id !== "ct-company") el.disabled = !!on;
    });
}
function contactShowStatus(type, msg) {
  const box = $("#ct-status");
  if (!box) return;
  box.className = "ct-status show " + (type || "");
  box.innerHTML = msg;
}
function contactEndpoint() {
  return String(
    window.PHARMA_SMART_CONTACT_ENDPOINT || CONTACT_ENDPOINT || "",
  ).trim();
}
function contactError(code, message) {
  const err = new Error(message || code);
  err.code = code;
  return err;
}
function contactSend(payload) {
  const url = contactEndpoint();
  if (!url || url.indexOf("PASTE_") === 0)
    return Promise.reject(contactError("NOT_CONFIGURED"));
  // The Apps Script replies with a tiny HTML page that postMessages the real
  // result back to this window. A hidden iframe form is used because browsers
  // block reading Apps Script responses with fetch (CORS), and an opaque
  // no-cors response could never confirm that the message was delivered.
  return new Promise((resolve, reject) => {
    const token =
      "psc_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 12);
    const iframe = document.createElement("iframe");
    iframe.name = "psc_frame_" + token;
    iframe.title = "Contact form submission";
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText =
      "position:absolute;left:-9999px;top:auto;width:1px;height:1px;border:0;";
    const form = document.createElement("form");
    form.method = "POST";
    form.action = url;
    form.target = iframe.name;
    form.acceptCharset = "UTF-8";
    form.style.display = "none";
    const addField = (k, v) => {
      const i = document.createElement("input");
      i.type = "hidden";
      i.name = k;
      i.value = v == null ? "" : String(v);
      form.appendChild(i);
    };
    Object.keys(payload).forEach((k) => addField(k, payload[k]));
    addField("token", token);

    let settled = false,
      timer = 0;
    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      if (timer) clearTimeout(timer);
      setTimeout(() => {
        iframe.remove();
        form.remove();
      }, 800);
    };
    const settle = (ok, message) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (ok) resolve();
      else
        reject(
          contactError(message === "TIMEOUT" ? "TIMEOUT" : "SERVER", message),
        );
    };
    const onMessage = (event) => {
      const d = event && event.data;
      if (
        !d ||
        typeof d !== "object" ||
        d.source !== "pharma-smart-contact" ||
        d.token !== token
      )
        return;
      if (d.status === "success") settle(true);
      else
        settle(false, d.message || "The server could not send your message.");
    };
    window.addEventListener("message", onMessage);
    const timeoutMs = Math.max(
      3000,
      Number(window.PHARMA_SMART_CONTACT_TIMEOUT_MS) || 25000,
    );
    timer = setTimeout(() => settle(false, "TIMEOUT"), timeoutMs);
    document.body.appendChild(iframe);
    document.body.appendChild(form);
    try {
      form.submit();
    } catch (_) {
      settle(false, "Could not start the submission.");
    }
  });
}
A.pubContact = async (e) => {
  if (e && e.preventDefault) e.preventDefault();
  if (A._contactSending) return false;
  const field = (id) => {
    const el = document.getElementById(id);
    return el ? String(el.value || "").trim() : "";
  };
  const n = field("ct-n"),
    em = field("ct-e"),
    ph = field("ct-p"),
    sub = field("ct-s"),
    m = field("ct-m"),
    hp = field("ct-company");
  const err = $("#ct-err");
  const setErr = (msg, id) => {
    if (err) err.textContent = msg;
    const el = id && document.getElementById(id);
    if (el) {
      el.classList.add("bad");
      el.setAttribute("aria-invalid", "true");
      try {
        el.focus();
      } catch (_) {}
    }
    return false;
  };
  if (err) err.textContent = "";
  $$("#ct-form .input").forEach((i) => {
    i.classList.remove("bad");
    i.removeAttribute("aria-invalid");
  });
  contactShowStatus("", "");
  if (hp) {
    // honeypot: pretend success for bots, send nothing
    contactShowStatus("ok", CONTACT_SUCCESS_HTML);
    const f = $("#ct-form");
    if (f) f.reset();
    const c = $("#ct-count");
    if (c) c.textContent = "0 / 2000";
    return false;
  }
  if (n.length < 2) return setErr("Please enter your full name.", "ct-n");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em))
    return setErr("Please enter a valid email address.", "ct-e");
  if (ph && !/^[0-9+()\-\s]{7,30}$/.test(ph))
    return setErr(
      "Please enter a valid phone number, or leave it empty.",
      "ct-p",
    );
  if (sub.length < 3)
    return setErr("Please enter a subject (at least 3 characters).", "ct-s");
  if (m.length < 10)
    return setErr("Please write a message (at least 10 characters).", "ct-m");
  if (m.length > 2000)
    return setErr("Please keep your message under 2000 characters.", "ct-m");
  A._contactSending = true;
  contactSetSending(true);
  contactShowStatus(
    "loading",
    `<div class="ct-status-in"><span class="ct-spinner"></span><div><b>Sending your message...</b><span>Please wait a moment.</span></div></div>`,
  );
  try {
    await contactSend({
      name: n,
      email: em,
      phone: ph || "Not provided",
      subject: sub,
      topic: sub,
      message: m,
      website: "PHARMA SMART",
      page: location.href,
      submittedAt: new Date().toLocaleString(),
    });
    const f = $("#ct-form");
    if (f) f.reset();
    const c = $("#ct-count");
    if (c) c.textContent = "0 / 2000";
    contactShowStatus("ok", CONTACT_SUCCESS_HTML);
    toast("Message sent successfully.", "ok");
    const st = $("#ct-status");
    if (st && st.scrollIntoView)
      st.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (error) {
    if (window.console && console.warn)
      console.warn("[PHARMA SMART contact]", error);
    const code = error && error.code;
    let msg;
    if (code === "NOT_CONFIGURED")
      msg =
        "The contact form is not configured yet. Please add the PHARMA SMART Apps Script URL in contact-config.js (see CONTACT_FORM_SETUP.md).";
    else if (code === "TIMEOUT")
      msg = `We could not confirm that your message was sent. Please check your connection and try again, or email us directly at <a href="mailto:${CONTACT_PUBLIC_EMAIL}">${CONTACT_PUBLIC_EMAIL}</a>.`;
    else
      msg = `We could not send your message. Please try again in a moment, or email us directly at <a href="mailto:${CONTACT_PUBLIC_EMAIL}">${CONTACT_PUBLIC_EMAIL}</a>.`;
    contactShowStatus(
      "err",
      `<div class="ct-status-in">${ic("alert", 18)}<div><b>Message not sent</b><span>${msg}</span></div></div>`,
    );
    toast("Message could not be sent. Please try again.", "err");
  } finally {
    A._contactSending = false;
    contactSetSending(false);
  }
  return false;
};
/* =====================================================================
   INVENTORY  ·  medicines, deliveries, adjustments, movement history, loss monitoring
   ===================================================================== */
const FORMS = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Suspension",
  "Injection",
  "Cream",
  "Ointment",
  "Gel",
  "Lotion",
  "Solution",
  "Eye drops",
  "Nasal drops",
  "Inhaler",
  "Suppository",
  "Powder",
  "Drops",
  "Lozenge",
  "Vaccine",
  "IV fluid",
  "Device",
  "Box",
  "Other",
];
S.inv = {
  q: "",
  cat: "",
  status: "",
  sort: "name",
  tab: "meds",
  page: 1,
  mv: "",
};
const medName = (id) => (medById(id) || { name: "(removed medicine)" }).name;

/* ---- reusable medicine picker for modals ---- */
const pickHTML = (id, label = "Medicine", val = "") =>
  `<div class="field"><label>${label}</label><div class="sugwrap"><span class="si">${ic("search", 15)}</span><input id="${id}" class="input pk" placeholder="Search medicine by name, brand or code…" autocomplete="off" value="${esc(val)}"><div class="sug" id="${id}-sug"></div><input type="hidden" id="${id}-id"></div></div>`;
function bindPick(id, cb) {
  attachSuggest(
    $("#" + id),
    $("#" + id + "-sug"),
    (m) => {
      $("#" + id).value = m.name;
      $("#" + id + "-id").value = m.id;
      cb && cb(m);
    },
    { showLoc: true },
  );
}
const fv = (id) => {
  const e = $("#" + id);
  return e ? e.value.trim() : "";
};
const ferr = (id, msg) => {
  const e = $("#" + id);
  if (e) {
    e.classList.add("bad");
    e.focus();
  }
  const f = $("#form-err");
  if (f) f.textContent = msg;
  return false;
};
const clearErr = () => {
  $$(".bad").forEach((e) => e.classList.remove("bad"));
  const f = $("#form-err");
  if (f) f.textContent = "";
};

/* ---- add / edit medicine ---- */
function freeSlot(sec, skipId) {
  const used = new Set(
    DB.meds.filter((m) => m.id !== skipId).map((m) => locShort(m.loc)),
  );
  const L = (r, s, c, b) => ({ sec, rack: r, shelf: s, col: c, bin: b });
  for (let pass = 0; pass < 2; pass++)
    for (let r = 1; r <= 4; r++)
      for (let s = 1; s <= 5; s++)
        for (let c = 1; c <= 6; c++) {
          if (pass === 0) {
            if (
              !used.has(locShort(L(r, s, c, 1))) &&
              !used.has(locShort(L(r, s, c, 2)))
            )
              return L(r, s, c, 1);
          } else
            for (let b = 1; b <= 2; b++)
              if (!used.has(locShort(L(r, s, c, b)))) return L(r, s, c, b);
        }
  return null;
}
function medFormHTML(m) {
  const e = !!m,
    v = m || {
      name: "",
      generic: "",
      brand: "",
      cat: "PF",
      mfr: "",
      strength: "",
      form: "Tablet",
      rx: 0,
      ctl: 0,
      purchase: "",
      price: "",
      min: 20,
      max: 100,
      supplier: SUPPLIERS[0],
      loc: freeSlot("A") || { sec: "A", rack: 1, shelf: 1, col: 1, bin: 1 },
      use: "",
      ind: "",
    };
  const sel = (id, opts, cur) =>
      `<select id="${id}" class="select">${opts.map((o) => `<option value="${o[0]}" ${String(o[0]) === String(cur) ? "selected" : ""}>${o[1]}</option>`).join("")}</select>`,
    nums = (n) => Array.from({ length: n }, (_, i) => [i + 1, i + 1]);
  return `<div class="form-grid">
  <div class="field span2"><label>Medicine name *</label><input id="f-name" class="input" value="${esc(v.name)}" placeholder="e.g. Paracetamol 500mg"></div>
  <div class="field"><label>Generic name</label><input id="f-gen" class="input" value="${esc(v.generic || "")}"></div><div class="field"><label>Brand</label><input id="f-brand" class="input" value="${esc(v.brand || "")}"></div>
  <div class="field"><label>Category *</label>${sel(
    "f-cat",
    Object.entries(CATS).map(([k, c]) => [k, c.name]),
    v.cat,
  )}</div><div class="field"><label>Manufacturer</label><input id="f-mfr" class="input" value="${esc(v.mfr || "")}"></div>
  <div class="field"><label>Strength</label><input id="f-str" class="input" value="${esc(v.strength || "")}" placeholder="500mg"></div><div class="field"><label>Dosage form *</label>${sel(
    "f-form",
    FORMS.map((f) => [f, f]),
    v.form,
  )}</div>
  <div class="field"><label>Prescription status</label>${sel(
    "f-rx",
    [
      [0, "Over the counter (OTC)"],
      [1, "Prescription only"],
      [2, "Controlled — prescription only"],
    ],
    v.ctl ? 2 : v.rx,
  )}</div><div class="field"><label>Supplier</label>${sel(
    "f-sup",
    SUPPLIERS.map((s) => [s, s]),
    v.supplier,
  )}</div>
  <div class="field"><label>Purchase price (ETB) *</label><input id="f-pp" class="input" type="number" min="0" step="0.01" value="${v.purchase}"></div><div class="field"><label>Selling price (ETB) *</label><input id="f-sp" class="input" type="number" min="0" step="0.01" value="${v.price}"></div>
  <div class="field"><label>Minimum stock level *</label><input id="f-min" class="input" type="number" min="0" value="${v.min}"></div><div class="field"><label>Maximum stock level *</label><input id="f-max" class="input" type="number" min="0" value="${v.max}"></div>
  ${e ? "" : `<div class="field"><label>Initial quantity</label><input id="f-qty" class="input" type="number" min="0" value="0"></div><div class="field"><label>Batch no. / Expiry date</label><div class="row-g"><input id="f-batch" class="input" placeholder="B26-01A10"><input id="f-exp" class="input" type="date" min="${iso(addDays(T0(), 1))}"></div></div>`}
  <div class="field span2"><label>Storage location (Section · Rack · Shelf · Column · Bin) <button class="link" type="button" onclick="A.suggestSlot()">Suggest free slot</button></label><div class="loc-sel">${sel(
    "f-sec",
    Object.keys(SECTIONS).map((s) => [s, s + " — " + SECTIONS[s]]),
    v.loc.sec,
  )}${sel("f-rack", nums(4), v.loc.rack)}${sel("f-shelf", nums(5), v.loc.shelf)}${sel("f-col", nums(6), v.loc.col)}${sel("f-bin", nums(2), v.loc.bin)}</div></div>
  <div class="field span2"><label>Uses / indication (shown to staff &amp; customers)</label><input id="f-ind" class="input" value="${esc(v.ind || "")}" placeholder="e.g. Fever and mild pain"></div></div><div id="form-err" class="form-err"></div>`;
}
A.suggestSlot = () => {
  const l = freeSlot(fv("f-sec"), A._editId);
  if (!l) return toast("That section is full.", "warn");
  $("#f-rack").value = l.rack;
  $("#f-shelf").value = l.shelf;
  $("#f-col").value = l.col;
  $("#f-bin").value = l.bin;
  toast(`Free slot: ${locStr(l)}`, "info");
};
A.addMed = () => {
  if (!needs("meds.add", "add medicines")) return;
  A._editId = null;
  modal({
    title: `${ic("plus", 20)} Add new medicine`,
    size: "lg",
    body: medFormHTML(null),
    foot: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.saveMed()">Save medicine</button>`,
  });
};
A.editMed = (id) => {
  if (!needs("meds.edit", "edit medicines")) return;
  A._editId = id;
  closeDrawer();
  modal({
    title: `${ic("edit", 20)} Edit — ${esc(medById(id).name)}`,
    size: "lg",
    body: medFormHTML(medById(id)),
    foot: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.saveMed()">Save changes</button>`,
  });
};
A.saveMed = () => {
  clearErr();
  const id = A._editId,
    name = fv("f-name"),
    pp = +fv("f-pp"),
    sp = +fv("f-sp"),
    mn = fv("f-min"),
    mx = fv("f-max");
  if (name.length < 2)
    return ferr("f-name", "Enter the medicine name (at least 2 characters).");
  if (
    DB.meds.some(
      (m) => m.id !== id && m.name.toLowerCase() === name.toLowerCase(),
    )
  )
    return ferr("f-name", "A medicine with this exact name already exists.");
  if (!(pp > 0)) return ferr("f-pp", "Enter a valid purchase price.");
  if (!(sp > 0)) return ferr("f-sp", "Enter a valid selling price.");
  if (
    sp < pp &&
    !confirm("Selling price is lower than purchase price — save anyway?")
  )
    return;
  if (mn === "" || +mn < 0 || !Number.isInteger(+mn))
    return ferr("f-min", "Minimum stock must be a whole number ≥ 0.");
  if (mx === "" || +mx < +mn || !Number.isInteger(+mx))
    return ferr("f-max", "Maximum stock must be a whole number ≥ minimum.");
  const loc = {
      sec: fv("f-sec"),
      rack: +fv("f-rack"),
      shelf: +fv("f-shelf"),
      col: +fv("f-col"),
      bin: +fv("f-bin"),
    },
    clash = DB.meds.find(
      (m) => m.id !== id && locShort(m.loc) === locShort(loc),
    );
  if (clash)
    return ferr(
      "f-sec",
      `Location ${locShort(loc)} is already used by ${clash.name}. Pick another slot.`,
    );
  const rxv = +fv("f-rx"),
    base = {
      name,
      generic: fv("f-gen") || name,
      brand: fv("f-brand") || "Generic",
      cat: fv("f-cat"),
      mfr: fv("f-mfr") || "Unspecified",
      strength: fv("f-str"),
      form: fv("f-form"),
      rx: rxv ? 1 : 0,
      ctl: rxv === 2 ? 1 : 0,
      supplier: fv("f-sup"),
      purchase: pp,
      price: sp,
      min: +mn,
      max: +mx,
      loc,
      ind: fv("f-ind"),
    };
  if (id) {
    const m = medById(id),
      old = m.price;
    if (!m.custom) {
      m.custom = true;
    }
    Object.assign(m, base);
    m._ix = null;
    if (!m.use) m.use = catName(m);
    m.desc = (m.ind || "").slice(0, 96);
    logAct(
      "med.edit",
      `Updated ${m.name}${old !== sp ? ` (price ${old} → ${sp} ETB)` : ""}`,
      { med: m.id },
    );
    toast(`<b>${esc(m.name)}</b> updated.`, "ok");
  } else {
    const qty = +(fv("f-qty") || 0),
      exp = fv("f-exp"),
      batch = fv("f-batch");
    if (!Number.isInteger(qty) || qty < 0)
      return ferr("f-qty", "Initial quantity must be a whole number ≥ 0.");
    if (qty > 0) {
      if (!batch)
        return ferr("f-batch", "Enter a batch number for the initial stock.");
      if (!exp || daysTo(exp) < 0)
        return ferr(
          "f-exp",
          "Enter a future expiry date — expired stock cannot be registered as sellable.",
        );
    }
    const n = ++DB.seq.med,
      m = {
        id: "MED-" + String(n).padStart(4, "0"),
        code: "PS-" + String(n).padStart(4, "0"),
        barcode: makeEAN(n),
        custom: true,
        unit: "unit",
        use: catName({ cat: base.cat }),
        moa: "—",
        se: "—",
        ci: "—",
        desc: base.ind.slice(0, 96),
        pop: 3,
        added: Date.now(),
        batches: qty > 0 ? [{ no: batch, qty, exp }] : [],
        ...base,
      };
    DB.meds.push(m);
    logAct(
      "med.add",
      `Added medicine ${m.name}${qty ? ` with ${qty} units` : ""}`,
      { med: m.id },
    );
    toast(`<b>${esc(m.name)}</b> added at ${locShort(m.loc)}.`, "ok");
  }
  save();
  closeModal();
  refresh();
};
A.delMed = (id) => {
  if (!needs("meds.delete", "delete medicines")) return;
  const m = medById(id);
  confirmBox(
    `Delete <b>${esc(m.name)}</b> from the inventory? Its sales history is kept for reports.`,
    () => {
      DB.meds = DB.meds.filter((x) => x.id !== id);
      (DB.archived = DB.archived || []).push(m);
      logAct("med.edit", `Deleted medicine ${m.name}`);
      save();
      closeDrawer();
      toast(`${esc(m.name)} deleted.`, "ok");
      refresh();
    },
    { yes: "Delete", danger: true, title: "Delete medicine" },
  );
};

/* ---- register delivery ---- */
A.receive = (id) => {
  if (!needs("stock.add", "register deliveries")) return;
  closeDrawer();
  const m = id ? medById(id) : null;
  modal({
    title: `${ic("truck", 20)} Register new delivery`,
    body: `${pickHTML("rc-m", "Medicine", m ? m.name : "")}<div class="form-grid"><div class="field"><label>Quantity received *</label><input id="rc-q" class="input" type="number" min="1" value="50"></div><div class="field"><label>Batch number *</label><input id="rc-b" class="input" value="B${pad(new Date().getFullYear() % 100)}-${pad(new Date().getMonth() + 1)}${String.fromCharCode(65 + Math.floor(Math.random() * 6))}${10 + Math.floor(Math.random() * 89)}"></div><div class="field"><label>Expiry date *</label><input id="rc-e" class="input" type="date" min="${iso(addDays(T0(), 1))}" value="${iso(addDays(T0(), 540))}"></div><div class="field"><label>Purchase price / unit (ETB)</label><input id="rc-p" class="input" type="number" min="0" step="0.01" value="${m ? m.purchase : ""}"></div><div class="field span2"><label>Supplier</label><select id="rc-s" class="select">${SUPPLIERS.map((s) => `<option ${m && m.supplier === s ? "selected" : ""}>${s}</option>`).join("")}</select></div></div><div id="form-err" class="form-err"></div>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.saveReceive()">Register delivery</button>`,
  });
  if (m) $("#rc-m-id").value = m.id;
  bindPick("rc-m", (mm) => {
    $("#rc-p").value = mm.purchase;
    $("#rc-s").value = mm.supplier;
  });
};
A.saveReceive = () => {
  clearErr();
  const id = fv("rc-m-id"),
    q = +fv("rc-q"),
    b = fv("rc-b"),
    e = fv("rc-e");
  if (!id) return ferr("rc-m", "Choose a medicine from the list.");
  if (!Number.isInteger(q) || q < 1)
    return ferr("rc-q", "Quantity must be a whole number ≥ 1.");
  if (!b) return ferr("rc-b", "Enter the batch number.");
  if (!e || daysTo(e) < 0)
    return ferr(
      "rc-e",
      "Expiry date must be in the future — expired stock cannot be received as sellable.",
    );
  const m = medById(id);
  receiveStock(id, {
    qty: q,
    batch: b,
    exp: e,
    supplier: fv("rc-s"),
    purchase: +fv("rc-p") || null,
  });
  closeModal();
  toast(`Delivery registered: <b>+${q} × ${esc(m.name)}</b>`, "ok");
  refresh();
};
A.adjust = (id) => {
  if (!needs("stock.adjust", "adjust inventory")) return;
  closeDrawer();
  const m = medById(id);
  modal({
    title: `${ic("sliders", 20)} Adjust inventory — ${esc(m.name)}`,
    size: "sm",
    body: `<div class="callout blue">${ic("info", 18)}<div>Current sellable stock: <b>${sellable(m)}</b> units. Every adjustment is recorded in the audit log.</div></div><div class="field"><label>New quantity *</label><input id="ad-q" class="input" type="number" min="0" value="${sellable(m)}"></div><div class="field"><label>Reason *</label><select id="ad-r" class="select">${["Stock count correction", "Damaged packaging", "Returned to supplier", "Customer return", "Lost / suspected theft", "Other"].map((r) => `<option>${r}</option>`).join("")}</select></div><div id="form-err" class="form-err"></div>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.saveAdjust('${id}')">Apply adjustment</button>`,
  });
};
A.saveAdjust = (id) => {
  clearErr();
  const q = +fv("ad-q");
  if (!Number.isInteger(q) || q < 0)
    return ferr("ad-q", "Enter a whole number ≥ 0.");
  const m = medById(id),
    before = snapshotStatus(),
    old = sellable(m);
  adjustStock(id, q, fv("ad-r"));
  closeModal();
  const al = newAlerts(before);
  toast(`${esc(m.name)}: ${old} → ${q}`, "ok");
  toastAlerts(al);
  refresh();
};

/* ---- inventory page ---- */
A.invSet = (k, v) => {
  S.inv[k] = v;
  if (k !== "page") S.inv.page = 1;
  refresh();
};
function invRows() {
  const f = S.inv;
  let l = searchMeds(f.q, { cat: f.cat }).map((r) => r.m);
  if (f.status === "quar") l = l.filter((m) => quarantined(m) > 0);
  else if (f.status) l = l.filter((m) => stockStatus(m) === f.status);
  const so = {
    name: (a, b) => a.name.localeCompare(b.name),
    qty: (a, b) => sellable(a) - sellable(b),
    price: (a, b) => b.price - a.price,
    val: (a, b) => invValue(b) - invValue(a),
    exp: (a, b) =>
      (nearestExpiry(a) || { exp: "9999" }).exp <
      (nearestExpiry(b) || { exp: "9999" }).exp
        ? -1
        : 1,
    added: (a, b) => b.added - a.added,
  };
  if (!f.q || f.sort !== "name") l = l.slice().sort(so[f.sort]);
  return l;
}
A.invCSV = () => {
  const rows = [
    [
      "ID",
      "Name",
      "Generic",
      "Brand",
      "Category",
      "Form",
      "Strength",
      "Manufacturer",
      "Supplier",
      "Purchase ETB",
      "Selling ETB",
      "Sellable qty",
      "Quarantined qty",
      "Min",
      "Max",
      "Nearest expiry",
      "Location",
      "Status",
    ],
  ].concat(
    DB.meds.map((m) => {
      const ne = nearestExpiry(m);
      return [
        m.id,
        m.name,
        m.generic,
        m.brand,
        catName(m),
        m.form,
        m.strength,
        m.mfr,
        m.supplier,
        m.purchase,
        m.price,
        sellable(m),
        quarantined(m),
        m.min,
        m.max,
        ne ? ne.exp : "",
        locShort(m.loc),
        STATUS[stockStatus(m)].label,
      ];
    }),
  );
  download("pharma-smart-inventory-" + iso(Date.now()) + ".csv", toCSV(rows));
  toast("Inventory exported (demo data).", "ok");
};
function invMeds() {
  const f = S.inv,
    l = invRows(),
    n = f.page * 25;
  return `<div class="toolbar"><div class="sugwrap tb-s"><span class="si">${ic("search", 16)}</span><input class="input" id="inv-q" value="${esc(f.q)}" placeholder="Search inventory…" oninput="S.inv.q=this.value;A.invDeb()"></div>
  <select class="select" onchange="A.invSet('cat',this.value)"><option value="">All categories</option>${Object.entries(
    CATS,
  )
    .map(
      ([k, c]) =>
        `<option value="${k}" ${f.cat === k ? "selected" : ""}>${esc(c.name)}</option>`,
    )
    .join("")}</select>
  <select class="select" onchange="A.invSet('status',this.value)">${[
    ["", "All stock levels"],
    ["ok", "Healthy"],
    ["low", "Low"],
    ["critical", "Critical"],
    ["out", "Out of stock"],
    ["quar", "Has quarantined stock"],
  ]
    .map(
      ([v, t]) =>
        `<option value="${v}" ${f.status === v ? "selected" : ""}>${t}</option>`,
    )
    .join("")}</select>
  <select class="select" onchange="A.invSet('sort',this.value)">${[
    ["name", "Sort: name"],
    ["qty", "Lowest stock"],
    ["price", "Highest price"],
    ["val", "Highest value"],
    ["exp", "Expiry soonest"],
    ["added", "Recently added"],
  ]
    .map(
      ([v, t]) =>
        `<option value="${v}" ${f.sort === v ? "selected" : ""}>${t}</option>`,
    )
    .join("")}</select>
  <div class="tb-r"><button class="btn ghost" onclick="A.invCSV()">${ic("download", 15)} CSV</button>${can("stock.add") ? `<button class="btn ghost" onclick="A.receive()">${ic("truck", 15)} Register delivery</button>` : ""}${can("meds.add") ? `<button class="btn primary" onclick="A.addMed()">${ic("plus", 15)} Add medicine</button>` : ""}</div></div>
  <div class="legend-row"><span><i class="g"></i>Healthy</span><span><i class="y"></i>Running low</span><span><i class="r"></i>Critical</span><span><i class="x"></i>Out of stock</span><span class="muted">${fmt(l.length)} medicines</span></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl hov"><thead><tr><th>Medicine</th><th>Category</th><th>Stock level</th><th>Min / Max</th><th>Price</th><th>Nearest expiry</th><th>Location</th><th></th></tr></thead><tbody>${
    l
      .slice(0, n)
      .map((m) => {
        const st = stockStatus(m),
          q = sellable(m),
          qr = quarantined(m),
          ne = nearestExpiry(m),
          mx = Math.max(m.max, q, 1);
        return `<tr class="click" onclick="A.openMed('${m.id}')"><td><div class="mcell">${medImg(m, 40)}<div><b>${esc(m.name)}</b><small>${m.id} · ${esc(m.brand)}</small></div></div></td><td><span class="dot" style="background:${catColor(m.cat)}"></span>${esc(catName(m))}</td><td><div class="stk" title="${STATUS[st].label}"><div style="width:${Math.min((q / mx) * 100, 100)}%;background:${STATUS[st].color}"></div><i style="left:${(m.min / mx) * 100}%"></i></div><b style="color:${STATUS[st].color}">${q}</b>${qr ? ` <span class="badge red sm">+${qr} quarantined</span>` : ""}</td><td class="muted">${m.min} / ${m.max}</td><td>${money(m.price)}</td><td>${ne ? `<span class="badge ${EXP[expBucket(batchDays(ne))].cls}">${fdate(parseD(ne.exp), { day: "2-digit", month: "short", year: "2-digit" })}</span>` : '<span class="muted">—</span>'}</td><td><span class="loc-chip">${locShort(m.loc)}</span></td><td class="acts" onclick="event.stopPropagation()"><button class="icon-btn sm" title="Locate on 3D shelf" onclick="A.showOnShelf('${m.id}')">${ic("box", 15)}</button>${can("stock.add") ? `<button class="icon-btn sm" title="Add stock" onclick="A.receive('${m.id}')">${ic("truck", 15)}</button>` : ""}${can("meds.edit") ? `<button class="icon-btn sm" title="Edit" onclick="A.editMed('${m.id}')">${ic("edit", 15)}</button>` : ""}${can("meds.delete") ? `<button class="icon-btn sm danger-t" title="Delete" onclick="A.delMed('${m.id}')">${ic("trash", 15)}</button>` : ""}</td></tr>`;
      })
      .join("") ||
    '<tr><td colspan="8" class="center muted pad">No medicines match.</td></tr>'
  }</tbody></table></div>${l.length > n ? `<div class="center pad"><button class="btn ghost" onclick="A.invSet('page',${f.page + 1})">Show more (${l.length - n} remaining)</button></div>` : ""}</div>`;
}
const MVT = {
  received: ["Received", "green"],
  sold: ["Sold", "blue"],
  adjusted: ["Adjusted", "amber"],
  quarantined: ["Quarantined", "red"],
  disposed: ["Written off", "gray"],
};
function movementList() {
  const L = DB.moves.map((m) => ({
    ts: m.ts,
    type: m.type,
    med: m.med,
    qty: m.qty,
    by: m.by,
    note: m.note,
  }));
  const from = Date.now() - 30 * DAY;
  for (let i = DB.txs.length - 1; i >= 0 && L.length < 4000; i--) {
    const t = DB.txs[i];
    if (t.ts < from) break;
    t.items.forEach((it) =>
      L.push({
        ts: t.ts,
        type: "sold",
        med: it[0],
        qty: -it[1],
        by: (staffById(t.emp) || {}).name || "",
        note: t.id,
      }),
    );
  }
  return L.sort((a, b) => b.ts - a.ts);
}
function invMoves() {
  const all = movementList(),
    f = S.inv.mv,
    l = f ? all.filter((x) => x.type === f) : all,
    from = Date.now() - 30 * DAY,
    k = {};
  all
    .filter((x) => x.ts >= from)
    .forEach((x) => (k[x.type] = (k[x.type] || 0) + Math.abs(x.qty)));
  return `<div class="kpi-row">${Object.entries(MVT)
    .map(
      ([t, [n, c]]) =>
        `<div class="kpi ${c}"><small>${n} · 30 days</small><b>${fmt(k[t] || 0)}</b><span>units</span></div>`,
    )
    .join(
      "",
    )}</div><div class="toolbar"><div class="seg">${[["", "All"], ...Object.entries(MVT).map(([t, v]) => [t, v[0]])].map(([t, n]) => `<button class="${f === t ? "on" : ""}" onclick="A.invSet('mv','${t}')">${n}</button>`).join("")}</div><span class="muted">Showing latest 120 of ${fmt(l.length)} movements</span></div><div class="card"><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date &amp; time</th><th>Type</th><th>Medicine</th><th>Quantity</th><th>By</th><th>Reference / note</th></tr></thead><tbody>${l
    .slice(0, 120)
    .map(
      (x) =>
        `<tr><td class="muted">${fdt(x.ts)}</td><td><span class="badge ${MVT[x.type][1]}">${MVT[x.type][0]}</span></td><td class="click" onclick="A.openMed('${x.med}')"><b>${esc(medName(x.med))}</b></td><td><b class="${x.qty > 0 ? "green-t" : "red-t"}">${x.qty > 0 ? "+" : ""}${x.qty}</b></td><td>${esc(x.by)}</td><td class="muted">${esc(x.note || "")}</td></tr>`,
    )
    .join("")}</tbody></table></div></div>`;
}
const countSusp = (c) => {
  const m = medById(c.med),
    d = c.physical - c.system;
  return (
    d < 0 &&
    (Math.abs(d) / Math.max(c.system, 1) >= 0.1 ||
      Math.abs(d) * (m ? m.purchase : 0) >= 300 ||
      (m && m.ctl))
  );
};
function invCounts() {
  const L = DB.counts.slice().sort((a, b) => b.ts - a.ts),
    susp = L.filter((c) => c.status !== "resolved" && countSusp(c)),
    loss = sum(
      L.filter((c) => c.physical < c.system && c.status !== "resolved"),
      (c) =>
        (c.system - c.physical) * (medById(c.med) || { purchase: 0 }).purchase,
    );
  return `<div class="kpi-row"><div class="kpi red"><small>Suspicious discrepancies</small><b>${susp.length}</b><span>awaiting review</span></div><div class="kpi amber"><small>Open count differences</small><b>${L.filter((c) => c.status !== "resolved" && c.physical !== c.system).length}</b><span>recorded vs physical</span></div><div class="kpi blue"><small>Unresolved shrinkage value</small><b>${money(loss)}</b><span>at purchase cost</span></div><div class="kpi green"><small>Resolved</small><b>${L.filter((c) => c.status === "resolved").length}</b><span>counts closed</span></div></div>
  <div class="toolbar"><span class="muted">Inventory-loss monitoring compares the <b>system quantity</b> with a <b>physical count</b>. Losses ≥10 %, ≥300 ETB, or any controlled-drug difference are flagged for administrator review.</span><div class="tb-r">${can("counts.record") ? `<button class="btn primary" onclick="A.recordCount()">${ic("clipboard", 15)} Record physical count</button>` : ""}</div></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Medicine</th><th>System</th><th>Physical</th><th>Difference</th><th>Value impact</th><th>Status</th><th>Counted by</th><th></th></tr></thead><tbody>${L.map(
    (c) => {
      const m = medById(c.med),
        d = c.physical - c.system,
        s = c.status !== "resolved" && countSusp(c);
      return `<tr class="${s ? "row-red" : ""}"><td class="muted">${fdate(c.ts)}</td><td><b>${esc(medName(c.med))}</b>${m && m.ctl ? ' <span class="badge rx">Controlled</span>' : ""}</td><td>${c.system}</td><td>${c.physical}</td><td><b class="${d < 0 ? "red-t" : d > 0 ? "green-t" : ""}">${d > 0 ? "+" : ""}${d}</b> <small class="muted">(${c.system ? ((d / c.system) * 100).toFixed(0) : 0}%)</small></td><td>${money(d * (m ? m.purchase : 0))}</td><td>${s ? '<span class="badge red">⚠ Suspicious</span>' : c.status === "resolved" ? '<span class="badge green">Resolved</span>' : c.status === "investigating" ? '<span class="badge orange">Investigating</span>' : '<span class="badge amber">Needs review</span>'}</td><td>${esc(c.by)}</td><td class="acts">${c.status !== "resolved" && can("counts.approve") ? `<button class="btn sm ghost" onclick="A.countAct('${c.id}','investigate')">Investigate</button><button class="btn sm primary" onclick="A.countAct('${c.id}','approve')">Approve &amp; adjust</button>` : ""}</td></tr>`;
    },
  ).join("")}</tbody></table></div></div>`;
}
A.recordCount = () => {
  if (!needs("counts.record", "record stock counts")) return;
  modal({
    title: `${ic("clipboard", 20)} Record physical stock count`,
    size: "sm",
    body: `${pickHTML("cn-m")}<div class="callout blue" id="cn-sys">${ic("info", 18)}<div>Choose a medicine to see the system quantity.</div></div><div class="field"><label>Physical count (units on the shelf) *</label><input id="cn-q" class="input" type="number" min="0"></div><div id="form-err" class="form-err"></div>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.saveCount()">Save count</button>`,
  });
  bindPick("cn-m", (m) => {
    $("#cn-sys").innerHTML =
      `${ic("info", 18)}<div>System quantity: <b>${sellable(m)}</b> units (expired stock excluded).</div>`;
    $("#cn-q").value = sellable(m);
    $("#cn-q").focus();
  });
};
A.saveCount = () => {
  clearErr();
  const id = fv("cn-m-id"),
    q = +fv("cn-q");
  if (!id) return ferr("cn-m", "Choose a medicine.");
  if (fv("cn-q") === "" || !Number.isInteger(q) || q < 0)
    return ferr("cn-q", "Enter the physical count (whole number ≥ 0).");
  const m = medById(id),
    sys = sellable(m);
  DB.counts.push({
    id: nextSeq("cnt", "CNT-", 4),
    ts: Date.now(),
    med: id,
    system: sys,
    physical: q,
    by: S.user.name,
    status: q === sys ? "resolved" : "review",
    note: "",
  });
  logAct(
    "stock.adjust",
    `Recorded physical count of ${m.name}: system ${sys}, physical ${q}`,
    { med: id },
  );
  save();
  closeModal();
  toast(
    q === sys
      ? "Count matches the system — no discrepancy."
      : `Discrepancy of <b>${q - sys}</b> recorded for review.`,
    q === sys ? "ok" : "warn",
  );
  refresh();
};
A.countAct = (id, act) => {
  const c = DB.counts.find((x) => x.id === id);
  if (act === "investigate") {
    c.status = "investigating";
    logAct("stock.adjust", `Marked count ${id} for investigation`, {
      med: c.med,
    });
  } else {
    const before = snapshotStatus();
    adjustStock(c.med, c.physical, "Approved after physical count " + id);
    c.status = "resolved";
    c.note = "Adjusted by " + S.user.name;
    toastAlerts(newAlerts(before));
  }
  save();
  refresh();
};
PAGES.inventory = {
  title: "Medicine Inventory",
  icon: "package",
  render() {
    const t = S.inv.tab,
      tabs = [
        ["meds", "Medicines", "package"],
        ["moves", "Movement history", "history"],
        ["counts", "Stock counts & loss monitoring", "shield"],
      ];
    const tot = sum(DB.meds, (m) => sellable(m)),
      val = sum(DB.meds, (m) => sellable(m) * m.purchase),
      potential = sum(DB.meds, (m) => sellable(m) * m.price);
    return `<div class="page-h"><div><h1>Medicine Inventory</h1><p>${fmt(DB.meds.length)} medicines · ${fmt(tot)} units · ${money(val)} at cost · ${money(potential)} at retail</p></div></div><div class="tabs">${tabs.map(([k, n, i]) => `<button class="${t === k ? "on" : ""}" onclick="A.invSet('tab','${k}')">${ic(i, 16)} ${n}</button>`).join("")}</div>${t === "meds" ? invMeds() : t === "moves" ? invMoves() : invCounts()}`;
  },
  mount() {
    A.invDeb = debounce(() => {
      const q = $("#inv-q"),
        pos = q.selectionStart;
      S.inv.page = 1;
      refresh();
      const n = $("#inv-q");
      n.focus();
      n.setSelectionRange(pos, pos);
    }, 220);
  },
};
/* =====================================================================
   SALES & TRANSACTIONS · CUSTOMERS · ORDER MANAGEMENT · CUSTOMER STORE
   ===================================================================== */
const CART = { items: [], customer: null, payment: "Cash", rxOk: false };
S.tx = { from: "", to: "", emp: "", q: "", page: 1 };
const custLine = (id) => {
  const c = id && custById(id);
  return c ? c.name : "Walk-in customer";
};
function custSuggest(input, box, onPick) {
  const draw = () => {
    const q = input.value.trim().toLowerCase(),
      l = DB.customers
        .filter(
          (c) =>
            !q ||
            (c.name + " " + c.phone + " " + c.id).toLowerCase().includes(q),
        )
        .slice(0, 7);
    box.innerHTML =
      `<div class="sug-r walk" data-i="-1"><div class="av mini">${ic("user", 14)}</div><div class="sr-t"><b>Walk-in customer</b><small>No registration needed</small></div></div>` +
      l
        .map(
          (c, i) =>
            `<div class="sug-r" data-i="${i}">${avatar({ name: c.name, role: "pharmacist" }, 34)}<div class="sr-t"><b>${hl(c.name, q)}</b><small>${c.id} · ${esc(c.phone)}</small></div></div>`,
        )
        .join("") +
      (can("customers.add")
        ? `<div class="sug-r walk reg" data-i="-2"><div class="av mini">${ic("plus", 14)}</div><div class="sr-t"><b>Register new customer</b></div></div>`
        : "");
    box.classList.add("on");
    box._l = l;
  };
  input.addEventListener("input", draw);
  input.addEventListener("focus", draw);
  box.addEventListener("mousedown", (e) => {
    const r = e.target.closest(".sug-r");
    if (!r) return;
    e.preventDefault();
    box.classList.remove("on");
    const i = +r.dataset.i;
    if (i === -1) onPick(null);
    else if (i === -2) A.addCustomer((c) => onPick(c));
    else onPick(box._l[i]);
  });
}

/* ---------- POS ---------- */
function cartTotal() {
  return sum(CART.items, (i) => {
    const m = medById(i.id);
    return m ? m.price * (+i.qty || 0) : 0;
  });
}
function drawCart() {
  const el = $("#pos-cart");
  if (!el) return;
  const hasRx = CART.items.some((i) => medById(i.id).rx),
    hasCtl = CART.items.some((i) => medById(i.id).ctl);
  el.innerHTML = CART.items.length
    ? `<table class="tbl cart-t"><thead><tr><th>Medicine</th><th>Unit price</th><th>Quantity</th><th>Line total</th><th></th></tr></thead><tbody>${CART.items
        .map((it, k) => {
          const m = medById(it.id),
            q = sellable(m),
            after = q - (+it.qty || 0);
          return `<tr><td><div class="mcell">${medImg(m, 40)}<div><b>${esc(m.name)}</b><small>${locShort(m.loc)} · ${q} available${m.rx ? ' · <span class="rx-t">Rx</span>' : ""}</small>${after <= m.min && after >= 0 ? `<small class="amber-t">⚠ will trigger a low-stock alert</small>` : ""}</div></div></td><td>${money(m.price)}</td><td><div class="stepper"><button onclick="A.cartQty(${k},-1)">${ic("minus", 14)}</button><input type="number" min="1" max="${q}" value="${it.qty}" onchange="A.cartQty(${k},0,this.value)"><button onclick="A.cartQty(${k},1)">${ic("plus", 14)}</button></div></td><td><b>${money(m.price * (+it.qty || 0))}</b></td><td><button class="icon-btn sm danger-t" onclick="A.cartDel(${k})">${ic("x", 15)}</button></td></tr>`;
        })
        .join("")}</tbody></table>
  ${hasRx ? `<label class="rx-box ${can("sell.rx") ? "" : "dis"}"><input type="checkbox" id="pos-rx" ${CART.rxOk ? "checked" : ""} ${can("sell.rx") ? "" : "disabled"} onchange="CART.rxOk=this.checked"> <div><b>${ic("shield", 15)} Prescription verified by the pharmacist</b><small>${can("sell.rx") ? "Confirm you have checked a valid prescription" + (hasCtl ? " (controlled medicine — record the prescriber)" : "") + " before dispensing." : "Your role cannot dispense prescription-only medicines. Ask a pharmacist to complete this sale."}</small></div></label>` : ""}`
    : `<div class="empty small">${ic("cart", 30)}<b>Cart is empty</b><p>Search for a medicine above to start a sale.</p></div>`;
  $("#pos-total").textContent = money(cartTotal());
  $("#pos-items").textContent =
    sum(CART.items, (i) => +i.qty || 0) +
    " units · " +
    CART.items.length +
    " line(s)";
  $("#pos-btn").disabled = !CART.items.length;
}
A.cartAdd = (m) => {
  if (sellable(m) <= 0)
    return toast(
      quarantined(m) > 0
        ? `<b>${esc(m.name)}</b> is expired and quarantined — it cannot be sold.`
        : `<b>${esc(m.name)}</b> is out of stock.`,
      "err",
    );
  const e = CART.items.find((i) => i.id === m.id);
  if (e) e.qty = Math.min(+e.qty + 1, sellable(m));
  else CART.items.push({ id: m.id, qty: 1 });
  drawCart();
};
A.cartQty = (k, d, v) => {
  const it = CART.items[k],
    q = sellable(medById(it.id));
  let n = v !== undefined ? parseInt(v) : +it.qty + d;
  if (!(n >= 1)) n = 1;
  if (n > q) {
    n = q;
    toast(`Only ${q} unit(s) available.`, "warn");
  }
  it.qty = n;
  drawCart();
};
A.cartDel = (k) => {
  CART.items.splice(k, 1);
  if (!CART.items.some((i) => medById(i.id).rx)) CART.rxOk = false;
  drawCart();
};
A.confirmSale = () => {
  const r = recordSale(
    CART.items.map((i) => ({ id: i.id, qty: +i.qty })),
    { customerId: CART.customer, payment: CART.payment, rxOk: CART.rxOk },
  );
  if (r.error) return toast(esc(r.error), "err");
  CART.items = [];
  CART.rxOk = false;
  CART.customer = null;
  refresh();
  toast(
    `Transaction <b>${r.tx.id}</b> recorded — ${money(r.tx.total)}. Inventory updated.`,
    "ok",
  );
  if (window.__holdAlerts) window.__heldAlerts = r.alerts;
  else toastAlerts(r.alerts);
  A.receipt(r.tx.id);
  return r;
};
function receiptHTML(t) {
  const emp = staffById(t.emp) || { name: "—" },
    c = t.cus && custById(t.cus);
  return `<div class="receipt" id="receipt"><div class="rc-h">${logoSVG(34)}<h3>${esc(DB.settings.name)}</h3><small>Addis Ababa · Digital receipt</small></div><div class="rc-meta"><div><small>Transaction</small><b>${t.id}</b></div><div><small>Date</small><b>${fdate(t.ts)}</b></div><div><small>Time</small><b>${ftime(t.ts)}</b></div><div><small>Employee</small><b>${esc(emp.name)}</b></div><div><small>Customer</small><b>${esc(c ? c.name : "Walk-in")}</b></div><div><small>Payment</small><b>${esc(t.pay)}</b></div></div>
  <table class="rc-t"><thead><tr><th>Medicine</th><th>Qty</th><th>Unit</th><th>Total</th></tr></thead><tbody>${t.items.map((i) => `<tr><td>${esc(medName(i[0]))}</td><td>${i[1]}</td><td>${money(i[2])}</td><td>${money(i[1] * i[2])}</td></tr>`).join("")}</tbody></table>
  <div class="rc-tot"><span>TOTAL</span><b>${money(t.total)}</b></div>${t.rx ? '<p class="rc-note">Includes prescription medicine — prescription verified by pharmacy staff.</p>' : ""}<div class="rc-bc">${barcodeSVG(makeEAN(parseInt(t.id.replace(/\D/g, "")) % 1e9), 34)}</div><p class="rc-foot">Thank you for choosing ${esc(DB.settings.name)}.<br><i>Exhibition prototype — fictional demo transaction, not a tax invoice.</i></p></div>`;
}
A.receipt = (id) => {
  const t = DB.txs.find((x) => x.id === id);
  if (!t) return;
  modal({
    title: `${ic("receipt", 20)} Receipt ${t.id}`,
    size: "sm",
    body: receiptHTML(t),
    foot: `<button class="btn ghost" onclick="closeModal()">Close</button><button class="btn primary" onclick="A.printReceipt()">${ic("printer", 15)} Print receipt</button>`,
  });
};
A.printReceipt = () => {
  document.body.classList.add("printing-receipt");
  window.print();
  setTimeout(() => document.body.classList.remove("printing-receipt"), 400);
};
function txFiltered() {
  const f = S.tx,
    a = f.from ? parseD(f.from).getTime() : 0,
    b = f.to ? parseD(f.to).getTime() + DAY : Infinity,
    q = f.q.toLowerCase();
  let l = [];
  for (let i = DB.txs.length - 1; i >= 0; i--) {
    const t = DB.txs[i];
    if (t.ts < a) break;
    if (t.ts >= b) continue;
    if (f.emp && t.emp !== f.emp) continue;
    if (
      q &&
      !(
        t.id.toLowerCase().includes(q) ||
        custLine(t.cus).toLowerCase().includes(q) ||
        t.items.some((it) => medName(it[0]).toLowerCase().includes(q))
      )
    )
      continue;
    l.push(t);
  }
  return l;
}
A.txSet = (k, v) => {
  S.tx[k] = v;
  if (k !== "page") S.tx.page = 1;
  drawTx();
};
function drawTx() {
  const el = $("#tx-hist");
  if (!el) return;
  const l = txFiltered(),
    n = S.tx.page * 15;
  el.innerHTML = `<div class="tbl-wrap"><table class="tbl compact hov"><thead><tr><th>Transaction ID</th><th>Medicine(s)</th><th>Qty</th><th>Total</th><th>Customer</th><th>Employee</th><th>Date</th><th>Time</th><th></th></tr></thead><tbody>${
    l
      .slice(0, n)
      .map(
        (t) =>
          `<tr class="click" onclick="A.receipt('${t.id}')"><td><b>${t.id}</b>${t.rx ? ' <span class="badge rx sm">Rx</span>' : ""}${t.src === "online" ? ' <span class="badge blue sm">Online</span>' : ""}</td><td>${esc(medName(t.items[0][0]))}${t.items.length > 1 ? ` <span class="muted">+${t.items.length - 1} more</span>` : ""}</td><td>${units(t)}</td><td><b>${money(t.total)}</b></td><td>${esc(custLine(t.cus))}</td><td>${esc((staffById(t.emp) || {}).name || "")}</td><td>${fdate(t.ts)}</td><td>${ftime(t.ts)}</td><td>${ic("receipt", 15)}</td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="9" class="center muted pad">No transactions match.</td></tr>'
  }</tbody></table></div>${l.length > n ? `<div class="center pad"><button class="btn ghost" onclick="A.txSet('page',${S.tx.page + 1})">Show more (${l.length - n})</button></div>` : ""}<div class="tx-sum muted">${fmt(l.length)} transactions · ${money(sum(l, (t) => t.total))} total</div>`;
}
A.txCSV = () => {
  const rows = [
    [
      "Transaction ID",
      "Date",
      "Time",
      "Medicine",
      "Quantity",
      "Unit price ETB",
      "Line total ETB",
      "Customer",
      "Employee",
      "Payment",
    ],
  ];
  txFiltered().forEach((t) =>
    t.items.forEach((i) =>
      rows.push([
        t.id,
        fdate(t.ts),
        ftime(t.ts),
        medName(i[0]),
        i[1],
        i[2],
        i[1] * i[2],
        custLine(t.cus),
        (staffById(t.emp) || {}).name,
        t.pay,
      ]),
    ),
  );
  download(
    "pharma-smart-transactions-" + iso(Date.now()) + ".csv",
    toCSV(rows),
  );
  toast("Transactions exported (fictional demo data).", "ok");
};
PAGES.sales = {
  title: "Sales & Transactions",
  icon: "receipt",
  render() {
    const td = todayTxs(),
      me = td.filter((t) => t.emp === S.user.id),
      c = CART.customer && custById(CART.customer);
    return `<div class="page-h"><div><h1>Sales &amp; Transactions</h1><p>Search a medicine, set the quantity, confirm — stock, reports and alerts update instantly.</p></div><div class="row-g"><button class="btn ghost" onclick="A.scanner(m=>A.cartAdd(m))">${ic("scan", 16)} Scan</button></div></div>
    <div class="pos"><div class="card pad pos-main"><div class="card-h"><h3>${ic("cart", 18)} New sale</h3><span class="muted">Employee: <b>${esc(S.user.name)}</b></span></div>${pickHTML("pos-m", "Add medicine").replace('<input type="hidden" id="pos-m-id">', "")}<div id="pos-cart"></div></div>
    <aside class="card pad pos-side"><div class="card-h"><h3>Checkout</h3></div><div class="field"><label>Customer</label><div class="sugwrap"><input id="pos-c" class="input" placeholder="Search customer or choose walk-in…" autocomplete="off"><div class="sug" id="pos-c-sug"></div></div><div id="pos-cc" class="chosen-c">${c ? `${avatar({ name: c.name, role: "pharmacist" }, 30)}<div><b>${esc(c.name)}</b><small>${c.id} · ${esc(c.phone)}</small></div><button class="icon-btn sm" onclick="CART.customer=null;refresh()">${ic("x", 14)}</button>` : `<small class="muted">Walk-in customer (no registration)</small>`}</div></div>
    <div class="field"><label>Payment method <small class="muted">(recorded only — no real payment processing)</small></label><select class="select" onchange="CART.payment=this.value">${PAYS.map((p) => `<option ${CART.payment === p ? "selected" : ""}>${p}</option>`).join("")}</select></div>
    <div class="totals"><div><span>Items</span><b id="pos-items"></b></div><div class="grand"><span>Total</span><b id="pos-total">0 ETB</b></div></div><button id="pos-btn" class="btn primary block lg" onclick="A.confirmSale()">${ic("check", 18)} Confirm transaction</button><p class="fine">Example: Paracetamol 500mg × 2 at 15 ETB = 30 ETB. Expired stock is blocked automatically.</p>
    <div class="mini-kpis"><div><small>Today’s sales</small><b>${money(sum(td, (t) => t.total))}</b></div><div><small>Transactions</small><b>${td.length}</b></div><div><small>Mine</small><b>${me.length}</b></div></div></aside></div>
    <div class="card pad"><div class="card-h"><h3>${ic("history", 18)} Transaction history</h3><button class="btn ghost sm" onclick="A.txCSV()">${ic("download", 14)} Export CSV</button></div><div class="toolbar"><div class="sugwrap tb-s"><span class="si">${ic("search", 15)}</span><input class="input" placeholder="Transaction ID, medicine or customer…" value="${esc(S.tx.q)}" oninput="A.txSet('q',this.value)"></div><label class="inl">From <input type="date" class="input" value="${S.tx.from}" onchange="A.txSet('from',this.value)"></label><label class="inl">To <input type="date" class="input" value="${S.tx.to}" onchange="A.txSet('to',this.value)"></label><select class="select" onchange="A.txSet('emp',this.value)"><option value="">All employees</option>${DB.staff
      .filter((s) => s.role !== "inventory")
      .map(
        (s) =>
          `<option value="${s.id}" ${S.tx.emp === s.id ? "selected" : ""}>${esc(s.name)}</option>`,
      )
      .join(
        "",
      )}</select><button class="btn ghost sm" onclick="S.tx={from:'',to:'',emp:'',q:'',page:1};refresh()">Reset</button></div><div id="tx-hist"></div></div>`;
  },
  mount() {
    bindPick("pos-m", (m) => {
      A.cartAdd(m);
      $("#pos-m").value = "";
      $("#pos-m").focus();
    });
    custSuggest($("#pos-c"), $("#pos-c-sug"), (c) => {
      CART.customer = c ? c.id : null;
      refresh();
    });
    drawCart();
    drawTx();
  },
};

/* ---------- CUSTOMERS ---------- */
S.cu = { q: "", sort: "recent" };
function custStats() {
  const o = {};
  DB.txs.forEach((t) => {
    if (!t.cus) return;
    const e = o[t.cus] || (o[t.cus] = { n: 0, spent: 0, last: 0 });
    e.n++;
    e.spent += t.total;
    e.last = Math.max(e.last, t.ts);
  });
  return o;
}
A.addCustomer = (cb) => {
  if (!needs("customers.add", "register customers")) return;
  window.__custCb = cb;
  modal({
    title: `${ic("users", 20)} Register customer`,
    size: "sm",
    body: `<div class="callout blue">${ic("shield", 18)}<div>Fictional demo data only. Do not enter medical records or sensitive health information.</div></div><div class="field"><label>Full name *</label><input id="cu-n" class="input" placeholder="e.g. Abebe Kebede"></div><div class="field"><label>Phone number *</label><input id="cu-p" class="input" placeholder="+251 9XX XXX XXX or 09XXXXXXXX"></div><div class="field"><label>Customer ID</label><input class="input" disabled value="CUS-${String(DB.seq.cus + 1).padStart(4, "0")} (auto)"></div><div class="field"><label>Notes (optional)</label><input id="cu-o" class="input" maxlength="140" placeholder="e.g. Prefers SMS reminders"></div><div id="form-err" class="form-err"></div>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.saveCustomer()">Register customer</button>`,
  });
};
A.saveCustomer = () => {
  clearErr();
  const n = fv("cu-n"),
    p = fv("cu-p"),
    digits = p.replace(/\D/g, "");
  if (n.length < 3 || !/^[A-Za-z\u1200-\u137F'’. -]+$/.test(n))
    return ferr(
      "cu-n",
      "Enter a valid full name (letters only, at least 3 characters).",
    );
  if (digits.length < 9 || digits.length > 13)
    return ferr("cu-p", "Enter a valid phone number (9–13 digits).");
  if (DB.customers.some((c) => c.phone.replace(/\D/g, "") === digits))
    return ferr("cu-p", "A customer with this phone number already exists.");
  const c = {
    id: nextSeq("cus", "CUS-", 4),
    name: n,
    phone: p,
    reg: Date.now(),
    notes: fv("cu-o"),
  };
  DB.customers.push(c);
  logAct("customer.add", `Registered customer ${c.name} (${c.id})`);
  save();
  closeModal();
  toast(`Customer <b>${esc(c.name)}</b> registered (${c.id}).`, "ok");
  const cb = window.__custCb;
  window.__custCb = null;
  if (cb) cb(c);
  else refresh();
};
A.custOpen = (id) => {
  const c = custById(id),
    l = DB.txs.filter((t) => t.cus === id).reverse(),
    spent = sum(l, (t) => t.total),
    top = {};
  l.forEach((t) =>
    t.items.forEach((i) => (top[i[0]] = (top[i[0]] || 0) + i[1])),
  );
  modal({
    title: `${ic("user", 20)} ${esc(c.name)}`,
    size: "lg",
    body: `<div class="cust-h">${avatar({ name: c.name, role: "pharmacist" }, 64)}<div><h3>${esc(c.name)}</h3><p class="muted">${c.id} · ${esc(c.phone)} · registered ${fdate(c.reg)}</p>${c.notes ? `<p class="note">${esc(c.notes)}</p>` : ""}</div></div><div class="kpi-row"><div class="kpi blue"><small>Purchases</small><b>${l.length}</b></div><div class="kpi green"><small>Total spent</small><b>${money(spent)}</b></div><div class="kpi amber"><small>Last purchase</small><b>${l[0] ? fdate(l[0].ts, { day: "2-digit", month: "short" }) : "—"}</b></div></div>${
      l.length
        ? `<div class="sec-t">Frequently bought</div><div class="chips">${Object.entries(
            top,
          )
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(
              ([id2, q]) =>
                `<span class="chip">${esc(medName(id2))} <b>×${q}</b></span>`,
            )
            .join(
              "",
            )}</div><div class="sec-t">Purchase history</div><div class="tbl-wrap" style="max-height:300px"><table class="tbl compact"><thead><tr><th>Date</th><th>Transaction</th><th>Medicines purchased</th><th>Amount</th></tr></thead><tbody>${l.map((t) => `<tr class="click" onclick="A.receipt('${t.id}')"><td>${fdate(t.ts)}</td><td><b>${t.id}</b></td><td>${t.items.map((i) => esc(medName(i[0])) + " ×" + i[1]).join(", ")}</td><td>${money(t.total)}</td></tr>`).join("")}</tbody></table></div>`
        : '<p class="muted">No purchases recorded yet.</p>'
    }<p class="disclaimer">${ic("lock", 14)} Only purchase history is shown. No medical records are stored, and no diagnosis or treatment advice is given.</p>`,
    foot: `${can("sell") ? `<button class="btn primary" onclick="CART.customer='${id}';closeModal();A.nav('sales')">${ic("receipt", 15)} New sale for this customer</button>` : ""}<button class="btn ghost" onclick="closeModal()">Close</button>`,
  });
};
PAGES.customers = {
  title: "Customers",
  icon: "users",
  render() {
    const st = custStats(),
      q = S.cu.q.toLowerCase();
    let l = DB.customers.filter(
      (c) => !q || (c.name + c.phone + c.id).toLowerCase().includes(q),
    );
    const so = {
      recent: (a, b) =>
        (st[b.id] || { last: 0 }).last - (st[a.id] || { last: 0 }).last,
      spent: (a, b) =>
        (st[b.id] || { spent: 0 }).spent - (st[a.id] || { spent: 0 }).spent,
      name: (a, b) => a.name.localeCompare(b.name),
      reg: (a, b) => b.reg - a.reg,
    };
    l = l.sort(so[S.cu.sort]);
    return `<div class="page-h"><div><h1>Patients &amp; Customers</h1><p>${DB.customers.length} registered customers · fictional demonstration data</p></div>${can("customers.add") ? `<button class="btn primary" onclick="A.addCustomer()">${ic("plus", 16)} Register customer</button>` : ""}</div><div class="callout blue">${ic("shield", 18)}<div><b>Customer data protection:</b> only name, phone, ID and purchase history are kept. No medical records are stored.</div></div>
    <div class="toolbar"><div class="sugwrap tb-s"><span class="si">${ic("search", 16)}</span><input id="cu-q" class="input" placeholder="Search by name, phone or customer ID…" value="${esc(S.cu.q)}"></div><select class="select" onchange="S.cu.sort=this.value;refresh()">${[
      ["recent", "Recent purchase"],
      ["spent", "Highest spend"],
      ["name", "Name A–Z"],
      ["reg", "Newest registered"],
    ]
      .map(
        ([v, t]) =>
          `<option value="${v}" ${S.cu.sort === v ? "selected" : ""}>${t}</option>`,
      )
      .join("")}</select></div>
    <div class="card"><div class="tbl-wrap"><table class="tbl hov"><thead><tr><th>Customer</th><th>ID</th><th>Phone</th><th>Registered</th><th>Purchases</th><th>Total spent</th><th>Last purchase</th></tr></thead><tbody>${
      l
        .map((c) => {
          const s = st[c.id] || { n: 0, spent: 0, last: 0 };
          return `<tr class="click" onclick="A.custOpen('${c.id}')"><td><div class="mcell">${avatar({ name: c.name, role: "pharmacist" }, 36)}<div><b>${esc(c.name)}</b>${c.notes ? `<small>${esc(c.notes)}</small>` : ""}</div></div></td><td>${c.id}</td><td>${esc(c.phone)}</td><td>${fdate(c.reg)}</td><td>${s.n}</td><td><b>${money(s.spent)}</b></td><td class="muted">${s.last ? fdate(s.last) : "—"}</td></tr>`;
        })
        .join("") ||
      '<tr><td colspan="7" class="center muted pad">No customers found.</td></tr>'
    }</tbody></table></div></div>`;
  },
  mount() {
    const q = $("#cu-q");
    q.addEventListener(
      "input",
      debounce(() => {
        S.cu.q = q.value;
        const p = q.selectionStart;
        refresh();
        const n = $("#cu-q");
        n.focus();
        n.setSelectionRange(p, p);
      }, 200),
    );
  },
};

/* ---------- ORDER MANAGEMENT (staff) ---------- */
const OSTYLE = {
  Pending: ["amber", "#f59e0b"],
  Confirmed: ["blue", "#2563eb"],
  Preparing: ["purple", "#7c3aed"],
  "Ready for collection": ["teal", "#0d9488"],
  Completed: ["green", "#16a34a"],
  Cancelled: ["gray", "#94a3b8"],
};
const orderAvail = (o) =>
  o.items.every((i) => {
    const m = medById(i.id);
    return m && sellable(m) >= i.qty;
  });
A.orderOpen = (id) => {
  const o = DB.orders.find((x) => x.id === id),
    mg = can("orders.manage"),
    nxt = {
      Pending: "Confirmed",
      Confirmed: "Preparing",
      Preparing: "Ready for collection",
      "Ready for collection": "Completed",
    }[o.status];
  modal({
    title: `${ic("cart", 20)} Order ${o.id}`,
    size: "lg",
    body: `<div class="ord-h"><div><span class="badge ${OSTYLE[o.status][0]}">${o.status}</span> ${o.rxRequired ? '<span class="badge rx">Prescription check required</span>' : ""}<h3>${esc(o.customer.name)}</h3><p class="muted">${esc(o.customer.phone)} · placed ${fdt(o.ts)} · collect at pharmacy</p>${o.note ? `<p class="note">“${esc(o.note)}”</p>` : ""}</div><div class="ord-tot"><small>Order total</small><b>${money(o.total)}</b></div></div>
  <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Medicine</th><th>Qty</th><th>Price</th><th>Availability</th></tr></thead><tbody>${o.items
    .map((i) => {
      const m = medById(i.id),
        q = m ? sellable(m) : 0;
      return `<tr><td><div class="mcell">${m ? medImg(m, 36) : ""}<div><b>${esc(medName(i.id))}</b>${m && m.rx ? ' <span class="badge rx sm">Rx</span>' : ""}<small>${m ? locShort(m.loc) : ""}</small></div></div></td><td>${i.qty}</td><td>${money(i.qty * i.price)}</td><td>${q >= i.qty ? `<span class="badge green">In stock (${q})</span>` : `<span class="badge red">Only ${q} available</span>`}</td></tr>`;
    })
    .join("")}</tbody></table></div>
  ${o.rxRequired ? `<label class="rx-box ${can("sell.rx") && !["Completed", "Cancelled"].includes(o.status) ? "" : "dis"}"><input type="checkbox" id="o-rx" ${o.rxVerified ? "checked" : ""} ${can("sell.rx") && !["Completed", "Cancelled"].includes(o.status) ? "" : "disabled"} onchange="A.orderRx('${o.id}',this.checked)"><div><b>${ic("shield", 15)} Prescription verified by authorized pharmacy staff</b><small>Required before this order can be confirmed. Only a pharmacist or administrator can verify.</small></div></label>` : ""}
  <div class="sec-t">Order history</div><div class="timeline small">${o.history.map((h) => `<div><i></i><div><b>${h.status}</b><p>${esc(h.by)}</p></div><small>${fdt(h.ts)}</small></div>`).join("")}</div>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Close</button>${mg && !["Completed", "Cancelled"].includes(o.status) ? `<button class="btn ghost danger-t" onclick="A.orderStatus('${o.id}','Cancelled')">Cancel order</button>${nxt ? `<button class="btn primary" onclick="A.orderStatus('${o.id}','${nxt}')">${nxt === "Completed" ? "Complete &amp; record sale" : "Move to: " + nxt}</button>` : ""}` : ""}`,
  });
};
A.orderRx = (id, v) => {
  if (!needs("sell.rx", "verify prescriptions")) return;
  const o = DB.orders.find((x) => x.id === id);
  o.rxVerified = v;
  logAct(
    "order",
    `${v ? "Verified" : "Unverified"} prescription for order ${id}`,
  );
  save();
};
A.orderStatus = (id, st) => {
  if (!needs("orders.manage", "manage orders")) return;
  const o = DB.orders.find((x) => x.id === id);
  if (st === "Confirmed" && o.rxRequired && !o.rxVerified)
    return toast(
      "Prescription verification is required before confirming this order.",
      "err",
    );
  if (st === "Completed") {
    if (!orderAvail(o))
      return toast(
        "Some medicines are no longer available in the required quantity.",
        "err",
      );
    const c = DB.customers.find((x) => x.phone === o.customer.phone),
      r = recordSale(
        o.items.map((i) => ({ id: i.id, qty: i.qty })),
        {
          customerId: c ? c.id : null,
          payment: "Cash",
          rxOk: o.rxVerified,
          src: "online",
        },
      );
    if (r.error) return toast(esc(r.error), "err");
    o.txId = r.tx.id;
    toastAlerts(r.alerts);
  }
  o.status = st;
  o.history.push({ ts: Date.now(), status: st, by: S.user.name });
  logAct("order", `Order ${id} → ${st}`);
  save();
  closeModal();
  toast(`Order <b>${id}</b> is now <b>${st}</b>.`, "ok");
  refresh();
};
PAGES.ordering = {
  title: "Medicine Ordering",
  icon: "cart",
  render() {
    const O = DB.orders.slice().sort((a, b) => b.ts - a.ts),
      by = (s) => O.filter((o) => o.status === s),
      act = O.filter((o) => !["Completed", "Cancelled"].includes(o.status));
    return `<div class="page-h"><div><h1>Medicine Ordering</h1><p>Orders placed in the customer store appear here. Move them through the pharmacy workflow.</p></div><div class="row-g"><a class="btn primary" href="#/shop" target="_blank">${ic("store", 16)} Open customer store</a></div></div>
    <div class="kpi-row"><div class="kpi amber"><small>Pending</small><b>${by("Pending").length}</b><span>need confirmation</span></div><div class="kpi purple"><small>In progress</small><b>${by("Confirmed").length + by("Preparing").length}</b><span>confirmed / preparing</span></div><div class="kpi teal"><small>Ready for collection</small><b>${by("Ready for collection").length}</b><span>waiting for customer</span></div><div class="kpi green"><small>Completed value</small><b>${money(sum(by("Completed"), (o) => o.total))}</b><span>${by("Completed").length} orders</span></div></div>
    <div class="callout amber">${ic("shield", 18)}<div><b>Prototype safeguards:</b> no payment is processed online. Prescription-only items need verification by an authorized pharmacist before the order can be confirmed.</div></div>
    <div class="kanban">${ORDER_STATUS.map(
      (s) =>
        `<div class="kcol"><div class="kh" style="border-color:${OSTYLE[s][1]}"><b>${s}</b><span>${by(s).length}</span></div>${
          by(s)
            .map(
              (o) =>
                `<div class="kcard" onclick="A.orderOpen('${o.id}')"><div class="kc-t"><b>${o.id}</b><small>${ago(o.ts)}</small></div><div>${esc(o.customer.name)}</div><div class="kc-i">${o.items.length} item(s) · <b>${money(o.total)}</b></div><div>${o.rxRequired ? `<span class="badge rx sm">${o.rxVerified ? "Rx verified" : "Rx check needed"}</span>` : ""}${!orderAvail(o) && !["Completed", "Cancelled"].includes(s) ? '<span class="badge red sm">Stock issue</span>' : ""}</div></div>`,
            )
            .join("") || '<div class="kempty">No orders</div>'
        }</div>`,
    ).join("")}</div>`;
  },
};

/* =====================================================================
   CUSTOMER STORE  ·  #/shop  (separate customer-facing interface)
   ===================================================================== */
const SHOP = { q: "", cat: "", avail: false, sort: "pop", page: 1, cart: [] };
const SHOP_HIDE = new Set(["AN", "IV", "ON", "VX"]);
const shopMeds = () => DB.meds.filter((m) => !m.ctl && !SHOP_HIDE.has(m.cat));
function shopCartLoad() {
  try {
    SHOP.cart = JSON.parse(
      localStorage.getItem("pharmasmart.v3.cart") || "[]",
    ).filter((i) => medById(i.id));
  } catch (e) {
    SHOP.cart = [];
  }
}
const shopCartSave = () =>
  localStorage.setItem("pharmasmart.v3.cart", JSON.stringify(SHOP.cart));
const myOrders = () => {
  try {
    return JSON.parse(localStorage.getItem("pharmasmart.v3.myorders") || "[]");
  } catch (e) {
    return [];
  }
};
function renderShop() {
  const el = $("#shop");
  shopCartLoad();
  if (!el.dataset.built) {
    el.dataset.built = 1;
    el.innerHTML = `${pubHeader("shop", true)}<main id="pb-main" tabindex="-1" class="pb-main solid-pad"><div class="shop-sub"><div class="sugwrap shop-search"><span class="si">${ic("search", 18)}</span><input id="sp-q" class="input" placeholder="Search medicines, brands or health needs…" autocomplete="off" aria-label="Search the store"><div class="sug" id="sp-sug"></div></div><div class="shop-r"><button class="btn ghost" onclick="A.shopTrack()">${ic("truck", 16)} Track order</button><button class="btn primary cartb" onclick="A.shopCart()">${ic("cart", 18)} Cart <em id="sp-n">0</em></button></div></div>
    <div class="shop-note">${ic("info", 15)} <span>Exhibition prototype — <b>no real payment</b> is processed. Orders are collected at the pharmacy; prescription medicines are verified by a pharmacist. Controlled and hospital-use medicines are not sold online.</span></div>
    <section class="shop-hero"><div><h1>Your pharmacy, <em>one tap away</em></h1><p>Browse available medicines, check stock and price, and reserve your order for collection.</p></div><div class="shop-badges"><span>${ic("shield", 16)} Pharmacist verified</span><span>${ic("clock", 16)} Ready in minutes</span><span>${ic("check", 16)} Live availability</span></div></section>
    <div class="shop-main"><div class="shop-bar"><div class="chips-scroll" id="sp-cats"></div><div class="row-g"><label class="chk"><input type="checkbox" id="sp-av" onchange="SHOP.avail=this.checked;SHOP.page=1;shopDraw()"> In stock only</label><select id="sp-so" class="select" onchange="SHOP.sort=this.value;shopDraw()"><option value="pop">Popular</option><option value="name">Name A–Z</option><option value="pa">Price low → high</option><option value="pd">Price high → low</option></select></div></div><div id="sp-grid"></div></div></main>${pubFooter()}`;
    const q = $("#sp-q");
    attachSuggest(
      q,
      $("#sp-sug"),
      (m) => {
        q.value = m.name;
        SHOP.q = m.name;
        SHOP.page = 1;
        shopDraw();
      },
      { filter: (m) => !m.ctl && !SHOP_HIDE.has(m.cat) },
    );
    q.addEventListener(
      "input",
      debounce(() => {
        SHOP.q = q.value;
        SHOP.page = 1;
        shopDraw();
      }, 150),
    );
  }
  pbAuthRefresh();
  pbScroll();
  shopDraw();
  window.scrollTo(0, 0);
}
function shopDraw() {
  const cats = uniq(shopMeds().map((m) => m.cat)).sort((a, b) =>
    CATS[a].name.localeCompare(CATS[b].name),
  );
  $("#sp-cats").innerHTML =
    `<button class="${!SHOP.cat ? "on" : ""}" onclick="SHOP.cat='';SHOP.page=1;shopDraw()">All</button>` +
    cats
      .map(
        (c) =>
          `<button class="${SHOP.cat === c ? "on" : ""}" onclick="SHOP.cat='${c}';SHOP.page=1;shopDraw()"><i style="background:${catColor(c)}"></i>${esc(CATS[c].name)}</button>`,
      )
      .join("");
  let l = searchMeds(SHOP.q, { cat: SHOP.cat, avail: SHOP.avail ? "in" : "" })
    .map((r) => r.m)
    .filter((m) => !m.ctl && !SHOP_HIDE.has(m.cat));
  if (!SHOP.q || SHOP.sort !== "pop")
    l = l
      .slice()
      .sort(
        {
          pop: (a, b) => b.pop - a.pop || a.name.localeCompare(b.name),
          name: (a, b) => a.name.localeCompare(b.name),
          pa: (a, b) => a.price - b.price,
          pd: (a, b) => b.price - a.price,
        }[SHOP.sort],
      );
  const n = SHOP.page * 24;
  $("#sp-grid").innerHTML =
    `<div class="res-h"><b>${fmt(l.length)} products</b></div><div class="pgrid">${
      l
        .slice(0, n)
        .map((m) => {
          const q = sellable(m),
            inCart = SHOP.cart.find((i) => i.id === m.id);
          return `<article class="pcard"><div class="pc-img">${medImg(m, 120)}${m.rx ? '<span class="badge rx">Prescription required</span>' : ""}</div><div class="pc-b"><small class="muted">${esc(catName(m))}</small><h4>${esc(m.name)}</h4><p>${esc(m.desc || m.ind || "")}</p><div class="pc-meta"><span class="badge ${q > 0 ? (q <= m.min ? "amber" : "green") : "gray"}">${q > 0 ? (q <= m.min ? "Low stock · " + q : "In stock") : "Out of stock"}</span><small>${esc(m.form)} · ${esc(m.strength || "")}</small></div><div class="pc-f"><b>${money(m.price)}</b><button class="btn ${inCart ? "ghost" : "primary"} sm" ${q > 0 ? "" : "disabled"} onclick="A.shopAdd('${m.id}')">${q > 0 ? (inCart ? ic("check", 14) + " In cart (" + inCart.qty + ")" : ic("cart", 14) + " Add to cart") : "Unavailable"}</button></div></div></article>`;
        })
        .join("") ||
      `<div class="empty">${ic("search", 34)}<b>No products found</b><p>Try another name or category.</p></div>`
    }</div>${l.length > n ? `<div class="center pad"><button class="btn ghost" onclick="SHOP.page++;shopDraw()">Show more products</button></div>` : ""}`;
  shopBadge();
}
const shopBadge = () => {
  const b = $("#sp-n");
  if (b) {
    const n = sum(SHOP.cart, (i) => i.qty);
    b.textContent = n;
    b.style.display = n ? "" : "none";
  }
  pbCartBadge();
};
A.shopAdd = (id) => {
  const m = medById(id),
    q = sellable(m),
    e = SHOP.cart.find((i) => i.id === id);
  if (e) {
    if (e.qty >= q) return toast(`Only ${q} available.`, "warn");
    e.qty++;
  } else SHOP.cart.push({ id, qty: 1 });
  shopCartSave();
  shopDraw();
  toast(`<b>${esc(m.name)}</b> added to cart.`, "ok", 1800);
};
A.shopQty = (id, d) => {
  const e = SHOP.cart.find((i) => i.id === id),
    q = sellable(medById(id));
  e.qty += d;
  if (e.qty > q) {
    e.qty = q;
    toast(`Only ${q} available.`, "warn");
  }
  if (e.qty < 1) SHOP.cart = SHOP.cart.filter((i) => i.id !== id);
  shopCartSave();
  shopDraw();
  A.shopCart();
};
A.shopCart = () => {
  const tot = sum(SHOP.cart, (i) => medById(i.id).price * i.qty),
    rx = SHOP.cart.some((i) => medById(i.id).rx);
  modal({
    title: `${ic("cart", 20)} Your cart`,
    size: "md",
    body: SHOP.cart.length
      ? `<div class="cart-l">${SHOP.cart
          .map((i) => {
            const m = medById(i.id);
            return `<div class="cl">${medImg(m, 54)}<div class="cl-t"><b>${esc(m.name)}</b><small>${money(m.price)} each${m.rx ? ' · <span class="rx-t">prescription required</span>' : ""}</small></div><div class="stepper"><button onclick="A.shopQty('${i.id}',-1)">${ic("minus", 14)}</button><span>${i.qty}</span><button onclick="A.shopQty('${i.id}',1)">${ic("plus", 14)}</button></div><b class="cl-p">${money(m.price * i.qty)}</b></div>`;
          })
          .join(
            "",
          )}</div><div class="cart-tot"><span>Total (pay at collection)</span><b>${money(tot)}</b></div>${rx ? `<div class="callout amber">${ic("shield", 18)}<div>Your cart contains prescription medicine. A pharmacist must verify a valid prescription before your order is confirmed — please bring it when you collect.</div></div>` : ""}`
      : `<div class="empty small">${ic("cart", 34)}<b>Your cart is empty</b><p>Add medicines from the store.</p></div>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Continue shopping</button>${SHOP.cart.length ? `<button class="btn primary" onclick="A.shopCheckout()">Checkout ${ic("right", 15)}</button>` : ""}`,
  });
};
A.shopCheckout = () => {
  const rx = SHOP.cart.some((i) => medById(i.id).rx),
    tot = sum(SHOP.cart, (i) => medById(i.id).price * i.qty);
  modal({
    title: `${ic("clipboard", 20)} Checkout`,
    size: "md",
    body: `<div class="steps"><span class="done">1 Cart</span><span class="on">2 Your details</span><span>3 Confirmation</span></div><div class="form-grid"><div class="field"><label>Full name *</label><input id="ck-n" class="input" placeholder="Your name"></div><div class="field"><label>Phone number *</label><input id="ck-p" class="input" placeholder="+251 9XX XXX XXX"></div><div class="field span2"><label>Note for the pharmacy (optional)</label><input id="ck-o" class="input" maxlength="140"></div></div><div class="ck-sum"><b>${SHOP.cart.length} item(s)</b> · total <b>${money(tot)}</b> · <span class="muted">collect and pay at the pharmacy</span></div>${rx ? `<label class="chk blk"><input type="checkbox" id="ck-rx"> I will present a valid prescription for the prescription-only items.</label>` : ""}<label class="chk blk"><input type="checkbox" id="ck-d"> I understand this is a demonstration — no payment is taken and nothing will be dispensed.</label><div id="form-err" class="form-err"></div>`,
    foot: `<button class="btn ghost" onclick="A.shopCart()">Back</button><button class="btn primary" onclick="A.shopPlace()">Place order</button>`,
  });
};
A.shopPlace = () => {
  clearErr();
  const n = fv("ck-n"),
    p = fv("ck-p");
  if (n.length < 3) return ferr("ck-n", "Please enter your full name.");
  if (p.replace(/\D/g, "").length < 9)
    return ferr("ck-p", "Please enter a valid phone number.");
  const rx = SHOP.cart.some((i) => medById(i.id).rx);
  if (rx && !$("#ck-rx").checked)
    return ferr("ck-rx", "Please confirm you will present a prescription.");
  if (!$("#ck-d").checked)
    return ferr("ck-d", "Please acknowledge the demonstration notice.");
  for (const i of SHOP.cart) {
    const m = medById(i.id);
    if (i.qty > sellable(m))
      return ferr(
        "ck-n",
        `${m.name}: only ${sellable(m)} available — please update your cart.`,
      );
  }
  const its = SHOP.cart.map((i) => ({
      id: i.id,
      qty: i.qty,
      price: medById(i.id).price,
    })),
    id = "ORD-" + ++DB.seq.ord,
    o = {
      id,
      ts: Date.now(),
      customer: { name: n, phone: p },
      items: its,
      total: sum(its, (x) => x.qty * x.price),
      status: "Pending",
      rxRequired: rx,
      rxVerified: false,
      note: fv("ck-o"),
      history: [{ ts: Date.now(), status: "Pending", by: "Customer (online)" }],
    };
  DB.orders.push(o);
  DB.log.unshift({
    ts: Date.now(),
    uid: "WEB",
    user: "Customer (online)",
    role: "cashier",
    type: "order",
    text: `New online order ${id} from ${n} — ${money(o.total)}`,
  });
  save();
  const mine = myOrders();
  mine.unshift(id);
  localStorage.setItem(
    "pharmasmart.v3.myorders",
    JSON.stringify(mine.slice(0, 10)),
  );
  SHOP.cart = [];
  shopCartSave();
  shopDraw();
  A.shopConfirm(id);
};
function tracker(o) {
  const steps = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Ready for collection",
    "Completed",
  ];
  if (o.status === "Cancelled")
    return `<div class="callout red">${ic("x", 18)}<div>This order was cancelled.</div></div>`;
  const k = steps.indexOf(o.status);
  return `<div class="trk">${steps.map((s, i) => `<div class="${i < k ? "done" : i === k ? "now" : ""}"><i>${i < k ? ic("check", 14) : i + 1}</i><span>${s.replace(" for collection", "")}</span></div>`).join("")}</div>`;
}
A.shopConfirm = (id) => {
  const o = DB.orders.find((x) => x.id === id);
  modal({
    title: `${ic("check", 20)} Order placed`,
    size: "md",
    body: `<div class="steps"><span class="done">1 Cart</span><span class="done">2 Your details</span><span class="on">3 Confirmation</span></div><div class="confirm"><div class="big-ok">${ic("check", 34)}</div><h3>Thank you, ${esc(o.customer.name.split(" ")[0])}!</h3><p>Your order number is</p><div class="oid">${o.id}</div>${tracker(o)}<div class="tbl-wrap"><table class="tbl compact"><tbody>${o.items.map((i) => `<tr><td>${esc(medName(i.id))}</td><td>×${i.qty}</td><td>${money(i.qty * i.price)}</td></tr>`).join("")}<tr><td colspan="2"><b>Total</b></td><td><b>${money(o.total)}</b></td></tr></tbody></table></div>${o.rxRequired ? `<div class="callout amber">${ic("shield", 18)}<div>A pharmacist will verify your prescription before confirming. Please bring it with you.</div></div>` : ""}<p class="muted">Staff can now see this order in the pharmacy dashboard → Medicine Ordering.</p></div>`,
    foot: `<button class="btn primary" onclick="closeModal()">Back to store</button>`,
  });
};
A.shopTrack = () => {
  const mine = myOrders();
  modal({
    title: `${ic("truck", 20)} Track your order`,
    size: "sm",
    body: `<div class="field"><label>Order number</label><div class="row-g"><input id="tr-i" class="input" placeholder="ORD-1001" value="${mine[0] || ""}"><button class="btn primary" onclick="A.trackGo()">Track</button></div></div>${mine.length ? `<div class="chips">${mine.map((i) => `<button class="chip" onclick="$('#tr-i').value='${i}';A.trackGo()">${i}</button>`).join("")}</div>` : ""}<div id="tr-out"></div>`,
  });
  if (mine[0]) A.trackGo();
};
A.trackGo = () => {
  const id = fv("tr-i").toUpperCase(),
    o = DB.orders.find((x) => x.id === id);
  $("#tr-out").innerHTML = o
    ? `<div class="sec-t">${o.id} · ${esc(o.status)}</div>${tracker(o)}<p class="muted">${o.items.length} item(s) · ${money(o.total)}</p>`
    : '<p class="form-err">Order not found.</p>';
};
/* =====================================================================
   ALERTS · EXPIRY · ANALYTICS · STAFF · SETTINGS
   ===================================================================== */
const cardH = (t, i, body, cls = "", right = "") =>
  `<div class="card pad ${cls}"><div class="card-h"><h3>${ic(i, 18)} ${t}</h3>${right}</div>${body}</div>`;

/* ---------- ALERTS ---------- */
S.al = { tab: "center", f: "all", th: "", pick: {} };
A.alSet = (k, v) => {
  S.al[k] = v;
  refresh(false);
};
const NTYPE = {
  out: ["x", "gray"],
  critical: ["alert", "red"],
  low: ["alert", "amber"],
  expired: ["clock", "red"],
  expiring: ["clock", "orange"],
  new: ["plus", "green"],
  change: ["refresh", "blue"],
  order: ["cart", "blue"],
};
function alCenter() {
  const N = notifications(),
    c = (t) => N.filter((n) => n.type === t).length,
    f = S.al.f,
    groups = {
      all: () => true,
      stock: (n) => ["out", "critical", "low"].includes(n.type),
      expiry: (n) => ["expired", "expiring"].includes(n.type),
      order: (n) => n.type === "order",
      activity: (n) => ["new", "change"].includes(n.type),
    };
  const l = N.filter(groups[f]);
  return `<div class="kpi-row"><div class="kpi gray"><small>Out of stock</small><b>${c("out")}</b><span>unavailable now</span></div><div class="kpi red"><small>Critical stock</small><b>${c("critical")}</b><span>≤ 50% of minimum</span></div><div class="kpi amber"><small>Running low</small><b>${c("low")}</b><span>at or below minimum</span></div><div class="kpi orange"><small>Expiry notices</small><b>${c("expired") + c("expiring")}</b><span>expired / expiring ≤30d</span></div></div>
  <div class="toolbar"><div class="seg">${[
    ["all", "All"],
    ["stock", "Stock"],
    ["expiry", "Expiry"],
    ["order", "Orders"],
    ["activity", "New & changes"],
  ]
    .map(
      ([k, n]) =>
        `<button class="${f === k ? "on" : ""}" onclick="A.alSet('f','${k}')">${n}</button>`,
    )
    .join(
      "",
    )}</div><div class="tb-r"><button class="btn ghost" onclick="A.markAllRead();refresh()">${ic("check", 15)} Mark all read</button></div></div>
  <div class="notif-list">${
    l
      .slice(0, 80)
      .map((n) => {
        const [i, c2] = NTYPE[n.type];
        return `<div class="nf ${c2} ${DB.reads[n.key] ? "read" : ""}"><i>${ic(i, 18)}</i><div class="nf-b"><b>${esc(n.title)}</b><p>${esc(n.text)}</p><small>${n.sev >= 2 ? "Live alert · updates automatically" : ago(n.ts)}</small></div><div class="nf-a">${n.med ? `<button class="btn sm ghost" onclick="A.openMed('${n.med}')">View</button>` : `<button class="btn sm ghost" onclick="A.nav('ordering')">Open</button>`}${n.med && ["out", "critical", "low"].includes(n.type) && can("stock.add") ? `<button class="btn sm primary" onclick="A.receive('${n.med}')">Order / receive</button>` : ""}<button class="icon-btn sm" title="Mark read" onclick="A.readNotif('${esc(n.key)}');refresh()">${ic("check", 14)}</button></div></div>`;
      })
      .join("") ||
    `<div class="empty">${ic("check", 34)}<b>All clear</b><p>No alerts in this category.</p></div>`
  }</div>${l.length > 80 ? `<p class="muted center">Showing the 80 most urgent of ${l.length}.</p>` : ""}`;
}
function alReorder() {
  const L = reorderSuggestions(),
    sel = S.al.pick,
    tot = sum(
      L.filter((x) => sel[x.m.id]),
      (x) => x.cost,
    );
  return `<div class="callout blue">${ic("sparkle", 18)}<div><b>Smart Reorder Assistant.</b> Uses the last 14 days of actual sales, current stock and a ${DB.settings.lead}-day supplier lead time to estimate when each medicine reaches its minimum and how much to order. Suggestions only — the purchasing decision is yours.</div></div>
  <div class="toolbar"><span class="muted">${L.length} medicines need replenishment · ${L.filter((x) => x.pr === "urgent").length} urgent</span><div class="tb-r"><button class="btn ghost" onclick="A.pickAll()">Select urgent</button><button class="btn primary" onclick="A.poCSV()">${ic("download", 15)} Purchase list CSV${tot ? " · " + money(tot) : ""}</button></div></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th></th><th>Priority</th><th>Medicine</th><th>Stock</th><th>Demand / day</th><th>Days of stock</th><th>Suggested order</th><th>Est. cost</th><th>Supplier</th><th></th></tr></thead><tbody>${L.slice(
    0,
    60,
  )
    .map(
      (x) =>
        `<tr data-med="${x.m.id}"><td><input type="checkbox" ${sel[x.m.id] ? "checked" : ""} onchange="S.al.pick['${x.m.id}']=this.checked;refresh()"></td><td><span class="badge ${x.pr === "urgent" ? "red" : x.pr === "high" ? "orange" : "amber"}">${cap(x.pr)}</span></td><td class="click" onclick="A.openMed('${x.m.id}')" data-tip="${esc(x.text)}"><b>${esc(x.m.name)}</b><small class="muted block">${esc(x.text.length > 95 ? x.text.slice(0, 92) + "…" : x.text)}</small></td><td><b>${x.q}</b> <small class="muted">/ min ${x.m.min}</small></td><td>${x.v ? x.v.toFixed(1) : "—"}</td><td style="white-space:nowrap">${isFinite(x.left) ? `<div class="mini-bar"><div style="width:${clamp((x.left / 21) * 100, 4, 100)}%;background:${x.left <= 5 ? "#dc2626" : x.left <= 12 ? "#f59e0b" : "#16a34a"}"></div></div> ${x.left.toFixed(1)} d` : '<span class="muted">no sales</span>'}</td><td><b>${x.qty}</b> units</td><td>${money(x.cost)}</td><td class="muted">${esc(x.m.supplier)}</td><td>${can("stock.add") ? `<button class="btn sm ghost" onclick="A.receive('${x.m.id}')">Receive</button>` : ""}</td></tr>`,
    )
    .join("")}</tbody></table></div></div>`;
}
A.pickAll = () => {
  reorderSuggestions()
    .filter((x) => x.pr === "urgent")
    .forEach((x) => (S.al.pick[x.m.id] = true));
  refresh();
};
A.poCSV = () => {
  const L = reorderSuggestions().filter((x) => S.al.pick[x.m.id]);
  if (!L.length) return toast("Select at least one medicine first.", "warn");
  const rows = [
    [
      "Supplier",
      "Medicine",
      "Order quantity",
      "Unit cost ETB",
      "Line cost ETB",
      "Current stock",
      "Priority",
    ],
  ].concat(
    L.sort((a, b) => a.m.supplier.localeCompare(b.m.supplier)).map((x) => [
      x.m.supplier,
      x.m.name,
      x.qty,
      x.m.purchase,
      x.cost,
      x.q,
      x.pr,
    ]),
  );
  download(
    "pharma-smart-purchase-list-" + iso(Date.now()) + ".csv",
    toCSV(rows),
  );
  toast("Purchase list exported.", "ok");
};
A.setTh = (id, k, v) => {
  if (!needs("thresholds", "change stock thresholds")) return;
  const m = medById(id),
    n = parseInt(v);
  if (!(n >= 0)) return toast("Enter a whole number ≥ 0.", "err");
  const o = { min: m.min, max: m.max };
  m[k] = n;
  if (m.max < m.min) {
    m[k] = o[k];
    return toast("Maximum must be ≥ minimum.", "err");
  }
  if (!m.custom) m.custom = true;
  logAct(
    "med.edit",
    `Changed ${k === "min" ? "minimum" : "maximum"} stock of ${m.name}: ${o[k]} → ${n}`,
    { med: id },
  );
  save();
  toast(`${esc(m.name)}: ${k} stock set to ${n}.`, "ok", 1800);
  updateBadges();
};
function alThresholds() {
  const q = S.al.th,
    l = searchMeds(q)
      .map((r) => r.m)
      .slice(0, 40),
    ro = !can("thresholds");
  return `<div class="callout blue">${ic("sliders", 18)}<div>Set a <b>minimum</b> and <b>maximum</b> stock level for each medicine. Alerts, dashboards and reorder suggestions update immediately.</div></div><div class="toolbar"><div class="sugwrap tb-s"><span class="si">${ic("search", 16)}</span><input id="th-q" class="input" placeholder="Search medicine…" value="${esc(q)}"></div><span class="muted">Showing ${l.length} of ${DB.meds.length}${ro ? " · read-only for your role" : ""}</span></div><div class="card"><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Medicine</th><th>Current</th><th>Status</th><th>Minimum</th><th>Maximum</th></tr></thead><tbody>${l
    .map((m) => {
      const st = stockStatus(m);
      return `<tr><td><div class="mcell">${medImg(m, 32)}<b>${esc(m.name)}</b></div></td><td><b>${sellable(m)}</b></td><td><span class="badge ${STATUS[st].cls}">${STATUS[st].label}</span></td><td><input class="input num" type="number" min="0" value="${m.min}" ${ro ? "disabled" : ""} onchange="A.setTh('${m.id}','min',this.value);refresh()"></td><td><input class="input num" type="number" min="0" value="${m.max}" ${ro ? "disabled" : ""} onchange="A.setTh('${m.id}','max',this.value)"></td></tr>`;
    })
    .join("")}</tbody></table></div></div>`;
}
PAGES.alerts = {
  title: "Low Stock Alerts",
  icon: "bell",
  render() {
    const t = S.al.tab;
    return `<div class="page-h"><div><h1>Alerts &amp; Notification Center</h1><p>Inventory is monitored continuously — alerts appear the moment a sale, delivery or adjustment changes the numbers.</p></div></div><div class="tabs">${[
      ["center", "Notification center", "bell"],
      ["reorder", "Smart reorder assistant", "sparkle"],
      ["th", "Stock thresholds", "sliders"],
    ]
      .map(
        ([k, n, i]) =>
          `<button class="${t === k ? "on" : ""}" onclick="A.alSet('tab','${k}')">${ic(i, 16)} ${n}</button>`,
      )
      .join(
        "",
      )}</div>${t === "center" ? alCenter() : t === "reorder" ? alReorder() : alThresholds()}`;
  },
  mount() {
    const q = $("#th-q");
    if (q)
      q.addEventListener(
        "input",
        debounce(() => {
          S.al.th = q.value;
          const p = q.selectionStart;
          refresh();
          const n = $("#th-q");
          n.focus();
          n.setSelectionRange(p, p);
        }, 220),
      );
  },
};

/* ---------- EXPIRY ---------- */
S.ex = { f: "risk" };
function expBatches() {
  const L = [];
  DB.meds.forEach((m) =>
    m.batches.forEach((b) => {
      if (b.qty > 0) {
        const d = batchDays(b);
        L.push({ m, b, d, k: expBucket(d), val: b.qty * m.purchase });
      }
    }),
  );
  return L.sort((a, b) => a.d - b.d);
}
A.exSet = (f) => {
  S.ex.f = f;
  refresh(false);
};
A.writeOff = (id) => {
  if (!needs("stock.adjust", "write off expired stock")) return;
  const m = medById(id);
  confirmBox(
    `Write off <b>${quarantined(m)}</b> expired unit(s) of <b>${esc(m.name)}</b>? They will be removed from the inventory and logged.`,
    () => {
      const q = writeOffExpired(id);
      toast(`${q} expired unit(s) of ${esc(m.name)} written off.`, "ok");
      refresh();
    },
    { yes: "Write off", danger: true, title: "Write off expired stock" },
  );
};
A.writeOffAll = () => {
  if (!needs("stock.adjust", "write off expired stock")) return;
  const ids = DB.meds.filter((m) => quarantined(m) > 0).map((m) => m.id);
  confirmBox(
    `Write off all quarantined expired stock (${ids.length} medicines)?`,
    () => {
      ids.forEach(writeOffExpired);
      toast("All expired stock written off.", "ok");
      refresh();
    },
    { yes: "Write off all", danger: true },
  );
};
PAGES.expiry = {
  title: "Expiry Monitoring",
  icon: "clock",
  render() {
    const L = expBatches(),
      by = (k) => L.filter((x) => x.k === k),
      f = S.ex.f,
      show =
        f === "all"
          ? L
          : f === "risk"
            ? L.filter((x) => x.k !== "safe")
            : by(f);
    const risk = sum(
        L.filter((x) => x.k !== "safe"),
        (x) => x.val,
      ),
      months = {};
    const t0 = T0();
    for (let i = 0; i < 12; i++) {
      const d = new Date(t0.getFullYear(), t0.getMonth() + i, 1);
      months[d.getFullYear() * 12 + d.getMonth()] = {
        l: d.toLocaleDateString("en-GB", { month: "short" }),
        v: 0,
      };
    }
    L.forEach((x) => {
      if (x.d < 0) return;
      const d = parseD(x.b.exp),
        k = d.getFullYear() * 12 + d.getMonth();
      if (months[k]) months[k].v += x.val;
    });
    const buckets = ["expired", "d7", "d30", "d90", "safe"],
      nQ = DB.meds.filter((m) => quarantined(m) > 0).length;
    return `<div class="page-h"><div><h1>Expiry Monitoring</h1><p>Every batch is classified automatically. Expired stock is quarantined and <b>can never be sold</b> through the system.</p></div>${nQ && can("stock.adjust") ? `<button class="btn danger" onclick="A.writeOffAll()">${ic("trash", 15)} Write off all expired</button>` : ""}</div>
    <div class="exp-cards">${buckets
      .map((k) => {
        const l = by(k),
          v = sum(l, (x) => x.val);
        return `<div class="ecard ${EXP[k].cls}" onclick="A.exSet('${k}')" style="--c:${EXP[k].color}"><small>${k === "expired" ? "Expired · quarantined" : k === "d7" ? "Expiring within 7 days" : k === "d30" ? "Expiring within 30 days" : k === "d90" ? "Expiring within 90 days" : "Safe"}</small><b>${l.length}</b><span>batches · ${fmt(sum(l, (x) => x.b.qty))} units</span><em>${k === "safe" ? "in good date" : money(v) + " at risk"}</em></div>`;
      })
      .join("")}</div>
    ${by("expired").length ? `<div class="callout red">${ic("shield", 18)}<div><b>QUARANTINE ACTIVE:</b> ${by("expired").length} expired batch(es) (${fmt(sum(by("expired"), (x) => x.b.qty))} units, ${money(sum(by("expired"), (x) => x.val))}) are blocked from sale. Do not dispense — write off after review.</div></div>` : ""}
    <div class="grid g-2">${cardH(
      "Inventory value at risk",
      "dollar",
      `<div class="donut-row">${donut({ data: buckets.filter((k) => k !== "safe").map((k) => ({ l: EXP[k].label, v: sum(by(k), (x) => x.val), color: EXP[k].color })), center: [short(risk), "ETB at risk"], size: 200 })}${legend(
        buckets
          .filter((k) => k !== "safe")
          .map((k) => ({
            l: EXP[k].label,
            v: sum(by(k), (x) => x.val),
            color: EXP[k].color,
          })),
        (v) => money(v),
      )}</div>`,
    )}${cardH("Value expiring by month (next 12 months)", "calendar", `<div class="chart-md">${barChart({ pts: Object.values(months).map((m) => ({ l: m.l, v: m.v, color: "#f59e0b", tip: `<b>${m.l}</b><br>${money(m.v)} reaches expiry` })), h: 250, yfmt: short })}</div>`)}</div>
    <div class="toolbar"><div class="seg">${[
      ["risk", "At risk"],
      ["expired", "Expired"],
      ["d7", "≤ 7 d"],
      ["d30", "≤ 30 d"],
      ["d90", "≤ 90 d"],
      ["all", "All batches"],
    ]
      .map(
        ([k, n]) =>
          `<button class="${f === k ? "on" : ""}" onclick="A.exSet('${k}')">${n}</button>`,
      )
      .join("")}</div><span class="muted">${show.length} batches</span></div>
    <div class="card"><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Medicine</th><th>Batch</th><th>Quantity</th><th>Expiry date</th><th>Days remaining</th><th>Status</th><th>Value at risk</th><th></th></tr></thead><tbody>${
      show
        .slice(0, 120)
        .map((x) => {
          const k = EXP[x.k];
          return `<tr class="${x.k === "expired" ? "row-red" : ""}"><td class="click" onclick="A.openMed('${x.m.id}')"><div class="mcell">${medImg(x.m, 34)}<div><b>${esc(x.m.name)}</b><small>${locShort(x.m.loc)}</small></div></div></td><td>${esc(x.b.no)}</td><td>${x.b.qty}</td><td>${fdate(parseD(x.b.exp))}</td><td>${x.d < 0 ? `<b class="red-t">${-x.d} days ago</b>` : `<div class="mini-bar"><div style="width:${clamp((x.d / 90) * 100, 3, 100)}%;background:${k.color}"></div></div> <b>${x.d}</b> d`}</td><td>${x.d < 0 ? '<span class="badge red">QUARANTINED — do not sell</span>' : `<span class="badge ${k.cls}">${k.label}</span>`}</td><td>${x.k === "safe" ? '<span class="muted">—</span>' : money(x.val)}</td><td>${x.d < 0 && can("stock.adjust") ? `<button class="btn sm ghost danger-t" onclick="A.writeOff('${x.m.id}')">Write off</button>` : ""}</td></tr>`;
        })
        .join("") ||
      '<tr><td colspan="8" class="center muted pad">No batches in this group.</td></tr>'
    }</tbody></table></div></div>`;
  },
};

/* ---------- ANALYTICS & REPORTS ---------- */
S.an = { tab: "daily", from: "", to: "" };
A.anTab = (t) => {
  S.an = { tab: t, from: "", to: "" };
  refresh(false);
};
A.anDate = (k, v) => {
  S.an[k] = v;
  refresh();
};
function anRange() {
  const t0 = T0().getTime();
  let a, b, label;
  const tab = S.an.tab,
    custom = S.an.from || S.an.to;
  if (custom) {
    a = S.an.from ? parseD(S.an.from).getTime() : t0 - 29 * DAY;
    b = (S.an.to ? parseD(S.an.to).getTime() : t0) + DAY;
    label = "Custom range";
    if (b <= a) b = a + DAY;
  } else if (tab === "daily") {
    a = t0;
    b = t0 + DAY;
    label = "Today";
  } else if (tab === "weekly") {
    a = t0 - 6 * DAY;
    b = t0 + DAY;
    label = "Last 7 days";
  } else {
    a = t0 - 29 * DAY;
    b = t0 + DAY;
    label = "Last 30 days";
  }
  const n = Math.round((b - a) / DAY);
  return { a, b, n, label, pa: a - n * DAY, pb: a };
}
function aggRange(a, b) {
  const tx = txsBetween(a, b);
  return { tx, n: tx.length, rev: sum(tx, (t) => t.total), u: sum(tx, units) };
}
function evVal(types, a, b, sign) {
  return sum(
    DB.moves.filter(
      (m) =>
        types.includes(m.type) &&
        m.ts >= a &&
        m.ts < b &&
        (sign === undefined || Math.sign(m.qty) === sign),
    ),
    (m) => Math.abs(m.qty) * (medById(m.med) || { purchase: 0 }).purchase,
  );
}
function soldCost(a, b) {
  let v = 0;
  for (let i = DB.txs.length - 1; i >= 0; i--) {
    const t = DB.txs[i];
    if (t.ts < a) break;
    if (t.ts >= b) continue;
    t.items.forEach((it) => {
      const m = medById(it[0]);
      if (m) v += it[1] * m.purchase;
    });
  }
  return v;
}
function flowData(a, b) {
  /* movement flow in value at purchase cost; a "net" node balances inflow vs outflow so the diagram is always meaningful */
  const sold = soldCost(a, b),
    rec = evVal(["received"], a, b),
    wo = evVal(["quarantined", "disposed"], a, b),
    ap = evVal(["adjusted"], a, b, 1),
    am = evVal(["adjusted"], a, b, -1);
  const inn = rec + ap,
    out = sold + wo + am,
    sources = [
      { l: "Deliveries received", v: rec, color: "#16a34a" },
      { l: "Adjusted (+)", v: ap, color: "#14b8a6" },
    ],
    sinks = [
      { l: "Sold to customers", v: sold, color: "#2563eb" },
      { l: "Expired / quarantined", v: wo, color: "#dc2626" },
      { l: "Adjusted (−)", v: am, color: "#f59e0b" },
    ];
  if (out > inn)
    sources.push({
      l: "Drawn from existing stock",
      v: out - inn,
      color: "#7c3aed",
    });
  else if (inn > out)
    sinks.push({ l: "Added to stock (net)", v: inn - out, color: "#7c3aed" });
  return {
    sources: sources.filter((x) => x.v > 0),
    sinks: sinks.filter((x) => x.v > 0),
  };
}
A.anCSV = () => {
  const r = anRange(),
    cur = aggRange(r.a, r.b),
    rows = [
      ["PHARMA SMART — Pharmacy Performance Report (fictional demo data)"],
      ["Period", r.label, iso(r.a), iso(r.b - DAY)],
      ["Revenue ETB", cur.rev],
      ["Transactions", cur.n],
      ["Units sold", cur.u],
      [],
      ["Date", "Revenue ETB", "Transactions", "Units"],
    ];
  dayAgg(r.a, r.b).forEach((d) => rows.push([iso(d.t), d.rev, d.tx, d.units]));
  rows.push([], ["Top medicines", "Units", "Revenue ETB"]);
  topMeds(r.a, r.b, 15).forEach((x) => rows.push([x.m.name, x.u, x.r]));
  rows.push([], ["Employee", "Transactions", "Revenue ETB"]);
  DB.staff.forEach((s) => {
    const t = cur.tx.filter((x) => x.emp === s.id);
    if (t.length) rows.push([s.name, t.length, sum(t, (x) => x.total)]);
  });
  download(
    "pharma-smart-report-" + S.an.tab + "-" + iso(Date.now()) + ".csv",
    toCSV(rows),
  );
  toast("Report exported as CSV.", "ok");
};
A.anPrint = () => {
  document.body.classList.add("printing-report");
  window.print();
  setTimeout(() => document.body.classList.remove("printing-report"), 500);
};
function medDaily14() {
  const t0 = T0().getTime(),
    o = {};
  for (let i = DB.txs.length - 1; i >= 0; i--) {
    const t = DB.txs[i];
    if (t.ts < t0 - 13 * DAY) break;
    const d = Math.floor((t.ts - (t0 - 13 * DAY)) / DAY);
    t.items.forEach((it) => {
      (o[it[0]] || (o[it[0]] = Array(14).fill(0)))[d] += it[1];
    });
  }
  return o;
}
PAGES.analytics = {
  title: "Analytics & Reports",
  icon: "chart",
  render() {
    const r = anRange(),
      cur = aggRange(r.a, r.b),
      prev =
        r.n === 1 && r.b > Date.now()
          ? aggRange(r.pa, r.pa + (Date.now() - r.a))
          : aggRange(r.pa, r.pb),
      tab = S.an.tab,
      custom = S.an.from || S.an.to,
      one = r.n === 1;
    const days = dayAgg(r.a, r.b),
      top = topMeds(r.a, r.b, 8),
      least = topMeds(r.a, r.b, 400, true).slice(0, 6),
      best = top[0];
    const lowMeds = DB.meds.filter((m) => stockStatus(m) !== "ok"),
      expN = DB.meds.reduce(
        (a, m) =>
          a + m.batches.filter((b) => b.qty > 0 && batchDays(b) <= 30).length,
        0,
      );
    /* series: hourly for a single day, daily otherwise */
    let pts, pts2, bars;
    if (one) {
      const hr = Array.from({ length: 13 }, () => ({ rev: 0, tx: 0 }));
      cur.tx.forEach((t) => {
        const h = new Date(t.ts).getHours() - 8;
        if (h >= 0 && h < 13) {
          hr[h].rev += t.total;
          hr[h].tx++;
        }
      });
      pts = hr.map((x, i) => ({
        l: 8 + i + ":00",
        v: x.rev,
        tip: `<b>${8 + i}:00–${9 + i}:00</b><br>Revenue: ${money(x.rev)}<br>Transactions: ${x.tx}`,
      }));
      pts2 = hr.map((x) => ({ l: "", v: x.tx }));
      bars = hr.map((x, i) => ({
        l: 8 + i + "h",
        v: x.tx,
        color: "#2563eb",
        tip: `<b>${8 + i}:00</b><br>${x.tx} transactions`,
      }));
    } else {
      pts = days.map((d) => ({ l: lbl(d.t), v: d.rev, tip: dayTip(d) }));
      pts2 = days.map((d) => ({ l: "", v: d.tx }));
      bars = days.map((d) => ({
        l: lbl(d.t),
        v: d.rev,
        color: "#2563eb",
        tip: dayTip(d),
      }));
    }
    /* category revenue */
    const cr = {};
    cur.tx.forEach((t) =>
      t.items.forEach((i) => {
        const m = medById(i[0]);
        if (m) cr[m.cat] = (cr[m.cat] || 0) + i[1] * i[2];
      }),
    );
    const crL = Object.entries(cr).sort((a, b) => b[1] - a[1]),
      catData = crL
        .slice(0, 8)
        .map(([c, v]) => ({ l: CATS[c].name, v, color: CATS[c].color }));
    if (crL.length > 8)
      catData.push({
        l: "Other",
        v: sum(crL.slice(8), (x) => x[1]),
        color: "#94a3b8",
      });
    /* heatmap last 28 days */
    const hm = Array.from({ length: 7 }, () => Array(13).fill(0)),
      from28 = T0().getTime() - 27 * DAY;
    for (let i = DB.txs.length - 1; i >= 0; i--) {
      const t = DB.txs[i];
      if (t.ts < from28) break;
      const d = new Date(t.ts),
        h = d.getHours() - 8;
      if (h >= 0 && h < 13) hm[(d.getDay() + 6) % 7][h]++;
    }
    /* treemap inventory value by category */
    const iv = {};
    DB.meds.forEach(
      (m) => (iv[m.cat] = (iv[m.cat] || 0) + sellable(m) * m.purchase),
    );
    const tm = Object.entries(iv).map(([c, v]) => ({
      l: CATS[c].name,
      v,
      color: CATS[c].color,
      sub: money(v),
      tip: `<b>${esc(CATS[c].name)}</b><br>${money(v)} at cost`,
    }));
    const okPct =
        (DB.meds.filter((m) => stockStatus(m) === "ok").length /
          DB.meds.length) *
        100,
      availPct =
        (DB.meds.filter((m) => sellable(m) > 0).length / DB.meds.length) * 100,
      batches = expBatches(),
      safePct =
        (batches.filter((x) => x.k === "safe").length /
          Math.max(batches.length, 1)) *
        100;
    const bulAll = DB.meds
        .filter((m) => m.min > 0)
        .map((m) => ({ m, q: sellable(m) }))
        .sort((a, b) => a.q / a.m.min - b.q / b.m.min),
      bul = bulAll
        .filter((x) => x.q === 0)
        .slice(0, 3)
        .concat(bulAll.filter((x) => x.q > 0).slice(0, 7));
    /* weekly inventory movement: last 8 weeks */
    const wk = Array.from({ length: 8 }, (_, i) => ({
      a: T0().getTime() - (7 - i) * 7 * DAY - 6 * DAY + 7 * DAY * 0,
      rec: 0,
      sold: 0,
      adj: 0,
      q: 0,
    }));
    const wkStart = T0().getTime() + DAY - 56 * DAY;
    wk.forEach((w, i) => {
      w.a = wkStart + i * 7 * DAY;
    });
    DB.moves.forEach((m) => {
      const i = Math.floor((m.ts - wkStart) / (7 * DAY));
      if (i < 0 || i > 7) return;
      if (m.type === "received") wk[i].rec += m.qty;
      else if (m.type === "adjusted") wk[i].adj += Math.abs(m.qty);
      else wk[i].q += Math.abs(m.qty);
    });
    for (let i = DB.txs.length - 1; i >= 0; i--) {
      const t = DB.txs[i],
        j = Math.floor((t.ts - wkStart) / (7 * DAY));
      if (j < 0) break;
      if (j <= 7) wk[j].sold += units(t);
    }
    const fr =
        r.n < 7 ? { a: T0().getTime() - 29 * DAY, b: T0().getTime() + DAY } : r,
      fd = flowData(fr.a, fr.b);
    /* employees */
    const em = DB.staff
      .map((s) => {
        const t = cur.tx.filter((x) => x.emp === s.id);
        return { s, n: t.length, rev: sum(t, (x) => x.total) };
      })
      .filter((x) => x.n)
      .sort((a, b) => b.rev - a.rev);
    /* orders funnel */
    const of = ORDER_STATUS.map((s) => ({
      l: s,
      v: DB.orders.filter((o) => o.status === s).length,
      color: OSTYLE[s][1],
    }));
    /* radar */
    const rc = crL.slice(0, 6).map((x) => x[0]),
      mxr = Math.max(...rc.map((c) => cr[c]), 1),
      rad = {
        axes: rc.map((c) => CATS[c].name.split(/[ ,&]+/)[0]),
        series: [
          {
            name: "Revenue (relative)",
            color: "#0d9488",
            vals: rc.map((c) => cr[c] / mxr),
          },
          {
            name: "Healthy stock",
            color: "#2563eb",
            vals: rc.map((c) => {
              const l = DB.meds.filter((m) => m.cat === c);
              return (
                l.filter((m) => stockStatus(m) === "ok").length /
                Math.max(l.length, 1)
              );
            }),
          },
          {
            name: "Margin",
            color: "#f59e0b",
            vals: rc.map((c) => {
              const l = DB.meds.filter((m) => m.cat === c);
              return Math.min(
                sum(l, (m) => (m.price - m.purchase) / m.price) /
                  Math.max(l.length, 1) /
                  0.4,
                1,
              );
            }),
          },
        ],
      };
    /* demand */
    const dt = demandTrends(14),
      up = dt
        .filter((x) => x.dir === "up")
        .sort((a, b) => b.c - b.p - (a.c - a.p))
        .slice(0, 5),
      dn = dt
        .filter((x) => x.dir === "down")
        .sort((a, b) => a.c - a.p - (b.c - b.p))
        .slice(0, 5),
      md = medDaily14(),
      re = reorderSuggestions().slice(0, 5);
    const growth = delta(cur.rev, prev.rev);
    const tile = (k, v, s, c = "") =>
      `<div class="rt ${c}"><small>${k}</small><b>${v}</b><span>${s || ""}</span></div>`;
    const summ =
      tab === "daily" && !custom
        ? [
            ["Total medicines sold", fmt(cur.u) + " units"],
            ["Total transactions", cur.n],
            ["Total revenue", money(cur.rev)],
            ["Total customers served", cur.n],
            ["Top-selling medicine", best ? best.m.name : "—"],
            ["Low-stock medicines", lowMeds.length],
            ["Expiring medicines", expN + " batches"],
          ]
        : tab === "weekly" && !custom
          ? [
              ["Weekly revenue", money(cur.rev)],
              ["Weekly transactions", cur.n],
              [
                "Sales trend",
                (growth >= 0 ? "▲ " : "▼ ") +
                  Math.abs(growth).toFixed(1) +
                  "% vs previous week",
              ],
              [
                "Popular medicines",
                top
                  .slice(0, 3)
                  .map((x) => x.m.name.split(" ")[0])
                  .join(", ") || "—",
              ],
              [
                "Inventory changes",
                fmt(sum(wk.slice(-1), (w) => w.rec + w.adj + w.q)) +
                  " units moved (non-sales)",
              ],
            ]
          : [
              [custom ? "Period revenue" : "Monthly revenue", money(cur.rev)],
              [
                "Sales growth",
                (growth >= 0 ? "▲ " : "▼ ") +
                  Math.abs(growth).toFixed(1) +
                  "% vs previous period",
              ],
              [
                "Medicine demand",
                fmt(cur.u) +
                  " units · " +
                  (up[0] ? up[0].m.name.split(" ")[0] + " rising" : "stable"),
              ],
              [
                "Inventory performance",
                Math.round(okPct) +
                  "% healthy · turnover " +
                  (sum(DB.meds, (m) => sellable(m) * m.purchase)
                    ? (
                        soldCost(r.a, r.b) /
                        sum(DB.meds, (m) => sellable(m) * m.purchase)
                      ).toFixed(2)
                    : 0) +
                  "×",
              ],
              ["Total transactions", cur.n],
            ];
    return `<div class="page-h"><div><h1>Analytics &amp; Reports</h1><p>Every figure is calculated from the recorded demonstration transactions — nothing is hard-coded.</p></div><div class="row-g wrap"><button class="btn ghost" onclick="A.anCSV()">${ic("download", 15)} Export CSV</button><button class="btn primary" onclick="A.anPrint()">${ic("printer", 15)} Print report</button></div></div>
    <div class="toolbar"><div class="seg">${[
      ["daily", "Daily report"],
      ["weekly", "Weekly report"],
      ["monthly", "Monthly report"],
    ]
      .map(
        ([k, n]) =>
          `<button class="${tab === k && !custom ? "on" : ""}" onclick="A.anTab('${k}')">${n}</button>`,
      )
      .join(
        "",
      )}</div><label class="inl">From <input type="date" class="input" value="${S.an.from}" max="${iso(Date.now())}" onchange="A.anDate('from',this.value)"></label><label class="inl">To <input type="date" class="input" value="${S.an.to}" max="${iso(Date.now())}" onchange="A.anDate('to',this.value)"></label>${custom ? `<button class="btn ghost sm" onclick="A.anTab('${tab}')">Clear dates</button>` : ""}<span class="muted tb-r">${r.label}: ${fdate(r.a)}${r.n > 1 ? " – " + fdate(r.b - DAY) : ""}</span></div>
    <div class="print-only rpt-h"><h2>PHARMA SMART — Pharmacy Performance Report</h2><p>${r.label} · ${fdate(r.a)}${r.n > 1 ? " – " + fdate(r.b - DAY) : ""} · Generated ${fdt(Date.now())} · Fictional demonstration data</p></div>
    <div class="card pad rpt-sum"><div class="card-h"><h3>${ic("file", 18)} ${tab === "daily" && !custom ? "DAILY REPORT" : tab === "weekly" && !custom ? "WEEKLY REPORT" : custom ? "CUSTOM PERIOD REPORT" : "MONTHLY REPORT"}</h3><span class="muted">${r.label}</span></div><div class="rt-grid">${summ.map(([k, v], i) => tile(k, v, "", i === 2 ? "hi" : "")).join("")}</div></div>
    <div class="kpi-row six"><div class="kpi green"><small>Revenue</small><b>${money(cur.rev)}</b><span>${dTag(delta(cur.rev, prev.rev))} vs previous</span></div><div class="kpi blue"><small>Transactions</small><b>${cur.n}</b><span>${dTag(delta(cur.n, prev.n))}</span></div><div class="kpi purple"><small>Units sold</small><b>${fmt(cur.u)}</b><span>${dTag(delta(cur.u, prev.u))}</span></div><div class="kpi teal"><small>Average basket</small><b>${money(cur.n ? cur.rev / cur.n : 0)}</b><span>per transaction</span></div><div class="kpi amber"><small>Inventory value</small><b>${money(sum(DB.meds, (m) => sellable(m) * m.purchase))}</b><span>at cost</span></div><div class="kpi orange"><small>Pending orders</small><b>${DB.orders.filter((o) => o.status === "Pending").length}</b><span>online</span></div></div>
    <div class="grid g-main">${cardH(one ? "Hourly sales performance" : "Sales performance", "chart", `<div class="chart-lg">${areaChart({ pts, pts2 })}</div><div class="chart-leg"><span><i style="background:#0d9488"></i>Revenue (ETB)</span><span><i class="dash" style="border-color:#2563eb"></i>Transactions</span></div>`)}${cardH("Revenue by category", "layers", `<div class="donut-col">${donut({ data: catData, center: [short(cur.rev), "ETB revenue"], size: 190 })}${legend(catData, (v) => short(v))}</div>`)}</div>
    <div class="grid g-2">${cardH(one ? "Transactions per hour" : "Revenue by day", "activity", `<div class="chart-md">${one ? barChart({ pts: bars, h: 250 }) : barChart({ pts: bars, line: days.map((d) => ({ l: "", v: d.tx, tip: `<b>${fdate(d.t, { day: "2-digit", month: "short" })}</b><br>${d.tx} transactions` })), h: 250 })}</div>`)}${cardH(
      "Inventory movement (weekly units)",
      "truck",
      `<div class="chart-md">${stackedBars({
        labels: wk.map((w) => fdate(w.a, { day: "2-digit", month: "short" })),
        series: [
          { name: "Received", color: "#16a34a", vals: wk.map((w) => w.rec) },
          { name: "Sold", color: "#2563eb", vals: wk.map((w) => w.sold) },
          { name: "Adjusted", color: "#f59e0b", vals: wk.map((w) => w.adj) },
          {
            name: "Quarantined / written off",
            color: "#dc2626",
            vals: wk.map((w) => w.q),
          },
        ],
        h: 250,
      })}</div><div class="chart-leg"><span><i style="background:#16a34a"></i>Received</span><span><i style="background:#2563eb"></i>Sold</span><span><i style="background:#f59e0b"></i>Adjusted</span><span><i style="background:#dc2626"></i>Quarantined</span></div>`,
    )}</div>
    <div class="grid g-2">${cardH("Top-selling medicines", "star", top.length ? hbars({ items: top.map((x) => ({ l: x.m.name, v: x.u, sub: money(x.r), tip: `<b>${esc(x.m.name)}</b><br>${x.u} units · ${money(x.r)}` })) }) : '<p class="muted">No sales in this period.</p>')}${cardH("Least-selling medicines", "down", least.length ? hbars({ items: least.map((x) => ({ l: x.m.name, v: x.u, sub: money(x.r), color: "#94a3b8" })) }) : '<p class="muted">No sales in this period.</p>')}</div>
    <div class="grid g-3 gauges">${cardH("Inventory health", "heart", gauge({ pct: okPct, label: "Medicines at healthy stock", sub: `${DB.meds.filter((m) => stockStatus(m) === "ok").length} of ${DB.meds.length}`, color: okPct > 80 ? "#16a34a" : okPct > 60 ? "#f59e0b" : "#dc2626" }), "center")}${cardH("Stock availability", "package", gauge({ pct: availPct, label: "Medicines available to sell", sub: `${DB.meds.filter((m) => sellable(m) <= 0).length} out of stock`, color: "#2563eb" }), "center")}${cardH("Expiry safety", "clock", gauge({ pct: safePct, label: "Batches in safe date", sub: `${batches.filter((x) => x.k === "expired").length} expired · ${batches.filter((x) => x.k === "d7").length} within 7 days`, color: "#0d9488" }), "center")}</div>
    ${cardH("Inventory movement flow — " + (r.n < 7 ? "last 30 days" : "selected period") + " (value at cost)", "layers", `<div class="chart-flow">${flowDiagram(fd)}</div><p class="muted">Follow the money-at-cost: deliveries flow in; sales, expired/quarantined stock and adjustments flow out. Purple shows the net change in stock held.</p>`)}
    <div class="grid g-2">${cardH("When customers come — hour × weekday heatmap (28 days)", "clock", heatmap({ rows: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], cols: Array.from({ length: 13 }, (_, i) => 8 + i), m: hm }))}${cardH("Inventory value by category (treemap)", "dollar", treemap({ items: tm, h: 290 }))}</div>
    <div class="grid g-2">${cardH("Stock level chart — lowest vs minimum", "bell", stockBullets(bul))}${cardH("Category performance radar", "target", rc.length > 2 ? `<div class="radar-row">${radar(rad)}<div class="legend col">${rad.series.map((s) => `<div><i style="background:${s.color}"></i><span>${s.name}</span></div>`).join("")}</div></div>` : '<p class="muted">Not enough category data for this period.</p>')}</div>
    <div class="grid g-3">${cardH("Staff performance", "users", em.length ? hbars({ items: em.map((x) => ({ l: x.s.name, v: x.rev, sub: x.n + " transactions", tip: `<b>${esc(x.s.name)}</b><br>${x.n} transactions · ${money(x.rev)}` })), fmtv: short }) : '<p class="muted">No transactions.</p>')}${cardH("Online order pipeline", "cart", funnel({ stages: of }))}${cardH("Customers served", "users", `<div class="ring-row">${ring({ pct: cur.n ? (cur.tx.filter((t) => t.cus).length / cur.n) * 100 : 0, color: "#db2777", size: 96 })}<div><b>${cur.tx.filter((t) => t.cus).length}</b> registered customers<br><b>${cur.tx.filter((t) => !t.cus).length}</b> walk-in<br><small class="muted">${cur.n} customer visits in period</small></div></div>`)}</div>
    <div class="grid g-2">${cardH("Medicine demand analysis (14 days vs previous 14)", "trend", `<div class="demand"><div><h5 class="up-t">${ic("up", 15)} Rising demand</h5>${up.map((x) => `<div class="dm" onclick="A.openMed('${x.m.id}')"><span><b>${esc(x.m.name)}</b><small>${x.p} → ${x.c} units</small></span>${spark(md[x.m.id] || [0, 0], "#16a34a", 70, 26)}<em class="up-t">+${x.ch.toFixed(0)}%</em></div>`).join("") || '<p class="muted">None</p>'}</div><div><h5 class="dn-t">${ic("down", 15)} Falling demand</h5>${dn.map((x) => `<div class="dm" onclick="A.openMed('${x.m.id}')"><span><b>${esc(x.m.name)}</b><small>${x.p} → ${x.c} units</small></span>${spark(md[x.m.id] || [0, 0], "#dc2626", 70, 26)}<em class="dn-t">${x.ch.toFixed(0)}%</em></div>`).join("") || '<p class="muted">None</p>'}</div></div>`.replace("ic(", "ic("))}${cardH("Smart reorder assistant", "sparkle", `<div class="alist">${re.map((x) => `<div class="al ${x.pr === "urgent" ? "red" : "amber"}" onclick="A.openMed('${x.m.id}')"><i>${ic("sparkle", 16)}</i><div><b>${esc(x.m.name)}</b><small>${esc(x.text)}</small></div><span class="badge ${x.pr === "urgent" ? "red" : "amber"}">+${x.qty}</span></div>`).join("") || '<p class="muted">No reorders needed.</p>'}</div><a class="link" onclick="S.al.tab='reorder';A.nav('alerts')">Open full assistant →</a>`)}</div>`;
  },
};
ICONS.trend = ICONS.up;

/* ---------- STAFF ---------- */
S.stf = { tab: "team", q: "", t: "" };
A.stfSet = (k, v) => {
  S.stf[k] = v;
  refresh(false);
};
A.addStaff = () => {
  if (!needs("staff.manage", "manage staff")) return;
  modal({
    title: `${ic("user", 20)} Add employee`,
    size: "sm",
    body: `<div class="field"><label>Full name *</label><input id="sf-n" class="input"></div><div class="field"><label>Role *</label><select id="sf-r" class="select">${Object.entries(
      ROLES,
    )
      .map(([k, r]) => `<option value="${k}">${r.label}</option>`)
      .join(
        "",
      )}</select></div><div class="field"><label>Email *</label><input id="sf-e" class="input" placeholder="name@pharmasmart.demo"></div><div class="field"><label>Phone</label><input id="sf-p" class="input" placeholder="+251 9XX XXX XXX"></div><div id="form-err" class="form-err"></div><p class="fine">Demo password for new accounts: demo123</p>`,
    foot: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.saveStaff()">Create account</button>`,
  });
};
A.saveStaff = () => {
  clearErr();
  const n = fv("sf-n"),
    e = fv("sf-e").toLowerCase();
  if (n.length < 3) return ferr("sf-n", "Enter the employee’s full name.");
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(e))
    return ferr("sf-e", "Enter a valid email address.");
  if (DB.staff.some((s) => s.email === e))
    return ferr("sf-e", "That email is already used.");
  const id = "STF-" + String(DB.staff.length + 1).padStart(3, "0");
  DB.staff.push({
    id,
    name: n,
    short: n.split(" ")[0],
    role: fv("sf-r"),
    email: e,
    phone: fv("sf-p") || "—",
    status: "active",
    joined: iso(Date.now()),
  });
  logAct("staff", `Created ${ROLES[fv("sf-r")].label} account for ${n}`);
  save();
  closeModal();
  toast(`Account created for <b>${esc(n)}</b> (${id}).`, "ok");
  refresh();
};
A.toggleStaff = (id) => {
  if (!needs("staff.manage", "manage staff")) return;
  const s = staffById(id);
  if (s.id === S.user.id)
    return toast("You cannot deactivate your own account.", "warn");
  s.status = s.status === "active" ? "inactive" : "active";
  logAct(
    "staff",
    `${s.status === "active" ? "Activated" : "Deactivated"} account of ${s.name}`,
  );
  save();
  refresh();
};
const CAPS = [
  ["Add / edit medicines", "meds.add"],
  ["Delete medicines", "meds.delete"],
  ["Register deliveries", "stock.add"],
  ["Adjust inventory", "stock.adjust"],
  ["Process sales", "sell"],
  ["Dispense prescription medicines", "sell.rx"],
  ["Register customers", "customers.add"],
  ["Manage online orders", "orders.manage"],
  ["Set stock thresholds", "thresholds"],
  ["Record stock counts", "counts.record"],
  ["Approve count discrepancies", "counts.approve"],
  ["View analytics & reports", "analytics"],
  ["Manage staff & settings", "staff.manage"],
];
PAGES.staff = {
  title: "Pharmacy Staff",
  icon: "shield",
  render() {
    const t = S.stf.tab,
      from = Date.now() - 30 * DAY,
      perf = {};
    for (let i = DB.txs.length - 1; i >= 0; i--) {
      const x = DB.txs[i];
      if (x.ts < from) break;
      const e = perf[x.emp] || (perf[x.emp] = { n: 0, r: 0 });
      e.n++;
      e.r += x.total;
    }
    let body;
    if (t === "team")
      body = `<div class="staff-grid">${DB.staff
        .map((s) => {
          const p = perf[s.id] || { n: 0, r: 0 };
          return `<div class="scard ${s.status !== "active" ? "off" : ""}">${avatar(s, 64)}<h4>${esc(s.name)}</h4><span class="badge ${{ admin: "blue", pharmacist: "teal", inventory: "purple", cashier: "orange" }[s.role]}">${ROLES[s.role].label}</span><div class="sc-i"><div>${ic("user", 14)} ${s.id}</div><div>${ic("mail", 14)} ${esc(s.email)}</div><div>${ic("phone", 14)} ${esc(s.phone)}</div></div><div class="sc-s"><div><b>${p.n}</b><small>sales · 30d</small></div><div><b>${short(p.r)}</b><small>ETB</small></div></div><div class="sc-f"><span class="badge ${s.status === "active" ? "green" : "gray"}">${cap(s.status)}</span>${can("staff.manage") ? `<button class="btn sm ghost" onclick="A.toggleStaff('${s.id}')">${s.status === "active" ? "Deactivate" : "Activate"}</button>` : ""}</div></div>`;
        })
        .join("")}</div>`;
    else if (t === "roles")
      body = `<div class="card"><div class="tbl-wrap"><table class="tbl roles"><thead><tr><th>Capability</th>${Object.values(
        ROLES,
      )
        .map((r) => `<th>${r.label}</th>`)
        .join("")}</tr></thead><tbody>${CAPS.map(
        ([n, p]) =>
          `<tr><td>${n}</td>${Object.values(ROLES)
            .map(
              (r) =>
                `<td class="center">${r.can.includes("*") || r.can.includes(p) ? `<span class="yes">${ic("check", 16)}</span>` : '<span class="no">—</span>'}</td>`,
            )
            .join("")}</tr>`,
      ).join(
        "",
      )}</tbody></table></div></div><div class="grid g-4">${Object.entries(
        ROLES,
      )
        .map(
          ([k, r]) =>
            `<div class="card pad"><h4>${r.label}</h4><p class="muted">${r.desc}</p><small>${r.pages.length} modules: ${r.pages.map((p) => NAV.find((n) => n[0] === p)[1].split(" ")[0]).join(", ")}</small></div>`,
        )
        .join("")}</div>`;
    else {
      const q = S.stf.q.toLowerCase(),
        ty = S.stf.t;
      const l = DB.log.filter(
        (x) =>
          (!ty || x.type.split(".")[0] === ty) &&
          (!q || (x.user + x.text).toLowerCase().includes(q)),
      );
      body = `<div class="toolbar"><div class="sugwrap tb-s"><span class="si">${ic("search", 15)}</span><input class="input" placeholder="Search activity…" value="${esc(S.stf.q)}" oninput="S.stf.q=this.value;A.logDraw()"></div><select class="select" onchange="A.stfSet('t',this.value)"><option value="">All activity</option>${[
        ["med", "Medicine added / modified"],
        ["stock", "Inventory updates"],
        ["sale", "Transactions"],
        ["customer", "Customers registered"],
        ["order", "Orders"],
        ["alert", "Alerts"],
        ["staff", "Staff"],
      ]
        .map(
          ([v, n]) =>
            `<option value="${v}" ${ty === v ? "selected" : ""}>${n}</option>`,
        )
        .join("")}</select></div><div class="card" id="log-card"></div>`;
    }
    return `<div class="page-h"><div><h1>Pharmacy Staff</h1><p>Role-based access, demo accounts and a complete audit trail.</p></div>${can("staff.manage") ? `<button class="btn primary" onclick="A.addStaff()">${ic("plus", 16)} Add employee</button>` : ""}</div><div class="tabs">${[
      ["team", "Team", "users"],
      ["roles", "Roles & permissions", "lock"],
      ["log", "Activity log", "history"],
    ]
      .map(
        ([k, n, i]) =>
          `<button class="${t === k ? "on" : ""}" onclick="A.stfSet('tab','${k}')">${ic(i, 16)} ${n}</button>`,
      )
      .join(
        "",
      )}</div>${t === "team" ? `<div class="callout blue">${ic("info", 18)}<div>Demo accounts (password <b>demo123</b>): admin@, pharmacist@, inventory@, cashier@<b>pharmasmart.demo</b>. Use the profile menu (top right) to switch roles instantly.</div></div>` : ""}${body}`;
  },
  mount() {
    A.logDraw = () => {
      const c = $("#log-card");
      if (!c) return;
      const q = S.stf.q.toLowerCase(),
        ty = S.stf.t,
        l = DB.log.filter(
          (x) =>
            (!ty || x.type.split(".")[0] === ty) &&
            (!q || (x.user + x.text).toLowerCase().includes(q)),
        );
      c.innerHTML = `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Time</th><th>User</th><th>Role</th><th>Action</th></tr></thead><tbody>${
        l
          .slice(0, 100)
          .map(
            (x) =>
              `<tr><td class="muted">${fdt(x.ts)}</td><td><b>${esc(x.user)}</b></td><td>${esc((ROLES[x.role] || {}).label || "")}</td><td>${esc(x.text)}</td></tr>`,
          )
          .join("") ||
        '<tr><td colspan="4" class="center muted pad">Nothing found.</td></tr>'
      }</tbody></table></div><div class="tx-sum muted">${l.length} entries${l.length > 100 ? " · showing 100" : ""}</div>`;
    };
    if (S.stf.tab === "log") A.logDraw();
  },
};

/* ---------- SETTINGS ---------- */
A.saveSettings = () => {
  const n = fv("st-n"),
    l = +fv("st-l");
  if (n.length < 2) return toast("Enter a pharmacy name.", "err");
  if (!(l >= 1 && l <= 60)) return toast("Lead time must be 1–60 days.", "err");
  DB.settings.name = n;
  DB.settings.lead = l;
  logAct("settings", "Updated pharmacy settings");
  save();
  toast("Settings saved.", "ok");
  refresh();
};
A.exportAll = () => {
  download(
    "pharma-smart-demo-data.json",
    JSON.stringify({ ...DB, meds: DB.meds.map(slimMed) }, null, 1),
    "application/json",
  );
  toast("Full demo dataset exported.", "ok");
};
A.resetAll = () =>
  confirmBox(
    "Reset <b>all</b> demonstration data (inventory, sales, orders, customers, activity) to the original fictional dataset?",
    () => {
      resetDemo();
      S.user = DB.staff.find((s) => s.id === S.user.id) || DB.staff[0];
      toast("Demo data reset to the original dataset.", "ok");
      refresh(false);
    },
    { yes: "Reset demo data", danger: true, title: "Reset demo" },
  );
PAGES.settings = {
  title: "Settings",
  icon: "sliders",
  render() {
    const sz = (JSON.stringify(DB).length / 1024).toFixed(0);
    return `<div class="page-h"><div><h1>Settings</h1><p>Pharmacy profile, reorder parameters and demo-data tools.</p></div></div><div class="grid g-2">${cardH("Pharmacy profile", "store", `<div class="field"><label>Pharmacy name</label><input id="st-n" class="input" value="${esc(DB.settings.name)}"></div><div class="field"><label>Supplier lead time (days) — used by the reorder assistant</label><input id="st-l" class="input" type="number" min="1" max="60" value="${DB.settings.lead}"></div><div class="field"><label>Currency</label><input class="input" value="Ethiopian Birr (ETB)" disabled></div><button class="btn primary" onclick="A.saveSettings()">Save settings</button>`)}${cardH("Demonstration data", "refresh", `<p class="muted">All data is fictional and stored in this browser (localStorage, ~${sz} KB). The data layer is modular so a real backend can replace it later.</p><div class="act-row"><button class="btn ghost" onclick="A.exportAll()">${ic("download", 15)} Export all data (JSON)</button><button class="btn danger" onclick="A.resetAll()">${ic("refresh", 15)} Reset demo data</button><button class="btn primary" onclick="Demo.start()">${ic("play", 15)} Explore the Smart Pharmacy</button></div>`)}</div>
    ${cardH("Prototype vs. production-ready system", "shield", `<div class="cmp-grid"><div class="cmp now"><h4>This prototype</h4><ul><li>Fictional data, local browser storage</li><li>Demo accounts; no real authentication</li><li>Role-based screens, audit log, prescription checkbox workflow</li><li>Expired stock quarantine and sale blocking</li><li>No payments, no real online sale of medicines, no clinical advice</li></ul></div><div class="cmp prod"><h4>A certified deployment would need</h4><ul><li>Secure server, database and encrypted backups</li><li>Real identity management and tamper-proof audit trails</li><li>Regulatory approval, e-prescription and controlled-drug registers</li><li>Privacy-law compliance and data-protection officer</li><li>Licensed online sale, payments and supplier integrations</li></ul></div></div>`)}
    ${cardH(
      "Demo accounts",
      "users",
      `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Role</th><th>Email</th><th>Password</th><th></th></tr></thead><tbody>${[
        "admin",
        "pharmacist",
        "inventory",
        "cashier",
      ]
        .map((r) => {
          const s = DB.staff.find((x) => x.role === r);
          return `<tr><td><b>${ROLES[r].label}</b><small class="muted block">${ROLES[r].desc}</small></td><td>${s.email}</td><td>demo123</td><td><button class="btn sm ghost" onclick="A.switchUser('${s.id}')">Switch</button></td></tr>`;
        })
        .join("")}</tbody></table></div>`,
    )}`;
  },
};
/* =====================================================================
   GUIDED DEMONSTRATION  ·  "EXPLORE THE SMART PHARMACY"  (interactive, drives the real app)
   ===================================================================== */
const Demo = (() => {
  const D = { on: false, i: 0, tok: 0, auto: false, did: {}, timer: null };
  const PCM = "Paracetamol 500mg";
  const sleep = (ms) =>
    new Promise((res, rej) => {
      const t = D.tok;
      setTimeout(() => (D.tok === t ? res() : rej("cancel")), ms);
    });
  const pcm = () => DB.meds.find((m) => m.name === PCM);
  async function typeInto(el, text, ms = 62) {
    el.focus();
    el.value = "";
    for (const ch of text) {
      el.value += ch;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      await sleep(ms);
    }
  }
  function flash(sel) {
    const el = typeof sel === "string" ? $(sel) : sel;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("demo-hl");
    setTimeout(() => el.classList.remove("demo-hl"), 3200);
  }
  async function waitFor(sel, t = 3000) {
    const s = Date.now();
    while (Date.now() - s < t) {
      const e = $(sel);
      if (e) return e;
      await sleep(60);
    }
    return null;
  }
  function prepare() {
    /* make sure the story works: Paracetamol sits just above its minimum so 5 sales trigger a low-stock alert */
    const m = pcm();
    if (!m) return;
    const q = sellable(m);
    if (q < 21 || q > 24) {
      const prev = S.user;
      S.user = DB.staff[0];
      adjustStock(m.id, 24, "Demo preparation");
      S.user = prev;
    }
    CART.items = [];
    CART.customer = null;
    CART.rxOk = false;
    S.disc = {
      q: "",
      avail: "",
      cat: "",
      brand: "",
      min: "",
      max: "",
      rx: "",
      exp: false,
      sort: "rel",
      sel: null,
      page: 1,
    };
    SHELF.sel = null;
    SHELF.sec = "A";
    D.did = {};
    window.__heldAlerts = null;
    save();
  }
  const STEPS = [
    {
      t: "Search for Paracetamol 500mg",
      d: "A customer asks for a medicine. Instead of walking the shelves, the pharmacist types a few letters — smart search understands names, brands, generics and typos.",
      async run() {
        A.nav("discovery");
        await sleep(500);
        const q = await waitFor("#d-q");
        await typeInto(q, "paracet");
        flash(".search-hero");
        await sleep(1700);
        await typeInto(q, "Paracetamol 500mg", 40);
        await sleep(700);
      },
    },
    {
      t: "Image, price, quantity & exact shelf location",
      d: "One click shows the medicine image, price, available quantity and the exact Section · Rack · Shelf · Column · Bin — with a visual location indicator.",
      async run() {
        A.nav("discovery");
        await sleep(450);
        S.disc.q = PCM;
        S.disc.sel = pcm().id;
        refresh(false);
        await sleep(400);
        const q = $("#d-q");
        if (q) q.value = PCM;
        $("#d-sug") && $("#d-sug").classList.remove("on");
        flash("#disc-hero");
        await sleep(2500);
      },
    },
    {
      t: "Locate it on the 3D pharmacy shelf",
      d: "The 3D model rotates to the correct wall unit and lights up the exact rack, shelf level and bin. Drag to rotate, scroll to zoom.",
      async run() {
        SHELF.sel = null;
        SHELF.focusId = pcm().id;
        A.nav("shelf");
        await sleep(1800);
        flash("#stage");
        await sleep(900);
        A.cam("right");
        await sleep(1100);
        A.cam("left");
        await sleep(900);
        A.cam("left");
        await sleep(1100);
        A.cam("right");
        await sleep(500);
      },
    },
    {
      t: "Register a sale of 5 units",
      d: "The pharmacist enters the quantity — the total is calculated automatically (5 × 15 ETB = 75 ETB). Confirming records the transaction, the employee and a digital receipt.",
      async run(first) {
        A.nav("sales");
        await sleep(500);
        if (first) {
          window.__holdAlerts = true;
          CART.items = [{ id: pcm().id, qty: 1 }];
          CART.customer = "CUS-0001";
          refresh(false);
          await sleep(900);
          for (let q = 2; q <= 5; q++) {
            CART.items[0].qty = q;
            drawCart();
            await sleep(420);
          }
          flash("#pos-btn");
          await sleep(1500);
          D.before = sellable(pcm());
          A.confirmSale();
          D.did[3] = true;
          await sleep(3000);
          closeModal();
        } else {
          flash("#tx-hist");
          await sleep(1500);
        }
      },
    },
    {
      t: "Inventory decreases automatically",
      d: "Stock updates the instant the sale is confirmed — 24 units became 19. Every change is written to the movement history and audit log.",
      async run() {
        S.inv = { ...S.inv, q: PCM, tab: "meds", page: 1, cat: "", status: "" };
        A.nav("inventory");
        await sleep(700);
        const row = $('tbody tr b[style*="color"]');
        if (row) {
          const to = sellable(pcm()),
            from = D.before != null ? D.before : to + 5;
          row.textContent = from;
          flash(row.closest("tr"));
          await sleep(900);
          for (let v = from - 1; v >= to; v--) {
            row.textContent = v;
            await sleep(420);
          }
        }
        await sleep(1600);
      },
    },
    {
      t: "Low-stock warning is generated",
      d: "Paracetamol 500mg is now below its minimum of 20 units. The system raises an alert, updates the bell and the notification center, and the reorder assistant proposes a quantity.",
      async run() {
        toastAlerts(window.__heldAlerts || []);
        window.__holdAlerts = false;
        S.al = { tab: "center", f: "stock", th: "", pick: {} };
        A.nav("alerts");
        await sleep(900);
        A.dd("nt-m");
        A.renderBell();
        await sleep(2800);
        closeDropdowns();
        S.al.tab = "reorder";
        refresh(false);
        await sleep(600);
        flash(".callout.blue");
        await sleep(1500);
        flash(`tr[data-med="${pcm().id}"]`);
        await sleep(2400);
      },
    },
    {
      t: "Daily sales dashboard & report",
      d: "The new transaction is already in today’s report — revenue, transactions, units sold, charts and top sellers are all calculated from real recorded sales.",
      async run() {
        S.an = { tab: "daily", from: "", to: "" };
        A.nav("analytics");
        await sleep(800);
        flash(".rpt-sum");
        await sleep(2500);
        const m = $(".rpt-sum");
        if (m) m.scrollIntoView({ behavior: "smooth" });
        await sleep(900);
        flash(".chart-lg");
        await sleep(2000);
      },
    },
    {
      t: "Customer store: place an online order",
      d: "Customers browse a modern online pharmacy, add medicines to the cart and submit an order. It lands instantly in the pharmacy’s Medicine Ordering board. (No real payment.)",
      async run(first) {
        if (first) {
          SHOP.cart = [];
          shopCartSave();
          location.hash = "#/shop";
          await sleep(900);
          const q = await waitFor("#sp-q");
          await typeInto(q, "Paracetamol 500", 55);
          await sleep(800);
          A.shopAdd(pcm().id);
          await sleep(900);
          A.shopCart();
          await sleep(1800);
          A.shopCheckout();
          await sleep(700);
          await typeInto($("#ck-n"), "Hana Demo-Customer", 45);
          await typeInto($("#ck-p"), "+251 900 000 999", 40);
          $("#ck-d").checked = true;
          await sleep(700);
          A.shopPlace();
          D.did[7] = true;
          await sleep(3600);
          closeModal();
          location.hash = "#/ordering";
          await sleep(900);
          const c = $$(".kcard")[0];
          flash($(".kanban"));
          await sleep(2400);
        } else {
          location.hash = "#/ordering";
          await sleep(900);
          flash(".kanban");
          await sleep(1500);
        }
      },
    },
  ];
  function panel() {
    let p = $("#demo-panel");
    if (!p) {
      p = document.createElement("div");
      p.id = "demo-panel";
      $("#overlay-root").appendChild(p);
    }
    const last = D.i >= STEPS.length,
      s = STEPS[D.i];
    p.className = "on";
    p.innerHTML = last
      ? `<div class="dp-h"><b>${ic("award", 18)} Demonstration complete</b><button class="icon-btn sm" onclick="Demo.exit()">${ic("x", 15)}</button></div><p>You have seen discovery, the 3D shelf, a live sale, automatic stock updates, low-stock alerts, daily reporting and customer ordering — all connected to one data model.</p><div class="dp-b"><button class="btn ghost" onclick="Demo.reset()">${ic("refresh", 14)} Reset &amp; replay</button><button class="btn primary" onclick="Demo.exit()">Finish</button></div>`
      : `<div class="dp-h"><b>${ic("sparkle", 18)} Guided demo · Step ${D.i + 1} of ${STEPS.length}</b><button class="icon-btn sm" onclick="Demo.exit()" title="Exit demo">${ic("x", 15)}</button></div><div class="dp-bar">${STEPS.map((_, k) => `<i class="${k < D.i ? "done" : k === D.i ? "now" : ""}"></i>`).join("")}</div><h4>${s.t}</h4><p>${s.d}</p><div class="dp-b"><button class="btn ghost sm" onclick="Demo.back()" ${D.i === 0 ? "disabled" : ""}>${ic("left", 14)} Back</button><button class="btn ${D.auto ? "teal" : "ghost"} sm" onclick="Demo.toggleAuto()">${ic(D.auto ? "pause" : "play", 14)} Auto-play</button><button class="btn ghost sm" onclick="Demo.reset()" title="Restore the original demo data">${ic("refresh", 14)} Reset</button><button class="btn primary sm" onclick="Demo.next()" ${D.running ? "disabled" : ""}>${D.i === STEPS.length - 1 ? "Finish" : "Next step"} ${ic("right", 14)}</button></div>`;
  }
  async function enter() {
    const tok = ++D.tok;
    panel();
    if (D.i >= STEPS.length) return;
    const first = !D.did[D.i];
    D.running = true;
    panel();
    try {
      await STEPS[D.i].run(first);
      D.did[D.i] = true;
    } catch (e) {
      if (e !== "cancel") console.error(e);
      return;
    }
    if (tok !== D.tok) return;
    D.running = false;
    panel();
    if (D.auto) {
      try {
        await sleep(2200);
        D.next();
      } catch (e) {}
    }
  }
  const api = {
    start() {
      D.on = true;
      D.i = 0;
      D.auto = false;
      closeModal(true);
      if (!S.user || S.user.role !== "admin") {
        login(DB.staff[0]);
      }
      prepare();
      D.tok++;
      setTimeout(enter, 350);
    },
    runFresh() {
      resetDemo();
      S.user = null;
      api.start();
    },
    next() {
      if (D.i < STEPS.length) {
        D.tok++;
        closeModal(true);
        closeDropdowns();
        D.i++;
        enter();
      }
    },
    back() {
      if (D.i > 0) {
        D.tok++;
        closeModal(true);
        closeDropdowns();
        D.i--;
        enter();
      }
    },
    toggleAuto() {
      D.auto = !D.auto;
      panel();
      if (D.auto && !D.running) {
        D.tok++;
        D.running = false;
        setTimeout(() => api.next(), 300);
      }
    },
    reset() {
      D.tok++;
      resetDemo();
      closeModal(true);
      S.user = DB.staff[0];
      shellBuilt = false;
      prepare();
      D.i = 0;
      toast("Demo data reset — starting again.", "info");
      location.hash = "#/dashboard";
      route();
      setTimeout(enter, 500);
    },
    exit() {
      D.tok++;
      D.on = false;
      D.auto = false;
      D.running = false;
      window.__holdAlerts = false;
      const p = $("#demo-panel");
      if (p) p.remove();
      closeModal(true);
    },
  };
  return api;
})();

/* =====================================================================
   BOOTSTRAP
   ===================================================================== */
function init() {
  load();
  const sid = localStorage.getItem(SES_KEY);
  if (sid) {
    const u = staffById(sid);
    if (u && u.status === "active") S.user = u;
  }
  if (S.user && !location.hash) location.hash = "#/dashboard";
  route();
  window.addEventListener("storage", (e) => {
    if (e.key !== DB_KEY) return;
    const before = DB.orders.filter((o) => o.status === "Pending").length;
    load();
    if (S.user) S.user = staffById(S.user.id) || S.user;
    refresh();
    const after = DB.orders.filter((o) => o.status === "Pending").length;
    if (S.user && after > before)
      toast(
        "<b>New online order</b> received from the customer store.",
        "alert",
      );
  });
  setInterval(() => {
    if (S.user && shellBuilt) {
      updateBadges();
      const d = $("#today-d");
      if (d)
        d.textContent = new Date().toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        });
    }
  }, 20000);
}
if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", init);
else init();
