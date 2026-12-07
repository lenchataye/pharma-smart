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
