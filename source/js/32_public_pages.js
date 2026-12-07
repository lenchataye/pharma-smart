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
    return `<section class="pb-phero art" style="--hero:url('${HERO_IMG}')"><div class="pb-wrap"><nav class="pb-crumb"><a href="#/">Home</a> ${ic("right", 13)} <a href="#/news">News</a> ${ic("right", 13)} <span>${esc(art.tag)}</span></nav><span class="eyebrow">${art.tag} · Project update</span><h1>${esc(art.title)}</h1></div></section><section class="pb-sec"><div class="pb-wrap pb-article"><article data-rv>${art.body.map((p) => `<p>${esc(p)}</p>`).join("")}<div class="callout blue">${ic("info", 18)}<div>All figures and data in this update refer to the Pharma Smart exhibition prototype and its fictional demonstration data.</div></div><a class="btn ghost" href="#/news">${ic("left", 15)} Back to news</a></article><aside><h4>More updates</h4>${rel.map((n) => `<a class="rel" href="#/news/${n.id}"><i style="background:${n.c}">${ic(n.icon, 18)}</i><span><b>${esc(n.title)}</b><small>${n.tag}</small></span></a>`).join("")}</aside></div></section>`;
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

/* premium hero scroll cue (kept for rebuilds) */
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
