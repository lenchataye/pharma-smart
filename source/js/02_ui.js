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
    closeModal();
    closeDrawer();
    closeDropdowns();
  }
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
  document.body.classList.remove("pb-menu-open");
  if (page === "shop") {
    showView("shop");
    document.title = "Online Store · PHARMA SMART";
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
