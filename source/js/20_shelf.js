/* =====================================================================
   3D PHARMACY SHELF  ·  real CSS-3D scene (no libraries, works offline)
   Section → Rack → Shelf → Column → Bin  ·  drag = rotate · wheel = zoom · shift/right-drag = pan
   ===================================================================== */
const SH_ = {
  PITCH: 38,
  BW: 32,
  BD: 24,
  SHH: 64,
  PL: 5,
  POST: 8,
  HEAD: 98,
  DEP: 62,
};
SH_.RW = 6 * SH_.PITCH + 14;
SH_.UW = 4 * SH_.RW + 5 * SH_.POST;
SH_.UH = SH_.HEAD + 5 * SH_.SHH + SH_.PL + 14;
const SHELF = {
  sec: "A",
  view: "3d",
  cam: { rx: 7, ry: -14, z: 0.78, px: 0, py: 10 },
  sel: null,
  focusId: null,
  mode: "cat",
  auto: false,
  drag: null,
};
const FORM_H = (f) =>
  /Syrup|Suspension|Solution|Lotion|IV fluid|Gas|Oil|Drops|drops/.test(f)
    ? 54
    : /Injection|Vaccine|Inhaler/.test(f)
      ? 40
      : /Cream|Ointment|Gel/.test(f)
        ? 36
        : /Device|Box|Pack|Roll|Strip|Test|Tea|Implant/.test(f)
          ? 46
          : 42;

function cube(x, y, z, w, h, d, cls, attrs = "", inner = "", vars = "") {
  return `<div class="cu ${cls}" style="width:${w}px;height:${h}px;transform:translate3d(${x}px,${y}px,${z}px);${vars}" ${attrs}><i class="f" style="width:${w}px;height:${h}px">${inner}</i><i class="r" style="width:${d}px;height:${h}px;left:${w - d / 2}px;transform:translateZ(${-d / 2}px) rotateY(90deg)"></i><i class="l" style="width:${d}px;height:${h}px;left:${-d / 2}px;transform:translateZ(${-d / 2}px) rotateY(-90deg)"></i><i class="t" style="width:${w}px;height:${d}px;top:${-d / 2}px;transform:translateZ(${-d / 2}px) rotateX(90deg)"></i><i class="bt" style="width:${w}px;height:${d}px;top:${h - d / 2}px;transform:translateZ(${-d / 2}px) rotateX(-90deg)"></i></div>`;
}
const rackX = (r) => (r - 1) * (SH_.RW + SH_.POST) + SH_.POST;
const levelY = (s) => SH_.HEAD + (6 - s) * SH_.SHH;
function boxPos(m) {
  const l = m.loc,
    h = FORM_H(m.form);
  return {
    x: rackX(l.rack) + 7 + (l.col - 1) * SH_.PITCH + (SH_.PITCH - SH_.BW) / 2,
    y: levelY(l.shelf) - h,
    z: l.bin === 1 ? -3 : -3 - SH_.BD - 3,
    h,
  };
}

