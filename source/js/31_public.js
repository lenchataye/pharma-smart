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
const HERO_IMG = "assets/pharmacy-shelf.png",
  HERO_VID = "assets/hero.mp4";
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
    <a class="pb-brand" href="#/" aria-label="Pharma Smart — home">${logoSVG(38)}<span><b>PHARMA SMART</b><small>Intelligent Pharmacy</small></span></a>
    <nav class="pb-nav" aria-label="Main menu">
      <a href="#/"${a("home")}>Home</a>
      <div class="pb-dd"><a href="#/about"${a("about")} aria-haspopup="true">About ${ic("down2", 14)}</a><div class="pb-dd-m">${about.map((x) => `<a href="#/about/${x[0]}">${x[1]}</a>`).join("")}</div></div>
      <a href="#/services"${a("services")}>Services</a><a href="#/find"${a("find")}>Find a Medicine</a><a href="#/shop"${a("shop")}>Online Store</a><a href="#/safety"${a("safety")}>Safety Guide</a><a href="#/news"${a("news")}>News</a><a href="#/contact"${a("contact")}>Contact</a>
    </nav>
    <div class="pb-act"><a class="pb-cart" href="#/shop" aria-label="Store cart">${ic("cart", 20)}<em id="pb-cart-n" hidden>0</em></a><button class="btn ghost-w pb-auth" onclick="A.pbAuth()">${ic("lock", 15)}<span>${S.user ? "Open Dashboard" : "Staff Login"}</span></button><button class="btn teal pb-explore" onclick="Demo.start()">${ic("play", 15)} <span>Explore the Smart Pharmacy</span></button></div>
    <button class="pb-burger" aria-label="Open menu" aria-expanded="false" onclick="A.pbMenu()">${ic("menu", 26)}</button>
  </div></header>
  <div class="pb-mob" id="pb-mob"><div class="pb-mob-in"><button class="pb-mob-x" aria-label="Close menu" onclick="A.pbMenu()">${ic("x", 26)}</button>
    <a href="#/">Home</a><div class="pb-m-sub" id="pb-m-about"><div class="pb-m-sub-h"><a href="#/about">About</a><button type="button" class="pb-m-sub-t" aria-expanded="false" aria-controls="pb-m-about-list" aria-label="Show About submenu" onclick="A.pbSubToggle(this)">${ic("down2", 18)}</button></div><div class="sub" id="pb-m-about-list"><a href="#/about/story">Our Story</a><a href="#/about/vision">Vision and Mission</a><a href="#/about/team">Meet the Innovation Team</a></div></div><a href="#/services">Services</a><a href="#/find">Find a Medicine</a><a href="#/shop">Online Store</a><a href="#/safety">Safety Guide</a><a href="#/news">News</a><a href="#/contact">Contact</a>
    <div class="pb-mob-b"><button class="btn primary block lg" onclick="A.pbMenu();A.pbAuth()">${ic("lock", 17)} ${S.user ? "Open Dashboard" : "Staff Login"}</button><button class="btn teal block lg" onclick="A.pbMenu();Demo.start()">${ic("play", 17)} Explore the Smart Pharmacy</button></div></div></div>`;
}
A.pbMenu = () => {
  const o = document.body.classList.toggle("pb-menu-open");
  if (!o) pbSubClose();
  $$(".pb-burger").forEach((b) => b.setAttribute("aria-expanded", o));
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
      <div class="pb-f-cta"><button class="btn teal" onclick="Demo.start()">${ic("play", 15)} Explore the Smart Pharmacy</button><button class="btn ghost-w" onclick="A.pbAuth()">${ic("lock", 15)} ${S.user ? "Open Dashboard" : "Staff Login"}</button></div></div>
    <div><h5>Explore</h5><a href="#/">Home</a><a href="#/about">About</a><a href="#/services">Services</a><a href="#/find">Find a Medicine</a><a href="#/shop">Online Store</a></div>
    <div><h5>Learn</h5><a href="#/about/story">Our Story</a><a href="#/about/vision">Vision and Mission</a><a href="#/about/team">Innovation Team</a><a href="#/safety">Safety Guide</a><a href="#/news">News</a></div>
    <div><h5>Contact (demo)</h5><span>${ic("pin", 15)} Addis Ababa, Ethiopia — demo location</span><span>${ic("clock", 15)} Demo hours 08:00–21:00 daily</span><span>${ic("mail", 15)} info@pharmasmart.demo</span><span>${ic("phone", 15)} +251 900 000 000 (demo)</span><a href="#/contact">Send a message →</a></div>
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

/* ---------- hero video ---------- */
A.pbVid = () => {
  const v = $("#hero-v"),
    b = $("#pb-vidbtn");
  if (!v) return;
  if (v.paused) {
    v.play();
    b.innerHTML = ic("pause", 16) + " Pause video";
  } else {
    v.pause();
    b.innerHTML = ic("play", 16) + " Play video";
  }
};
A.watchStory = () => {
  modal({
    title: `${ic("play", 20)} Our story`,
    size: "lg",
    cls: "story-m",
    body: `<div class="story-v"><video id="story-v" src="${HERO_VID}" poster="${HERO_IMG}" controls autoplay playsinline preload="metadata"></video><div class="story-miss" id="story-miss" hidden><img src="${HERO_IMG}" alt=""><div><b>The story video is not available yet</b><p>Save your file as <code>assets/hero.mp4</code> and it will play here, with sound and controls.</p></div></div></div><p class="muted" style="margin-top:12px">Pharma Smart — Smarter Pharmacy. Faster Discovery. Better Management.</p>`,
    foot: '<button class="btn primary" onclick="closeModal()">Close</button>',
  });
  const v = $("#story-v");
  v.addEventListener("error", () => {
    v.hidden = true;
    $("#story-miss").hidden = false;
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
  SHELF.auto = false;
  clearInterval(SHELF.timer);
  SHELF.sel = null;
  L.innerHTML =
    pubHeader(page, false) +
    `<main id="pb-main" tabindex="-1" class="pb-main">${R[page](sub)}</main>` +
    pubFooter();
  document.title =
    (page === "home" ? "" : PB_TITLES[page] + " · ") +
    "PHARMA SMART" +
    (page === "home" ? " — " + PB_TITLES.home : "");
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
const phero = (eyebrow, title, sub, crumb) =>
  `<section class="pb-phero" style="--hero:url('${HERO_IMG}')"><div class="pb-wrap"><nav class="pb-crumb" aria-label="Breadcrumb"><a href="#/">Home</a> ${ic("right", 13)} <span>${crumb}</span></nav><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${sub}</p></div></section>`;
const sectH = (eye, t, p) =>
  `<div class="pb-sh" data-rv><span class="eyebrow dark">${eye}</span><h2>${t}</h2>${p ? `<p>${p}</p>` : ""}</div>`;

/* ---------- HOME ---------- */
function pgHome() {
  const rm = reducedMotion(),
    nSec = Object.keys(SECTIONS).length,
    nMod = NAV.length,
    nRole = Object.keys(ROLES).length,
    nCat = Object.keys(CATS).length;
  const vid = rm
    ? ""
    : `<video id="hero-v" class="pb-vid" src="${HERO_VID}" poster="${HERO_IMG}" autoplay muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1" onplaying="this.classList.add('on')" onerror="this.remove();var b=document.getElementById('pb-vidbtn');if(b)b.remove()"></video>`;
  const pillars = [
    [
      "search",
      "Find medicines quickly",
      "Pharmacists and employees locate any medicine in seconds — no walking the shelves.",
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
      "Order from the customer store and collect at the pharmacy — no online payment.",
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
  const tm = (k, n, r) =>
    `<a class="tm" href="#/about/team"><span class="tmp"><img src="${photoSrc(k)}" alt="" onerror="this.style.display='none'"><b>${n
      .split(" ")
      .map((w) => w[0])
      .join("")}</b></span><span><b>${n}</b><small>${r}</small></span></a>`;
  return `<section class="pb-hero" style="--hero:url('${HERO_IMG}')">${vid}<div class="pb-hero-ov"></div>
    <div class="pb-wrap pb-hero-in"><div class="pb-hero-t"><span class="eyebrow">Harambee University · Innovation Exhibition</span><h1>Smarter Pharmacy.<br><em>Faster Discovery.</em><br>Better Management.</h1><p>Transforming the pharmacy experience through intelligent technology — find any medicine in seconds, see exactly where it sits on the shelf, and run the whole pharmacy from one connected platform.</p>
      <div class="pb-hero-btns"><button class="btn teal lg" onclick="Demo.start()">${ic("play", 18)} EXPLORE THE SMART PHARMACY</button><button class="btn ghost-w lg" onclick="A.watchStory()">${ic("play", 17)} Watch our story</button><a class="btn ghost-w lg" href="#/find">${ic("search", 17)} Find a medicine</a></div></div></div>
    <div class="pb-wrap pb-hero-find"><form class="pb-find" onsubmit="return A.homeSearch(event)" role="search"><label for="hs-q" class="sr">Search for a medicine</label><span class="si">${ic("search", 22)}</span><input id="hs-q" type="search" placeholder="Try “paracetamol”, “antibiotic” or “Panadol” — then see where it sits on the shelf" autocomplete="off"><button class="btn primary lg" type="submit">Find medicine</button><div class="sug" id="hs-sug"></div></form></div>
    ${rm ? "" : `<button class="pb-vidbtn" id="pb-vidbtn" onclick="A.pbVid()" aria-label="Pause background video">${ic("pause", 16)} Pause video</button>`}</section>
  <section class="pb-pillars"><div class="pb-wrap pb-pill-grid">${pillars.map((p, i) => `<div class="pb-pill" data-rv style="--d:${i * 90}ms"><i>${ic(p[0], 24)}</i><h3>${p[1]}</h3><p>${p[2]}</p></div>`).join("")}</div></section>
  <section class="pb-sec"><div class="pb-wrap">${sectH("What we do", "One platform for the whole pharmacy", "Six connected capabilities that turn a traditional pharmacy into an intelligent, digitally managed one.")}<div class="pb-cards3">${wwd.map((c, i) => `<a class="pb-card" href="${c[3]}" data-rv style="--d:${i * 70}ms;--c:${c[4]}"><i>${ic(c[0], 26)}</i><h3>${c[1]}</h3><p>${c[2]}</p><span>Learn more ${ic("right", 15)}</span></a>`).join("")}</div></div></section>
  <section class="pb-marq" aria-label="Medicine categories"><div class="pb-marq-t"><div>${mq}</div><div aria-hidden="true">${mq}</div></div></section>
  <section class="pb-sec alt"><div class="pb-wrap">${sectH("See it in action", "Real features, running on demo data", "These panels are rendered live from the same fictional data that powers the staff dashboard.")}
    <div class="tour" data-rv><div class="tour-tabs" role="tablist">${tour.map((t, i) => `<button role="tab" aria-selected="${i === S.pub.tour}" class="${i === S.pub.tour ? "on" : ""}" onclick="A.tourTab(${i})">${ic(["search", "box", "bell", "chart", "cart"][i], 17)} ${t}</button>`).join("")}</div><div class="tour-body" id="tour-body"></div></div></div></section>
  <section class="pb-stats"><div class="pb-wrap pb-stat-grid">${stats.map((s) => `<div class="pb-stat" data-rv><b data-count="${s[0]}">0</b><span>${s[1]}</span></div>`).join("")}</div></section>
  <section class="pb-sec"><div class="pb-wrap">${sectH("Latest news", "Project updates", "Short notes on what the Pharma Smart prototype can do.")}<div class="pb-cards3">${news.map((n, i) => newsCard(n, i)).join("")}</div><div class="center" style="margin-top:28px"><a class="btn ghost" href="#/news">All news ${ic("right", 15)}</a></div></div></section>
  <section class="pb-sec alt"><div class="pb-wrap pb-teamprev"><div data-rv>${sectH("The people behind it", "Meet the Innovation Team", "Pharma Smart is led and presented by Fetra Oumer, with technical collaboration from Lencho Taye.")}<a class="btn primary" href="#/about/team">Meet the team ${ic("right", 15)}</a></div><div class="tm-row" data-rv>${tm("fetra", "Fetra Oumer", "Lead Presenter &amp; Project Lead")}${tm("lencho", "Lencho Taye", "Software Development Assistant &amp; Technical Collaborator")}</div></div></section>
  <section class="pb-cta"><div class="pb-wrap" data-rv><h2>Ready to see the smart pharmacy?</h2><p>Take the guided 8-step tour — search, locate, sell, get alerted, report and order — in about two minutes.</p><div class="pb-hero-btns" style="justify-content:center"><button class="btn teal lg" onclick="Demo.start()">${ic("play", 18)} EXPLORE THE SMART PHARMACY</button><a class="btn ghost-w lg" href="#/shop">${ic("store", 17)} Visit the online store</a></div></div></section>`;
}
function homeMount() {
  const q = $("#hs-q");
  attachSuggest(
    q,
    $("#hs-sug"),
    (m) => {
      S.pub.q = m.name;
      S.pub.cat = "";
      S.pub.page = 1;
      S.pub.sel = m.id;
      location.hash = "#/find";
    },
    { filter: pubOK, showLoc: true },
  );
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
