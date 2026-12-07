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