function sceneHTML(sec) {
  const S_ = SH_,
    meds = DB.meds.filter((m) => m.loc.sec === sec),
    sel = SHELF.sel ? medById(SHELF.sel) : null,
    hl = sel && sel.loc.sec === sec ? sel.loc : null;
  const cats = uniq(meds.map((m) => m.cat));
  let h = "";
  /* back panel (teal like the real pharmacy wall) + side walls */
  h += `<div class="pl back" style="width:${S_.UW}px;height:${S_.UH}px;transform:translate3d(0,0,${-S_.DEP}px)"><div class="bp-title"><b>${esc(SECTIONS[sec].toUpperCase())}</b><span>SECTION ${sec}</span></div><div class="bp-cats">${cats.map((c) => `<i style="background:${catColor(c)}"></i><em>${esc(CATS[c].name)}</em>`).join("")}</div></div>`;
  h += `<div class="pl wall" style="width:${S_.DEP}px;height:${S_.UH}px;left:${-S_.DEP / 2}px;transform:translateZ(${-S_.DEP / 2}px) rotateY(90deg)"></div><div class="pl wall" style="width:${S_.DEP}px;height:${S_.UH}px;left:${S_.UW - S_.DEP / 2}px;transform:translateZ(${-S_.DEP / 2}px) rotateY(-90deg)"></div>`;
  h += `<div class="pl floor" style="width:${S_.UW + 160}px;height:${S_.DEP + 120}px;left:-80px;top:${S_.UH}px;transform:translateZ(${-S_.DEP - 8}px) rotateX(90deg);transform-origin:50% 0"></div>`;
  /* posts, rack labels, planks */
  for (let k = 0; k <= 4; k++)
    h += cube(
      k * (S_.RW + S_.POST),
      S_.HEAD - 6,
      0,
      S_.POST,
      5 * S_.SHH + S_.PL + 6,
      S_.DEP,
      "post" + (hl && (k === hl.rack || k === hl.rack - 1) ? " hl" : ""),
    );
  for (let r = 1; r <= 4; r++) {
    const rh = hl && hl.rack === r;
    h += `<div class="pl rlabel ${rh ? "hl" : ""}" style="width:${S_.RW}px;left:${rackX(r)}px;top:${S_.HEAD - 42}px;transform:translateZ(1px)"><b>RACK ${pad(r)}</b></div>`;
    for (let s = 1; s <= 5; s++) {
      const sh = hl && hl.rack === r && hl.shelf === s;
      h += cube(
        rackX(r),
        levelY(s),
        0,
        S_.RW,
        S_.PL,
        S_.DEP,
        "plank" + (sh ? " hl" : "") + (rh && !sh ? " rk" : ""),
      );
      h += `<div class="pl slabel ${sh ? "hl" : ""}" style="left:${rackX(r) + 2}px;top:${levelY(s) + S_.PL}px;transform:translateZ(2px)">S${s}</div>`;
    }
  }
  meds.forEach((m) => {
    const p = boxPos(m),
      st = stockStatus(m),
      l = m.loc,
      c = catColor(m.cat),
      isSel = hl && sel.id === m.id,
      inRack = hl && l.rack === hl.rack,
      inShelf = inRack && l.shelf === hl.shelf;
    const cls = [
      "med",
      st === "out" ? "oos" : "",
      isSel ? "sel" : "",
      hl && !isSel ? (inShelf ? "sh" : inRack ? "ir" : "dim") : "",
      "st-" + st,
    ].join(" ");
    h += cube(
      p.x,
      p.y,
      p.z,
      S_.BW,
      p.h,
      S_.BD,
      cls,
      `data-id="${m.id}" data-tip="${esc(`<b>${m.name}</b><br>${m.brand}<br>${sellable(m)} in stock · ${money(m.price)}<br><span style='opacity:.8'>${locShort(m.loc)}</span>`)}"`,
      `<span>${esc(initials(m.name))}</span><u></u>`,
      `--c:${c};--cd:${shade(c, -0.32)};--cl:${shade(c, 0.35)};--sc:${STATUS[st].color};--scd:${shade(STATUS[st].color, -0.3)}`,
    );
  });
  if (hl) {
    const p = boxPos(sel);
    h += `<div class="pin3d" id="pin3d" style="transform:translate3d(${p.x + S_.BW / 2}px,${p.y - 8}px,60px)" data-x="${p.x + S_.BW / 2}" data-y="${p.y - 8}" data-z="60"><div class="pin-b"><span>${esc(sel.name)}</span><i></i></div></div>`;
  }
  return h;
}
function applyCam(smooth) {
  const w = $("#world");
  if (!w) return;
  const c = SHELF.cam;
  c.rx = clamp(c.rx, -12, 58);
  c.ry = clamp(c.ry, -80, 80);
  c.z = clamp(c.z, 0.3, 3.2);
  w.style.transition = smooth
    ? "transform .85s cubic-bezier(.22,.8,.2,1)"
    : "none";
  w.style.transform = `translate3d(${c.px}px,${c.py}px,0) scale(${c.z}) rotateX(${c.rx}deg) rotateY(${c.ry}deg)`;
  const pin = $("#pin3d");
  if (pin)
    pin.style.transform = `translate3d(${pin.dataset.x}px,${pin.dataset.y}px,${pin.dataset.z}px) rotateY(${-c.ry}deg) rotateX(${-c.rx}deg)`;
  const z = $("#zlabel");
  if (z) z.textContent = Math.round(c.z * 100) + "%";
}
function focusCam(m, smooth = true) {
  const p = boxPos(m),
    z = 1.25;
  SHELF.cam.z = z;
  SHELF.cam.px = -(p.x + SH_.BW / 2 - SH_.UW / 2) * z;
  SHELF.cam.py = -(p.y + p.h / 2 - SH_.UH / 2) * z + 10;
  SHELF.cam.rx = 5;
  SHELF.cam.ry = -12;
  applyCam(smooth);
}
function resetCam(smooth = true) {
  SHELF.cam = {
    rx: 7,
    ry: -14,
    z: Math.min(0.78, (($("#stage").clientWidth - 30) / SH_.UW) * 1.02),
    px: 0,
    py: 10,
  };
  applyCam(smooth);
}
function buildScene() {
  const w = $("#world");
  if (!w) return;
  w.innerHTML = sceneHTML(SHELF.sec);
  w.style.width = SH_.UW + "px";
  w.style.height = SH_.UH + "px";
  w.style.marginLeft = -SH_.UW / 2 + "px";
  w.style.marginTop = -SH_.UH / 2 + "px";
  $("#stage").classList.toggle("ms", SHELF.mode === "status");
  applyCam(false);
}
function selectShelfMed(id, focus = true) {
  const m = medById(id);
  if (!m) return;
  SHELF.sel = id;
  if (m.loc.sec !== SHELF.sec) {
    SHELF.sec = m.loc.sec;
    renderTabs();
  }
  buildScene();
  shelfInfo();
  if (focus) {
    applyCam(false);
    void $("#world").offsetWidth;
    focusCam(m, true);
  }
}
A.shelfPick = (m) => selectShelfMed(m.id);
A.shelfSec = (s) => {
  SHELF.sec = s;
  SHELF.sel = null;
  renderTabs();
  buildScene();
  resetCam(true);
  shelfInfo();
};
A.shelfClear = () => {
  SHELF.sel = null;
  buildScene();
  shelfInfo();
  resetCam(true);
  const i = $("#sh-q");
  if (i) i.value = "";
};
A.cam = (k) => {
  const c = SHELF.cam;
  ({
    in: () => (c.z *= 1.2),
    out: () => (c.z /= 1.2),
    left: () => (c.ry -= 20),
    right: () => (c.ry += 20),
    up: () => (c.rx += 10),
    down: () => (c.rx -= 10),
    front: () => {
      c.rx = 0;
      c.ry = 0;
    },
    top: () => {
      c.rx = 52;
      c.ry = -8;
    },
    iso: () => {
      c.rx = 24;
      c.ry = -42;
    },
  })[k]();
  applyCam(true);
};
A.camReset = () => resetCam(true);
A.shelfMode = (m) => {
  SHELF.mode = m;
  $$(".mode-t button").forEach((b) =>
    b.classList.toggle("on", b.dataset.m === m),
  );
  $("#stage").classList.toggle("ms", m === "status");
};
A.shelfAuto = () => {
  SHELF.auto = !SHELF.auto;
  $("#auto-b").classList.toggle("on", SHELF.auto);
};
A.shelfView = (v) => {
  SHELF.view = v;
  refresh(false);
};

