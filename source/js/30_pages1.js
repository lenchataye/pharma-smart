/* =====================================================================
   PAGES 1  ·  landing + login + Innovation Team · dashboard · medicine discovery
   ===================================================================== */
const photoSrc = (k) =>
  localStorage.getItem("ps.photo." + k) || `assets/${k}.jpg`;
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
        const s = Math.min(1, 760 / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = im.width * s;
        c.height = im.height * s;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        try {
          localStorage.setItem(
            "ps.photo." + k,
            c.toDataURL("image/jpeg", 0.88),
          );
        } catch (e) {
          toast(
            "Photo too large to store locally — put it in assets/" +
              k +
              ".jpg instead.",
            "warn",
          );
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
    `<article class="tcard"><div class="tphoto" onclick="A.photo('${k}')" title="Click to upload / change photo"><img src="${photoSrc(k)}" alt="${esc(name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="tph" style="display:none">${ic("camera", 34)}<b>Upload ${esc(name.split(" ")[0])}’s photo</b><small>or save it as assets/${k}.jpg</small></div><span class="tedit">${ic("camera", 14)} Change photo</span><div class="tshade"></div><div class="tname"><h3>${esc(name)}</h3><p>${esc(role)}</p></div></div><div class="tbody"><div class="tbadge">${badge}</div><h4>${esc(sub)}</h4><p>${desc}</p><div class="ttags">${tags.map((t) => `<span>${t}</span>`).join("")}</div></div></article>`;
  return `<div class="team-grid">${card("fetra", "Fetra Oumer", "Lead Presenter & Project Lead", "Project Lead · Harambee University Exhibition", "Fetra conceived Pharma Smart and leads the project — from the pharmacy problem it solves to the exhibition demonstration. She presents the platform and guides judges through how technology can turn a traditional pharmacy into an intelligent, digitally managed one.", ["Project vision", "Product design", "Pharmacy workflows", "Presentation"], ic("star", 14) + " Lead Presenter")}${card("lencho", "Lencho Taye", "Software Development Assistant & Technical Collaborator", "Computer Science Student · Adama Science and Technology University (ASTU)", "Lencho supports the technical side of the project as a Computer Science student at ASTU, assisting with development and technical problem-solving. <em>He collaborates as an individual technical collaborator; this prototype carries no official ASTU endorsement or institutional partnership.</em>", ["Software engineering", "Development support", "Technical collaboration"], ic("code", 14) + " Technical Collaborator")}</div>`;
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
    `<div class="page-h"><div><h1>Meet the Innovation Team</h1><p>The people behind Pharma Smart — Harambee University innovation exhibition.</p></div></div><div class="card pad team-wrap">${teamHTML()}</div><p class="disclaimer">${ic("info", 14)} Photos are uploaded locally on this device (click a portrait) or placed in <code>assets/fetra.jpg</code> and <code>assets/lencho.jpg</code>. ASTU is listed only as Lencho’s university affiliation — no official endorsement or institutional partnership is claimed.</p>`,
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
