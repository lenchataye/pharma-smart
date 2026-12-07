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