function renderTabs() {
  const el = $("#sec-tabs");
  if (!el) return;
  el.innerHTML = Object.keys(SECTIONS)
    .map((s) => {
      const n = DB.meds.filter((m) => m.loc.sec === s).length,
        low = DB.meds.filter(
          (m) => m.loc.sec === s && stockStatus(m) !== "ok",
        ).length;
      return `<button class="${s === SHELF.sec ? "on" : ""}" onclick="A.shelfSec('${s}')" title="${esc(SECTIONS[s])} · ${n} medicines"><b>${s}</b><small>${esc(SECTIONS[s].split(/[ ,&]+/)[0])}</small>${low ? `<i>${low}</i>` : ""}</button>`;
    })
    .join("");
}
function shelfInfo() {
  const el = $("#shelf-info");
  if (!el) return;
  const m = SHELF.sel ? medById(SHELF.sel) : null;
  if (m) {
    const st = stockStatus(m),
      q = sellable(m),
      ne = nearestExpiry(m),
      mx = Math.max(m.max, q);
    el.innerHTML = `<div class="si-top">${medImg(m, 84)}<div><span class="badge ${STATUS[st].cls}">${STATUS[st].label}</span> ${m.rx ? '<span class="badge rx">Rx</span>' : ""}<h3>${esc(m.name)}</h3><p>${esc(m.brand)} · ${esc(m.generic || "")}</p></div></div>
    <div class="locbig"><small>EXACT LOCATION</small>${locCrumbs(m.loc)}</div>
    ${miniLoc(m.loc, "lg")}
    <div class="si-stats"><div><small>Price</small><b>${money(m.price)}</b></div><div><small>In stock</small><b style="color:${STATUS[st].color}">${q}</b></div><div><small>Expiry</small><b>${ne ? fdate(parseD(ne.exp), { day: "2-digit", month: "short", year: "2-digit" }) : "—"}</b></div></div>
    <div class="meter"><div style="width:${(q / mx) * 100}%;background:${STATUS[st].color}"></div><i style="left:${(m.min / mx) * 100}%" title="Minimum stock"></i></div><small class="muted">Stock vs minimum level (${m.min})</small>
    <div class="act-row"><button class="btn primary" onclick="A.openMed('${m.id}')">${ic("eye", 15)} Full details</button>${can("sell") && q > 0 ? `<button class="btn ghost" onclick="A.sellMed('${m.id}')">${ic("receipt", 15)} Sell</button>` : ""}<button class="btn ghost" onclick="A.shelfClear()">Clear</button></div>`;
  } else {
    const meds = DB.meds.filter((m) => m.loc.sec === SHELF.sec),
      cats = uniq(meds.map((m) => m.cat)),
      bad = meds.filter((m) => stockStatus(m) !== "ok").length,
      out = meds.filter((m) => stockStatus(m) === "out").length;
    el.innerHTML = `<div class="si-sec"><span class="secbig">${SHELF.sec}</span><div><h3>${esc(SECTIONS[SHELF.sec])}</h3><p>${meds.length} medicines · ${bad} need attention · ${out} out of stock</p></div></div>
    <div class="sec-t">Categories on this wall</div><div class="catlist">${cats.map((c) => `<div><i style="background:${catColor(c)}"></i>${esc(CATS[c].name)}<b>${meds.filter((m) => m.cat === c).length}</b></div>`).join("")}</div>
    <div class="sec-t">Rack directory</div><div class="rackdir">${[1, 2, 3, 4]
      .map((r) => {
        const rm = meds.filter((m) => m.loc.rack === r);
        return `<div><b>Rack ${pad(r)}</b><span>${rm.length} items</span><small>${
          uniq(rm.map((m) => CATS[m.cat].name))
            .slice(0, 2)
            .join(", ") || "empty"
        }</small></div>`;
      })
      .join("")}</div>
    <div class="hint-b">${ic("target", 16)}<div>Search a medicine above, or <b>click any box</b> on the shelf. The exact rack, shelf level and bin light up.</div></div>`;
  }
}
function floorMap() {
  const sel = SHELF.sel ? medById(SHELF.sel) : null,
    hs = sel ? sel.loc.sec : null;
  const units = {
    A: [150, 66, 150, 34, "h"],
    B: [310, 66, 150, 34, "h"],
    C: [470, 66, 150, 34, "h"],
    D: [630, 66, 150, 34, "h"],
    H: [96, 120, 34, 130, "v"],
    G: [96, 262, 34, 130, "v"],
    E: [830, 120, 34, 130, "v"],
    F: [830, 262, 34, 130, "v"],
  };
  const doors = {
    A: [225, 112],
    B: [385, 112],
    C: [545, 112],
    D: [705, 112],
    H: [150, 185],
    G: [150, 327],
    E: [810, 185],
    F: [810, 327],
  };
  let s = `<svg viewBox="0 0 960 520" class="fmap"><defs><pattern id="tile" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#e8eef6" stroke-width="1"/></pattern></defs><rect x="70" y="40" width="820" height="440" rx="10" fill="#fff" stroke="#0b1f3a" stroke-width="4"/><rect x="74" y="44" width="812" height="432" fill="url(#tile)"/>`;
  s += `<rect x="425" y="474" width="110" height="12" fill="#fff"/><text x="480" y="506" text-anchor="middle" class="fm-l">ENTRANCE</text><path d="M480 500v-30" stroke="#0d9488" stroke-width="3" marker-end="url(#ar)"/>`;
  s += `<rect x="360" y="270" width="250" height="44" rx="8" fill="#0b1f3a"/><text x="485" y="297" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">DISPENSING COUNTER</text><rect x="620" y="270" width="64" height="44" rx="8" fill="#0d9488"/><text x="652" y="297" text-anchor="middle" fill="#fff" font-weight="700" font-size="11">CASH</text>`;
  s += `<rect x="200" y="190" width="120" height="26" rx="5" fill="#e2e8f0"/><text x="260" y="207" text-anchor="middle" class="fm-s">OTC display A</text><rect x="650" y="190" width="120" height="26" rx="5" fill="#e2e8f0"/><text x="710" y="207" text-anchor="middle" class="fm-s">Wellness display</text>`;
  s += `<rect x="110" y="420" width="130" height="40" rx="8" fill="#eef2f7"/><text x="175" y="445" text-anchor="middle" class="fm-s">Waiting area</text><rect x="700" y="410" width="160" height="50" rx="8" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="5 4"/><text x="780" y="440" text-anchor="middle" class="fm-s">Back store room</text><rect x="400" y="400" width="90" height="40" rx="8" fill="#e0f2fe"/><text x="445" y="424" text-anchor="middle" class="fm-s">Consultation</text>`;
  if (hs) {
    const d = doors[hs];
    s += `<path d="M480 468 V340 H${d[0]} V${d[1]}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="10 8" class="route"/><circle cx="${d[0]}" cy="${d[1]}" r="9" fill="#f59e0b" class="pulse-c"/>`;
  }
  Object.entries(units).forEach(([k, [x, y, w, h]]) => {
    const on = k === hs,
      cur = k === SHELF.sec,
      n = DB.meds.filter((m) => m.loc.sec === k).length;
    s += `<g class="fm-u ${on ? "hit" : ""}" onclick="A.mapOpen('${k}')" data-tip="<b>Section ${k}</b><br>${esc(SECTIONS[k])}<br>${n} medicines"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${on ? "#f59e0b" : cur ? "#0d9488" : "#14b8a6"}" opacity="${on ? 1 : 0.88}"/><text x="${x + w / 2}" y="${y + h / 2 + (w > h ? 5 : -4)}" text-anchor="middle" class="fm-k">${k}</text>${w > h ? `<text x="${x + w / 2}" y="${y + h + 14}" text-anchor="middle" class="fm-s">${esc(SECTIONS[k])}</text>` : `<text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" class="fm-s" fill="#fff">${n}</text>`}</g>`;
  });
  s += `<circle cx="150" cy="327" r="0"/><text x="113" y="404" class="fm-s" fill="#0369a1">❄ cold chain</text>`;
  if (sel)
    s += `<text x="480" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">▶ ${esc(sel.name)} — ${esc(locStr(sel.loc))}</text>`;
  return (
    s +
    '<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#0d9488"/></marker></defs></svg>'
  );
}
A.mapOpen = (s) => {
  SHELF.sec = s;
  SHELF.view = "3d";
  if (!(SHELF.sel && medById(SHELF.sel).loc.sec === s)) SHELF.sel = null;
  refresh(false);
};

