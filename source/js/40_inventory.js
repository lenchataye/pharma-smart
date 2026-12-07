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
