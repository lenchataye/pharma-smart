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