function bindStage() {
  if (!$("#stage")) return;
  const st = $("#stage");
  let moved = 0;
  st.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".stage-ov button,.camtools")) return;
    SHELF.drag = {
      x: e.clientX,
      y: e.clientY,
      pan: e.shiftKey || e.button === 2,
    };
    moved = 0;
    st.setPointerCapture(e.pointerId);
    st.classList.add("grab");
  });
  st.addEventListener("pointermove", (e) => {
    const d = SHELF.drag;
    if (!d) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    moved += Math.abs(dx) + Math.abs(dy);
    d.x = e.clientX;
    d.y = e.clientY;
    const c = SHELF.cam;
    if (d.pan) {
      c.px += dx;
      c.py += dy;
    } else {
      c.ry += dx * 0.35;
      c.rx -= dy * 0.3;
    }
    applyCam(false);
  });
  const up = (e) => {
    if (SHELF.drag && moved < 5) {
      const t = document.elementFromPoint(e.clientX, e.clientY),
        b = t && t.closest && t.closest(".med");
      if (b) selectShelfMed(b.dataset.id, true);
    }
    SHELF.drag = null;
    st.classList.remove("grab");
  };
  st.addEventListener("pointerup", up);
  st.addEventListener("pointercancel", () => {
    SHELF.drag = null;
    st.classList.remove("grab");
  });
  st.addEventListener("contextmenu", (e) => e.preventDefault());
  st.addEventListener(
    "wheel",
    (e) => {
      if (st.classList.contains("pub") && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      SHELF.cam.z *= e.deltaY < 0 ? 1.1 : 1 / 1.1;
      applyCam(false);
    },
    { passive: false },
  );
  clearInterval(SHELF.timer);
  SHELF.timer = setInterval(() => {
    if (!SHELF.auto || !$("#stage") || SHELF.drag) return;
    SHELF.cam.ry += 0.5;
    if (Math.abs(SHELF.cam.ry) > 60)
      SHELF.cam.ry = -60 * Math.sign(SHELF.cam.ry);
    applyCam(false);
  }, 30);
}

