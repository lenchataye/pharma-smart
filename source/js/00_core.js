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