PAGES.shelf = {
  title: "3D Pharmacy Shelf",
  icon: "box",
  render() {
    if (SHELF.focusId) {
      SHELF.sel = SHELF.focusId;
      const m = medById(SHELF.focusId);
      if (m) SHELF.sec = m.loc.sec;
      SHELF.view = "3d";
    }
    const tabs = `<div class="seg"><button class="${SHELF.view === "3d" ? "on" : ""}" onclick="A.shelfView('3d')">${ic("box", 15)} 3D Shelf</button><button class="${SHELF.view === "map" ? "on" : ""}" onclick="A.shelfView('map')">${ic("map", 15)} Floor map</button></div>`;
    const head = `<div class="page-h"><div><h1>3D Pharmacy Shelf</h1><p>A digital twin of the pharmacy wall — search any medicine and watch the exact rack, shelf level and bin light up.</p></div>${tabs}</div>`;
    if (SHELF.view === "map") {
      const rows = Object.keys(SECTIONS)
        .map((k) => {
          const ms = DB.meds.filter((m) => m.loc.sec === k),
            ok = ms.filter((m) => stockStatus(m) === "ok").length;
          return `<tr><td><span class="secpill">${k}</span></td><td><b>${esc(SECTIONS[k])}</b></td><td class="muted">${uniq(ms.map((m) => CATS[m.cat].name)).join(" · ")}</td><td>${ms.length}</td><td><div class="mini-bar"><div style="width:${(ok / ms.length) * 100}%"></div></div> ${Math.round((ok / ms.length) * 100)}%</td><td><button class="btn sm ghost" onclick="A.mapOpen('${k}')">Open in 3D</button></td></tr>`;
        })
        .join("");
      return (
        head +
        `<div class="card pad"><div class="card-h"><h3>${ic("map", 18)} Pharmacy floor plan</h3><span class="muted">Click a wall unit to open it in 3D. ${SHELF.sel ? "The dashed route leads from the entrance to the selected medicine." : "Search a medicine on the 3D tab to see its walking route."}</span></div>${floorMap()}</div><div class="card pad"><div class="card-h"><h3>Shelf directory — for new employees</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Section</th><th>What is stored</th><th>Medicines</th><th>Healthy stock</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`
      );
    }
    return (
      head +
      `<div class="shelf-layout"><div class="card shelf-main"><div class="stage-bar"><div class="sugwrap shsearch"><span class="si">${ic("search", 16)}</span><input id="sh-q" class="input" placeholder="Find a medicine on the shelf…" autocomplete="off"><div class="sug" id="sh-sug"></div></div><div class="mode-t" title="Colour boxes by"><button data-m="cat" class="${SHELF.mode === "cat" ? "on" : ""}" onclick="A.shelfMode('cat')">Category</button><button data-m="status" class="${SHELF.mode === "status" ? "on" : ""}" onclick="A.shelfMode('status')">Stock status</button></div></div><div class="sec-tabs" id="sec-tabs"></div>
      <div class="stage" id="stage"><div class="world" id="world"></div>
        <div class="stage-ov tl"><span class="chip">${ic("move", 13)} drag = rotate · scroll = zoom · shift+drag = pan</span></div>
        <div class="stage-ov tr"><div class="camtools"><button onclick="A.cam('in')" title="Zoom in">${ic("zin", 17)}</button><button onclick="A.cam('out')" title="Zoom out">${ic("zout", 17)}</button><span id="zlabel">78%</span><button onclick="A.cam('left')" title="Rotate left">${ic("left", 17)}</button><button onclick="A.cam('right')" title="Rotate right">${ic("right", 17)}</button><button onclick="A.cam('up')" title="Tilt">${ic("up2", 17)}</button><button onclick="A.cam('down')" title="Tilt">${ic("down2", 17)}</button><button id="auto-b" class="${SHELF.auto ? "on" : ""}" onclick="A.shelfAuto()" title="Auto-rotate">${ic("rotate", 17)}</button><button onclick="A.camReset()" class="rs" title="Reset camera">${ic("refresh", 15)} Reset</button></div></div>
        <div class="stage-ov bl"><div class="viewbtns"><button onclick="A.cam('front')">Front</button><button onclick="A.cam('iso')">Angled</button><button onclick="A.cam('top')">Top</button></div></div>
        <div class="stage-ov br legend3d"><span><i class="g"></i>Healthy</span><span><i class="y"></i>Low</span><span><i class="r"></i>Critical</span><span><i class="x"></i>Out</span></div></div></div>
      <aside class="card shelf-info pad" id="shelf-info"></aside></div>`
    );
  },
  mount() {
    if (SHELF.view !== "3d") return;
    renderTabs();
    buildScene();
    resetCam(false);
    shelfInfo();
    attachSuggest($("#sh-q"), $("#sh-sug"), A.shelfPick, { showLoc: true });
    if (SHELF.focusId) {
      const id = SHELF.focusId;
      SHELF.focusId = null;
      setTimeout(() => selectShelfMed(id), 120);
    } else if (SHELF.sel) {
      const m = medById(SHELF.sel);
      if (m) setTimeout(() => focusCam(m, true), 200);
    }
    bindStage();
  },
};
