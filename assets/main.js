(function () {
  const S = window.SITE;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (q, el) => (el || document).querySelector(q);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Colours per area, chosen to sit on sand and keep 3:1 against it
  const COL = { epilepsy: "#C4621A", sleep: "#4E8FB3", immuno: "#2F6F73", dementia: "#3F5C8C", stroke: "#9C3B2E", headache: "#8A6A1F", movement: "#5E6A2E", other: "#5B6472" };
  const theme = (id) => S.themes.find((t) => t.id === id);

  const abstracts = [];
  S.meetings.forEach((m) => m.items.forEach((it) => abstracts.push(Object.assign({ meeting: m }, it))));
  if ($("#nAbs")) $("#nAbs").textContent = abstracts.length;
  
  /* ---------- Home highlights: papers with a `highlight` number, in that order ---------- */
  const hl = $("#hlList");
  if (hl) {
    const picks = S.papers.filter((p) => p.highlight).sort((a, b) => a.highlight - b.highlight).slice(0, 3);
    if (!picks.length) hl.closest(".hl").remove();
    else hl.innerHTML = picks.map((p) => `<a class="hl__card" href="#paper-${esc(p.slug)}">
        <span class="hl__k">${esc(p.journal)} · ${esc(p.year)}</span>
        <span class="hl__t">${esc(p.title)}</span>
        <span class="hl__go" aria-hidden="true">→</span></a>`).join("");
  }

  /* ---------- Papers list ---------- */
  const list = $("#paperList");
  list.innerHTML = S.papers.map((p, i) => `
    <li class="paper" data-theme="${p.theme}" data-also="${p.also || ""}">
      <button class="paper__btn" data-slug="${p.slug}" aria-haspopup="dialog">
        <span class="paper__yr">${p.year}</span>
        <canvas class="obj3d" data-obj="${p.obj}" aria-hidden="true"></canvas>
        <span>
          <span class="paper__t">${esc(p.title)}</span>
          <span class="paper__meta"><i>${esc(p.journal)}</i><span>${esc(p.type)}</span>${p.first ? '<span class="badge">First author</span>' : ""}</span>
          <span class="paper__doi">DOI ${esc(p.doi)}</span>
        </span>
        <span class="paper__go" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></span>
      </button>
    </li>`).join("");
  window.mountObjects && window.mountObjects(list);
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-slug]"); if (b) openPaper(b.dataset.slug, b); });

  const used = S.themes.filter((t) => S.papers.some((p) => p.theme === t.id || p.also === t.id));
  const chips = $("#paperChips");
  chips.innerHTML = `<button class="chip" aria-pressed="true" data-f="all">All</button>` +
    used.map((t) => `<button class="chip" aria-pressed="false" data-f="${t.id}">${t.short}</button>`).join("");
  chips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    chips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === c));
    list.querySelectorAll(".paper").forEach((li) => { li.hidden = !(c.dataset.f === "all" || li.dataset.theme === c.dataset.f || li.dataset.also === c.dataset.f); });
  });

  /* ---------- Meetings ---------- */
  $("#meetings").innerHTML = S.meetings.map((m) => `
    <article class="meeting${m.items.length > 3 ? " meeting--wide" : ""}">
      <div class="meeting__tag">${m.short}<small>${m.year} · ${esc(m.place)}</small></div>
      <div>
        <p class="meeting__name">${esc(m.name)}</p>
        <ul class="abs-list">${m.items.map((a) => `
          <li class="abs"><a href="${a.url}" target="_blank" rel="noopener">
            <i class="sw" style="background:${COL[a.theme]}" aria-hidden="true"></i>
            <div><span>${esc(a.title)}</span>${a.code ? `<code>${esc(a.code)}</code>` : ""}</div>
          </a></li>`).join("")}
        </ul>
      </div>
    </article>`).join("");

  /* ---------- Research map ---------- */
  const svg = $("#mapSvg"), tip = $("#mapTip"), stage = svg.parentElement;
  const NS = "http://www.w3.org/2000/svg";
  const narrow = matchMedia("(max-width: 600px)").matches; // phones get a taller drawing so labels stay readable
  const VW = narrow ? 560 : 800, VH = narrow ? 980 : 690, CX = VW / 2, CY = VH / 2;
  svg.setAttribute("viewBox", `0 0 ${VW} ${VH}`);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // map-only order: areas that share studies sit next to each other on the ring
  // Disease areas sit on the ring. Secondary categories (themes with `secondary: true`, e.g. Sleep) cut across
  // diseases: they get no spoke and sit inside the ring, near the areas whose studies they share.
  const ORDER = ["epilepsy", "immuno", "dementia", "movement", "headache", "stroke", "other"];
  const prim = S.themes.filter((t) => !t.secondary);
  const ring = ORDER.map((id) => prim.find((t) => t.id === id)).filter(Boolean).concat(prim.filter((t) => !ORDER.includes(t.id)));
  const hubs = ring.map((t, i) => {
    const a = -Math.PI / 2 + (i / ring.length) * Math.PI * 2;
    return { t, x: CX + Math.cos(a) * (narrow ? 165 : 262), y: CY + Math.sin(a) * (narrow ? 340 : 248), a };
  });
  const hubOf = (id) => hubs.find((h) => h.t.id === id);
  const items = S.papers.map((p) => ({ kind: "paper", p, theme: p.theme, also: p.also }))
    .concat(abstracts.map((a) => ({ kind: "abs", p: a, theme: a.theme, also: a.also })));
  S.themes.filter((t) => t.secondary).forEach((t) => {
    let sx = 0, sy = 0;
    items.forEach((it) => { const other = it.also === t.id ? it.theme : it.theme === t.id ? it.also : null; const h = other && hubOf(other); if (h) { sx += Math.cos(h.a); sy += Math.sin(h.a); } });
    if (!sx && !sy) return; // nothing links to it yet
    const a = Math.atan2(sy, sx), k = narrow ? 0.74 : 0.56;
    hubs.push({ t, sec: true, a, x: CX + Math.cos(a) * (narrow ? 165 : 262) * k, y: CY + Math.sin(a) * (narrow ? 340 : 248) * k });
  });
  items.forEach((it) => {
    const h = hubOf(it.theme);
    if (it.also) { const h2 = hubOf(it.also), mx = (h.x + h2.x) / 2, my = (h.y + h2.y) / 2, d = Math.hypot(mx - CX, my - CY) || 1, out = narrow ? 1.08 : 1.1; it.tx = CX + (mx - CX) / d * d * out; it.ty = CY + (my - CY) / d * d * out; }
    else { it.tx = h.x; it.ty = h.y; }
  });
  items.forEach((it) => { const h = { x: it.tx, y: it.ty }; const J = narrow ? 90 : 60; it.x = h.x + (rnd() - 0.5) * J; it.y = h.y + (rnd() - 0.5) * J; it.r = it.kind === "paper" ? 15 : 9; });

  // Small force layout, run once
  for (let k = 0; k < 320; k++) {
    items.forEach((a) => {
      const h = hubOf(a.theme);
      a.x += (a.tx - a.x) * 0.02; a.y += (a.ty - a.y) * 0.02;
      // push slightly toward the centre so clusters face each other
      a.x += (CX - a.x) * 0.002; a.y += (CY - a.y) * 0.002;
    });
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j];
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
        const min = a.r + b.r + (narrow ? 18 : 10);
        if (d < min) { const f = (min - d) / d / 2; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; }
      }
      // keep off the hub label
      const a = items[i], h = hubOf(a.theme);
      let dx = a.x - h.x, dy = a.y - h.y, d = Math.hypot(dx, dy) || 0.01;
      const hk = narrow ? 50 : 40; if (d < hk) { a.x = h.x + (dx / d) * hk; a.y = h.y + (dy / d) * hk; }
      if (narrow) hubs.filter((hb) => !hb.sec).forEach((hb) => { // phones: keep nodes off the hub labels, which sit outside the clusters
        const lx = hb.x + Math.cos(hb.a) * 82, ly = hb.y + Math.sin(hb.a) * 82, ex = a.x - lx, ey = a.y - ly, ed = Math.hypot(ex / 2.8, ey) || 0.01;
        if (ed < 44) { a.x = lx + (ex / ed) * 46; a.y = ly + (ey / ed) * 46; }
      });
    }
  }
  items.forEach((a) => { a.x = Math.max(20, Math.min(VW - 20, a.x)); a.y = Math.max(20, Math.min(VH - 20, a.y)); });

  const gLinks = document.createElementNS(NS, "g"), gHubs = document.createElementNS(NS, "g"), gNodes = document.createElementNS(NS, "g"), gPulse = document.createElementNS(NS, "g");
  const defs = document.createElementNS(NS, "defs");
  svg.append(defs, gLinks, gPulse, gHubs, gNodes);

  // hub-to-hub spine (faint), suggests a single method shared across areas
  // Spokes from a central core: one method (evidence synthesis) feeding every area
  hubs.filter((h) => !h.sec).forEach((h, i) => {
    const l = document.createElementNS(NS, "line"); Object.entries({ x1: CX, y1: CY, x2: h.x, y2: h.y, class: "m-spoke" }).forEach(([k, v]) => l.setAttribute(k, v)); l.style.stroke = COL[h.t.id]; gLinks.append(l);
    const f = document.createElementNS(NS, "line"); Object.entries({ x1: CX, y1: CY, x2: h.x, y2: h.y, class: "m-flow", "stroke-dasharray": "2 14" }).forEach(([k, v]) => f.setAttribute(k, v)); f.style.stroke = COL[h.t.id]; f.style.animationDelay = (-i * 0.37) + "s"; gLinks.append(f);
  });
  const core = document.createElementNS(NS, "g"); core.setAttribute("class", "m-core");
  core.innerHTML = `<circle cx="${CX}" cy="${CY}" r="62"/><text x="${CX}" y="${CY - 4}" text-anchor="middle">Network</text><text x="${CX}" y="${CY + 12}" text-anchor="middle">meta-analysis</text>`;

  items.forEach((it, i) => {
    const h = hubOf(it.theme);
    const l = document.createElementNS(NS, "line");
    Object.entries({ x1: h.x, y1: h.y, x2: it.x, y2: it.y, class: "m-link", "data-theme": it.theme }).forEach(([k, v]) => l.setAttribute(k, v)); l.style.stroke = COL[it.theme];
    gLinks.append(l); it.link = l;
    if (it.also) { // bridge study: a second straight link to the other area it belongs to
      const h2 = hubOf(it.also), l2 = document.createElementNS(NS, "line");
      Object.entries({ x1: h2.x, y1: h2.y, x2: it.x, y2: it.y, class: "m-link", "data-theme": it.also }).forEach(([k, v]) => l2.setAttribute(k, v));
      l2.style.stroke = COL[it.also]; gLinks.append(l2); it.link2 = l2;
    }

    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "m-node"); g.setAttribute("data-theme", it.theme); if (it.also) g.setAttribute("data-also", it.also); g.setAttribute("tabindex", "0");
    g.setAttribute("role", it.kind === "paper" ? "button" : "link");
    g.setAttribute("aria-label", (it.kind === "paper" ? "Journal paper: " : "Abstract: ") + it.p.title);
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", it.x); c.setAttribute("cy", it.y); c.setAttribute("r", it.r);
    let paint = COL[it.theme];
    if (it.also) { // half in each area's colour, split along the line between the two hubs
      const h1 = hubOf(it.theme), h2 = hubOf(it.also), gid = "mg" + i, lg = document.createElementNS(NS, "linearGradient");
      Object.entries({ id: gid, gradientUnits: "userSpaceOnUse", x1: it.x + (h1.x - it.x) * 0.02, y1: it.y + (h1.y - it.y) * 0.02, x2: it.x + (h2.x - it.x) * 0.02, y2: it.y + (h2.y - it.y) * 0.02 }).forEach(([k, v]) => lg.setAttribute(k, v));
      lg.innerHTML = `<stop offset="0.5" stop-color="${COL[it.theme]}"/><stop offset="0.5" stop-color="${COL[it.also]}"/>`;
      defs.append(lg); paint = `url(#${gid})`;
    }
    if (it.kind === "paper") { c.setAttribute("fill", paint); }
    else { c.setAttribute("fill", "#E9ECE8"); c.setAttribute("stroke", paint); c.setAttribute("stroke-width", "2"); }
    g.append(c);
    if (it.kind === "abs") {
      const a = document.createElementNS(NS, "a");
      a.setAttribute("href", it.p.url); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener");
      a.setAttribute("aria-label", g.getAttribute("aria-label")); g.removeAttribute("tabindex"); g.removeAttribute("role"); g.removeAttribute("aria-label");
      a.append(g); gNodes.append(a); a.addEventListener("focus", () => g.dispatchEvent(new Event("focus"))); a.addEventListener("blur", () => g.dispatchEvent(new Event("blur")));
    } else gNodes.append(g);
    it.el = g;

    const show = () => {
      const r = stage.getBoundingClientRect(), s = r.width / VW;
      const venue = it.kind === "paper" ? `${it.p.journal} · ${it.p.year}` : `${it.p.meeting.short} ${it.p.meeting.year}${it.p.code ? " · " + it.p.code : ""}`;
      tip.innerHTML = `${esc(it.p.title)}<small>${esc(venue)}</small>`;
      let x = it.x * s + 16, y = it.y * s + 16;
      if (x > r.width - 300) x = Math.max(0, it.x * s - 316);
      if (y > r.height - 120) y = it.y * s - 120;
      tip.style.left = x + "px"; tip.style.top = y + "px"; tip.classList.add("on");
      highlight(it.theme);
    };
    const hide = () => { tip.classList.remove("on"); highlight(activeTheme); };
    const go = () => { if (it.kind === "paper") openPaper(it.p.slug, g); };
    g.addEventListener("pointerenter", show); g.addEventListener("pointerleave", hide);
    g.addEventListener("focus", show); g.addEventListener("blur", hide);
    g.addEventListener("click", go);
    if (it.kind === "paper") g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });

  gHubs.append(core);
  hubs.forEach((h) => {
    const g = document.createElementNS(NS, "g"); g.setAttribute("class", "m-hub" + (h.sec ? " m-sec" : "")); g.setAttribute("data-theme", h.t.id);
    const d = document.createElementNS(NS, "circle"); d.setAttribute("class", "hub-dot"); d.setAttribute("cx", h.x); d.setAttribute("cy", h.y); d.setAttribute("r", h.sec ? 7 : 4);
    if (h.sec) d.style.stroke = COL[h.t.id];
    const t = document.createElementNS(NS, "text");
    if (h.sec) { // secondary category: small ring, label underneath in its own colour
      const cs = Math.cos(h.a); t.setAttribute("x", h.x + (narrow ? (cs > 0 ? -14 : 14) : 0)); t.setAttribute("y", h.y + (narrow ? 8 : 26)); t.setAttribute("text-anchor", narrow ? (cs > 0 ? "end" : "start") : "middle"); t.textContent = h.t.short; t.style.fill = COL[h.t.id];
      g.append(d, t); gHubs.append(g); return;
    }
    const right = !narrow && Math.cos(h.a) > 0.2, left = !narrow && Math.cos(h.a) < -0.2;
    if (narrow) { t.setAttribute("x", h.x + Math.cos(h.a) * 82); t.setAttribute("y", h.y + Math.sin(h.a) * 82 + 8); } // label sits outside its cluster
    else { t.setAttribute("x", h.x + (right ? 12 : left ? -12 : 0)); t.setAttribute("y", h.y + (Math.sin(h.a) < -0.5 ? -14 : Math.sin(h.a) > 0.5 ? 28 : 6)); }
    t.setAttribute("text-anchor", right ? "start" : left ? "end" : "middle");
    const parts = h.t.short.split(" & ");
    if (parts.length === 2) { // two-word areas go on two lines so they stay clear of the nodes
      const x = t.getAttribute("x"), t1 = document.createElementNS(NS, "tspan"), t2 = document.createElementNS(NS, "tspan");
      t1.setAttribute("x", x); t1.textContent = parts[0]; t2.setAttribute("x", x); t2.setAttribute("dy", "1.15em"); t2.textContent = "& " + parts[1];
      t.append(t1, t2);
    } else t.textContent = h.t.short;
    g.append(d, t); gHubs.append(g);
    // keep every label inside the drawing (long names near the edges get nudged in)
    const fit = () => { try { const bb = t.getBBox(), pad = 6; let dx = 0; if (bb.x < pad) dx = pad - bb.x; else if (bb.x + bb.width > VW - pad) dx = VW - pad - bb.x - bb.width; if (dx) [t, ...t.children].forEach((n) => n.setAttribute("x", +n.getAttribute("x") + dx)); } catch (e) {} };
    requestAnimationFrame(fit); if (document.fonts) document.fonts.ready.then(fit); // re-fit once the web font has loaded
  });

  // Legend doubles as a filter
  let activeTheme = null;
  const legend = $("#legend");
  legend.innerHTML = S.themes.map((t) => {
    const np = S.papers.filter((p) => p.theme === t.id || p.also === t.id).length, na = abstracts.filter((a) => a.theme === t.id || a.also === t.id).length;
    return `<li><button aria-pressed="false" data-t="${t.id}"><i class="sw" style="background:${COL[t.id]}"></i>${t.name}<span class="ct">${[np ? np + (np > 1 ? " papers" : " paper") : "", na ? na + (na > 1 ? " abstracts" : " abstract") : ""].filter(Boolean).join(" · ")}</span></button></li>`;
  }).join("");
  // Each research area leads to its papers (or, with no paper yet, to its abstracts)
  function goToArea(id) {
    const chip = chips.querySelector(`.chip[data-f="${id}"]`);
    if (chip) { location.hash = "#papers"; chip.click(); return; }
    const d = $(".abs-drawer"); if (d) d.open = true;
    location.hash = "#abstracts";
  }
  legend.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) goToArea(b.dataset.t); });
  svg.addEventListener("click", (e) => { const h = e.target.closest(".m-hub"); if (h) goToArea(h.dataset.theme); });
  legend.querySelectorAll("button").forEach((b) => b.removeAttribute("aria-pressed"));

  function highlight(id) {
    svg.classList.toggle("dim", !!id);
    svg.querySelectorAll("[data-theme]").forEach((el) => el.classList.toggle("hl", el.dataset.theme === id || (!!id && el.dataset.also === id)));
  }

  // Signal pulses travel from hub to paper, one every ~3s, only while the map is on screen
  let pulseTimer = 0;
  function pulse() {
    const it = items[(Math.random() * items.length) | 0], h = hubOf(it.theme);
    const c = document.createElementNS(NS, "circle"); c.setAttribute("r", 3.5); c.setAttribute("class", "m-pulse"); c.setAttribute("fill", COL[it.theme]); c.style.color = COL[it.theme];
    gPulse.append(c);
    setTimeout(() => { it.link.classList.add("lit"); setTimeout(() => it.link.classList.remove("lit"), 900); }, 500);
    if (it.link2) setTimeout(() => { it.link2.classList.add("lit"); setTimeout(() => it.link2.classList.remove("lit"), 900); }, 1100);
    const t0 = performance.now(), dur = 1600;
    (function f(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const k1 = Math.min(1, e * 2), k2 = Math.max(0, e * 2 - 1);
      const px = k2 > 0 ? h.x + (it.x - h.x) * k2 : CX + (h.x - CX) * k1, py = k2 > 0 ? h.y + (it.y - h.y) * k2 : CY + (h.y - CY) * k1;
      c.setAttribute("cx", px); c.setAttribute("cy", py);
      c.setAttribute("opacity", 1 - Math.max(0, k - 0.7) / 0.3);
      if (k < 1) requestAnimationFrame(f); else c.remove();
    })(t0);
  }
  // One-time entrance: nodes grow out from their hubs when the map first appears
  let entered = false;
  function enter() {
    if (entered || reduce) return; entered = true;
    items.forEach((it, i) => {
      const h = hubOf(it.theme), c = it.el.firstChild;
      c.animate([{ transform: `translate(${h.x - it.x}px, ${h.y - it.y}px) scale(0.4)`, opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 700, delay: 40 + i * 18, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" });
      it.link.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 40 + i * 18, fill: "backwards" });
      if (it.link2) it.link2.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 500 + i * 18, fill: "backwards" });
    });
  }
  new IntersectionObserver((es) => {
    if (es[0].isIntersecting) { enter(); if (!reduce && !pulseTimer) pulseTimer = setInterval(pulse, 1100); }
    else { clearInterval(pulseTimer); pulseTimer = 0; }
  }, { threshold: 0.35 }).observe(stage);

  /* ---------- Story sheet ---------- */
  const sheet = $("#sheet"), panel = $(".sheet__panel"), body = $("#sheetBody");
  let lastFocus = null;
  function storyHTML(p) {
    const i = S.papers.indexOf(p), prev = S.papers[i - 1], next = S.papers[i + 1];
    const authors = esc(p.authors).replace(/Raj R/g, "<b>Raj R</b>");
    const th = theme(p.theme);
    const storyParas = p.story ? p.story.split(/\n\n+/).map((t) => `<p>${esc(t)}</p>`).join("") : "";
    const card = (q, label) => q ? `<button class="story__card" data-go="${q.slug}"><small>${label}</small><span>${esc(q.title)}</span><i>${esc(q.journal)} · ${q.year}</i></button>` : "<span></span>";
    return `<div class="story" style="--th:${COL[p.theme]}">
      <header class="story__head">
        <canvas class="obj3d obj3d--big" data-obj="${p.obj}" aria-hidden="true" title="Drag to turn"></canvas>
        <div class="story__headtext">
          <p class="story__kicker"><span class="dot"></span>${esc(th.name)} · ${esc(p.type)}${p.first ? ' <span class="badge">First author</span>' : ""}</p>
          <h3 id="sheetTitle">${esc(p.title)}</h3>
          <p class="story__journal"><i>${esc(p.journal)}</i> · ${esc(p.cite)}</p>
          <p class="story__doi"><a href="https://doi.org/${p.doi}" target="_blank" rel="noopener">DOI ${esc(p.doi)}</a></p>
        </div>
      </header>
      ${p.stats ? `<dl class="story__stats">${p.stats.map((s) => `<div><dt>${esc(s[1])}</dt><dd>${esc(s[0])}</dd></div>`).join("")}</dl>` : ""}
      ${p.graphic ? `<figure class="story__graphic"><h4>Graphical abstract</h4><a href="${esc(p.graphic.src)}" target="_blank" rel="noopener"><img src="${esc(p.graphic.src)}" alt="${esc(p.graphic.alt)}" loading="lazy" decoding="async"></a></figure>` : ""}
      <div class="story__grid">
        <div class="story__main">
          <h4>The question</h4>
          <p class="story__q">${esc(p.question)}</p>
          ${storyParas ? `<h4>The story behind it</h4><div class="story__tale">${storyParas}</div>` : ""}
          ${p.found && p.found.length ? `<h4>What we found</h4><ol class="story__found">${p.found.map((f) => `<li>${esc(f)}</li>`).join("")}</ol>` : ""}
          ${p.why ? `<h4>Why it matters</h4><p class="story__why">${esc(p.why)}</p>` : ""}
        </div>
        <aside class="story__side">
          <div class="story__meta">
            <p class="lbl">Authors</p><p>${authors}</p>
            <p class="lbl">DOI</p><p><a class="doi-link" href="https://doi.org/${p.doi}" target="_blank" rel="noopener">${esc(p.doi)}</a></p>
            ${p.context ? `<p class="lbl">Context</p><p>${esc(p.context)}</p>` : ""}
            <a class="btn" href="${p.url}" target="_blank" rel="noopener">Read the paper</a>
          </div>
        </aside>
      </div>
      <nav class="story__nav" aria-label="More papers">${card(prev, "Previous paper")}${card(next, "Next paper")}</nav>
    </div>`;
  }
  function openPaper(slug, from) {
    if (location.hash !== "#paper-" + slug) history.pushState(null, "", "#paper-" + slug);
    const p = S.papers.find((x) => x.slug === slug);
    // from the list, the paper's tape plays first; inside the sheet, papers switch directly
    show(slug, from);
  }
  function show(slug, from) {
    const p = S.papers.find((x) => x.slug === slug); if (!p) return;
    if (from) lastFocus = from;
    body.innerHTML = storyHTML(p);
    $("#sheetScroll").scrollTop = 0;
    window.mountObjects && window.mountObjects(body);
    sheet.classList.add("open"); sheet.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    document.title = p.title.split(":")[0] + " · Rishu Raj";
    setTimeout(() => panel.focus({ preventScroll: true }), 30);
  }
  function hideSheet() {
    sheet.classList.remove("open"); sheet.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
    document.title = "Rishu Raj · Neurology physician-scientist in training";
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function close() {
    if (location.hash.startsWith("#paper-")) history.pushState(null, "", "#" + (window.__page || "papers"));
    hideSheet();
  }
  sheet.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) close();
    const g = e.target.closest("[data-go]"); if (g) openPaper(g.dataset.go);
  });
  document.addEventListener("keydown", (e) => {
    if (!sheet.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") { // keep focus inside the sheet
      const f = panel.querySelectorAll("a, button"); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  /* ---------- Why neurology: two small interactive beats ---------- */
  (function beats() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const fit = (c) => { const r = c.getBoundingClientRect(); if (!r.width) return null; if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); } const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); return [x, r.width, r.height]; };
    let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);

    /* Minutes: a left MCA occlusion on an axial T2 slice. The core spreads outward from the deep
       grey matter into the cortex; restoring flow rescues whatever penumbra is left. */
    const clock = $("#minClock"), loss = $("#minLoss"), btn = $("#minBtn"), scrub = $("#minScrub"), card = $("#beatMin"), mv = $("#minViz");
    if (clock && mv) {
      const G = 160, arrive = new Float32Array(G * G).fill(-1);
      // value noise for an irregular front
      const nz = new Float32Array(17 * 17).map(() => rnd());
      const noise = (x, y) => { const X = x * 16, Y = y * 16, i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, a = nz[j * 17 + i], b = nz[j * 17 + i + 1], c = nz[(j + 1) * 17 + i], d = nz[(j + 1) * 17 + i + 1]; return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
        const u = i / G, v = j / G, nx = (u - 0.5) / 0.326, ny = (v - 0.512) / 0.398, r = Math.hypot(nx, ny);
        if (nx < 0.05 || r > 0.9) continue;                        // patient's left only (image right), inside the brain
        const ang = Math.atan2(ny, nx);
        if (ang < -1.05 || ang > 1.2) continue;                     // spare the ACA strip in front and the PCA behind
        if (nx < 0.32 && ny < -0.25) continue;
        const deep = Math.hypot(nx - 0.32, ny - 0.02);
        arrive[j * G + i] = 15 + deep * 330 + (noise(u, v) - 0.5) * 120;   // minutes until infarcted
      }
      const t2 = new Image(); t2.src = "assets/scan/t2.jpg";
      const off = document.createElement("canvas"); off.width = off.height = G; const ox = off.getContext("2d"), od = ox.createImageData(G, G);
      let t0 = 0, acc = 0, run = false, saved = -1, seen = false;
      const SPEED = 2;                                                  // simulated minutes per real second
      const now = () => acc + (run ? (performance.now() - t0) / 1000 : 0);
      const simMin = () => Math.min(360, now() * SPEED);
      const fmt = (m) => { const h = Math.floor(m / 60), mm = Math.floor(m % 60); return h ? `${h} h ${String(mm).padStart(2, "0")} min` : `${mm} min`; };
      function draw() {
        const f = fit(mv); if (!f) return; const [x, w, h] = f, m = saved >= 0 ? saved : simMin();
        x.clearRect(0, 0, w, h);
        if (t2.complete && t2.naturalWidth) { x.globalAlpha = 0.9; x.drawImage(t2, 0, 0, w, h); x.globalAlpha = 1; }
        const pulse = 0.75 + 0.25 * Math.sin(performance.now() / 300);
        for (let k = 0; k < G * G; k++) {
          const a = arrive[k], o = k * 4;
          if (a < 0) { od.data[o + 3] = 0; continue; }
          if (a <= m) { od.data[o] = 214; od.data[o + 1] = 40; od.data[o + 2] = 74; od.data[o + 3] = 175; }
          else if (saved >= 0) { od.data[o] = 110; od.data[o + 1] = 224; od.data[o + 2] = 190; od.data[o + 3] = 95; }
          else { od.data[o] = 255; od.data[o + 1] = 176; od.data[o + 2] = 92; od.data[o + 3] = 85 * pulse; }
        }
        ox.putImageData(od, 0, 0);
        x.imageSmoothingEnabled = true; x.drawImage(off, 0, 0, w, h);
        x.font = '500 10px "Geist Mono", monospace'; x.fillStyle = "rgba(233,236,232,0.6)";
        x.fillText("R", 8, h / 2 + 3); x.fillText("L", w - 14, h / 2 + 3);
      }
      function paint() {
        const m = saved >= 0 ? saved : simMin(); clock.textContent = fmt(m);
        if (scrub && document.activeElement !== scrub) { scrub.value = Math.round(m); }
        if (scrub) { scrub.style.setProperty("--p", (m / 360 * 100).toFixed(2) + "%"); scrub.setAttribute("aria-valuetext", `${Math.round(m)} minutes since onset`); }
        if (saved >= 0) return;
        const lost = m * 1.9; loss.textContent = m < 3 ? "since symptom onset" : `since onset · about ${lost < 1000 ? Math.round(lost) + " million" : (lost / 1000).toFixed(2) + " billion"} neurons lost`;
        if (m >= 360) { setRun(false); }
      }
      let raf = 0;
      const loop = () => { paint(); draw(); raf = run ? requestAnimationFrame(loop) : 0; };
      const setRun = (on) => { if (saved >= 0 || on === run) return; if (on) { t0 = performance.now(); run = true; if (!raf) raf = requestAnimationFrame(loop); } else { acc = now(); run = false; } };
      new IntersectionObserver((es) => { const v = es[0].isIntersecting; if (v) seen = true; setRun(v && !document.hidden && !reduce); draw(); }, { threshold: 0.4 }).observe(card);
      document.addEventListener("visibilitychange", () => setRun(!document.hidden && seen && window.__page === "why" && !reduce));
      btn.addEventListener("click", () => {
        if (saved < 0) {
          const m = simMin(); setRun(false); saved = m; card.classList.add("saved");
          let pen = 0, core = 0; for (const a of arrive) { if (a < 0) continue; if (a <= m) core++; else pen++; }
          loss.textContent = `Flow restored at ${fmt(m)}. ${Math.round((pen / (pen + core)) * 100)}% of the territory saved.`;
          btn.textContent = "Run it again"; draw();
        } else { saved = -1; acc = 0; card.classList.remove("saved"); btn.textContent = "Restore flow"; setRun(true); }
      });
      // The slider: drag through the six hours yourself. Scrubbing pauses the clock; Restore flow still works.
      if (scrub) scrub.addEventListener("input", () => {
        if (saved >= 0) { saved = -1; card.classList.remove("saved"); btn.textContent = "Restore flow"; }
        if (run) setRun(false);
        acc = +scrub.value / SPEED; paint(); draw();
      });
      if (reduce) { acc = 60; }
      t2.onload = draw; addEventListener("resize", draw);
    }

    /* Years: the same patient across a decade. The disease advances; the circle around him grows. */
    const track = $("#yrsTrack"), text = $("#yrsText"), yv = $("#yrsViz");
    if (track) {
      const notes = [
        "A tremor in his right hand. He comes alone, unsure what the word Parkinson's will mean for him.",
        "The first medicine works. He jokes that his handwriting is now better than mine.",
        "His daughter starts coming to visits. Now there are two sets of questions, and both matter.",
        "Doses creep up and mornings get harder. We plan the timing around his morning walk.",
        "A fall at home. We talk about safety, and about what he still wants to do.",
        "Sleep and mood join the agenda. Some visits are more about the family than the tremor.",
        "His grandson comes along and asks the best question of the day.",
        "His memory starts to slip. He still remembers my name, and asks how my exams went.",
        "We plan ahead together: what care will look like, and who decides when he cannot.",
        "Still coming back. The disease has changed him; the relationship has held."
      ];
      track.innerHTML = Array.from({ length: 10 }, (_, i) => `<i data-y="${i + 1}"></i>`).join("");
      const dots = [...track.children]; let cur = 0, auto = !reduce, timer = 0, shown = 1, raf = 0;
      function drawY() {
        const f = yv && fit(yv); if (!f) return; const [x, w, h] = f, y = shown, T = performance.now() / 1000;
        x.clearRect(0, 0, w, h);
        const P = [w * 0.38, h * 0.5], D = [w * 0.8, h * 0.3];
        const fam = [{ at: 3, p: [w * 0.2, h * 0.24], n: "Daughter" }, { at: 7, p: [w * 0.22, h * 0.8], n: "Grandson" }];
        // the bond: thickens every year, one bead per visit travelling along it
        const k = Math.min(1, (y - 1) / 9);
        x.strokeStyle = `rgba(255,79,128,${0.25 + 0.5 * k})`; x.lineWidth = 1 + k * 5; x.lineCap = "round";
        x.beginPath(); x.moveTo(P[0], P[1]); x.quadraticCurveTo((P[0] + D[0]) / 2, P[1] - 30, D[0], D[1]); x.stroke();
        for (let i = 0; i < y * 2; i++) { const u = ((T * 0.12 + i / (y * 2)) % 1), bx = (1 - u) ** 2 * P[0] + 2 * (1 - u) * u * (P[0] + D[0]) / 2 + u * u * D[0], by = (1 - u) ** 2 * P[1] + 2 * (1 - u) * u * (P[1] - 30) + u * u * D[1];
          x.fillStyle = "rgba(255,210,225,0.85)"; x.beginPath(); x.arc(bx, by, 1.6, 0, Math.PI * 2); x.fill(); }
        // family joins the visits
        fam.forEach((m) => { if (y < m.at) return; const a = Math.min(1, (y - m.at + 1) / 1.5);
          x.strokeStyle = `rgba(233,236,232,${0.35 * a})`; x.lineWidth = 1; x.beginPath(); x.moveTo(m.p[0], m.p[1]); x.lineTo(P[0], P[1]); x.stroke();
          x.beginPath(); x.moveTo(m.p[0], m.p[1]); x.lineTo(D[0], D[1]); x.setLineDash([2, 4]); x.stroke(); x.setLineDash([]);
          x.fillStyle = `rgba(110,224,190,${a})`; x.beginPath(); x.arc(m.p[0], m.p[1], 6, 0, Math.PI * 2); x.fill(); });
        // the patient: tremor grows, the circle dims and the memory halo frays in later years
        const trem = (0.4 + y * 0.25) * Math.sin(T * 30), r = 13 - y * 0.35;
        if (y >= 8) { x.strokeStyle = "rgba(233,236,232,0.25)"; x.setLineDash([3, 5]); x.lineWidth = 1; x.beginPath(); x.arc(P[0], P[1], r + 8 + Math.sin(T * 2) * 1.5, 0, Math.PI * 2); x.stroke(); x.setLineDash([]); }
        if (y === 5) { const q = (T % 1.6) / 1.6; x.strokeStyle = `rgba(255,176,92,${1 - q})`; x.lineWidth = 2; x.beginPath(); x.arc(P[0], P[1], r + q * 26, 0, Math.PI * 2); x.stroke(); }
        x.fillStyle = `rgba(233,236,232,${1 - y * 0.035})`; x.beginPath(); x.arc(P[0] + trem, P[1], r, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#FF4F80"; x.beginPath(); x.arc(D[0], D[1], 8, 0, Math.PI * 2); x.fill();
        x.font = '400 10px "Geist Mono", monospace'; x.fillStyle = "rgba(233,236,232,0.55)"; x.textAlign = "center";
        x.fillText("Patient", P[0], P[1] + 30); x.fillText("Me", D[0], D[1] + 22);
        fam.forEach((m) => { if (y >= m.at) x.fillText(m.n, m.p[0], m.p[1] + 18); });
        x.fillText(`${y * 2} visits`, (P[0] + D[0]) / 2, P[1] - 36);
      }
      const loopY = () => { drawY(); raf = requestAnimationFrame(loopY); };
      function set(y, fromUser) {
        y = Math.max(1, Math.min(10, y)); if (fromUser) { auto = false; clearInterval(timer); }
        if (y === cur) return; cur = y; shown = y;
        dots.forEach((d, i) => { d.classList.toggle("on", i < y); d.classList.toggle("cur", i === y - 1); });
        track.style.setProperty("--fill", ((y - 1) / 9 * 90 + 5) + "%");
        track.setAttribute("aria-valuenow", y); track.setAttribute("aria-valuetext", "Year " + y);
        const msg = `Year ${y}. ${notes[y - 1]}`;
        if (text.textContent !== msg) { text.textContent = msg; text.classList.remove("swap"); void text.offsetWidth; text.classList.add("swap"); }
        if (reduce) drawY();
      }
      set(1);
      const yAt = (cx) => { const r = track.getBoundingClientRect(); return Math.round(((cx - r.left) / r.width) * 10 + 0.5); };
      let down = false;
      track.addEventListener("pointerdown", (e) => { down = true; track.setPointerCapture(e.pointerId); set(yAt(e.clientX), true); });
      track.addEventListener("pointermove", (e) => { if (down || e.pointerType === "mouse") set(yAt(e.clientX), true); });
      track.addEventListener("pointerup", () => { down = false; });
      track.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (d) { e.preventDefault(); set(cur + d, true); } else if (e.key === "Home") set(1, true); else if (e.key === "End") set(10, true);
      });
      new IntersectionObserver((es) => {
        clearInterval(timer); cancelAnimationFrame(raf); raf = 0;
        if (es[0].isIntersecting) { if (!reduce) raf = requestAnimationFrame(loopY); else drawY(); if (auto) timer = setInterval(() => set(cur >= 10 ? 1 : cur + 1), 3200); }
      }, { threshold: 0.4 }).observe($("#beatYrs"));
    }
  })();

  /* ---------- Pages: one section at a time, chosen from the top bar ---------- */
  const pageEls = [...document.querySelectorAll("[data-page]")];
  const pageIds = [...new Set(pageEls.map((el) => el.dataset.page))];
  const links = [...document.querySelectorAll(".nav__links li:not(.nav__extra) a, .tabbar a")];
  const thumb = $("#segThumb");
  const label = { home: "Home", why: "Why neurology", work: "Research areas", papers: "Papers", abstracts: "Abstracts and peer review", offduty: "Off duty", contact: "Contact" };
  // a quiet "next" link closes every page, so the story still reads in order
  pageIds.forEach((id, i) => {
    const nx = pageIds[i + 1]; if (!nx || id === "home") return;
    const last = pageEls.filter((el) => el.dataset.page === id).pop();
    const a = document.createElement("a"); a.className = "next-page"; a.href = "#" + nx;
    a.innerHTML = `<span>Next</span><b>${label[nx]}</b>`;
    const w = document.createElement("div"); w.className = "wrap next-page__wrap"; w.append(a);
    const foot = last.querySelector(".foot"); foot ? last.insertBefore(w, foot) : last.append(w);
  });
  const tabbar = $(".tabbar"), tabThumb = tabbar && tabbar.querySelector(".tabbar__thumb");
  function moveTab(instant) {
    if (!tabbar || !tabbar.offsetWidth) return;
    const a = tabbar.querySelector('a[aria-current="page"]');
    if (!a) { tabThumb.style.opacity = 0; return; }
    if (instant) tabThumb.style.transition = "none";
    tabThumb.style.opacity = 1;
    tabThumb.style.width = a.offsetWidth + "px";
    tabThumb.style.transform = `translateX(${a.offsetLeft}px)`;
    if (instant) { void tabThumb.offsetWidth; tabThumb.style.transition = ""; }
    if (tabbar.scrollWidth > tabbar.clientWidth) tabbar.scrollTo({ left: a.offsetLeft - (tabbar.clientWidth - a.offsetWidth) / 2, behavior: instant || reduce ? "auto" : "smooth" });
  }
  addEventListener("resize", () => moveTab(true));
  function moveThumb(instant) {
    moveTab(instant);
    if (!thumb) return;
    const a = links.find((l) => l.getAttribute("aria-current") === "page");
    if (!a || !a.offsetWidth) { thumb.style.opacity = 0; return; }
    if (instant) thumb.style.transition = "none";
    thumb.style.opacity = 1;
    thumb.style.width = a.offsetWidth + "px";
    thumb.style.transform = `translateX(${a.offsetLeft}px)`;
    if (instant) { void thumb.offsetWidth; thumb.style.transition = ""; }
  }
  function pageOf(hash) {
    const id = decodeURIComponent((hash || "").replace(/^#/, ""));
    if (!id || id === "home" || id === "top") return { page: "home" };
    if (id.startsWith("paper-")) return { page: window.__page && window.__page !== "home" ? window.__page : "papers", paper: id.slice(6) };
    if (pageIds.includes(id)) return { page: id };
    const el = document.getElementById(id), host = el && el.closest("[data-page]");
    return host ? { page: host.dataset.page, target: el } : null;
  }
  let first = true;
  function route() {
    const r = pageOf(location.hash); if (!r) return;
    const changed = r.page !== window.__page;
    if (changed) {
      window.__page = r.page;
      pageEls.forEach((el) => {
        const on = el.dataset.page === r.page; el.hidden = !on;
        el.classList.remove("page-in");
        if (on && !first && !reduce) { void el.offsetWidth; el.classList.add("page-in"); }
      });
      links.forEach((a) => (a.getAttribute("href") === "#" + r.page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
      document.body.dataset.view = r.page;
      moveThumb(first);
      if (!r.target) window.scrollTo({ top: 0, behavior: "instant" });
      dispatchEvent(new Event("scroll")); // scroll-driven pieces (manga, collage) settle on the new page
    }
    if (r.target) requestAnimationFrame(() => r.target.scrollIntoView({ behavior: reduce || changed ? "auto" : "smooth" }));
    if (r.paper) show(r.paper); else if (sheet.classList.contains("open")) hideSheet();
    first = false;
  }
  window.addEventListener("popstate", route);
  window.addEventListener("hashchange", route);
  route();
  addEventListener("resize", () => moveThumb(true));
  document.fonts && document.fonts.ready.then(() => moveThumb(true));

  const menuBtn = $("#menuBtn"), navLinks = $("#navLinks");
  menuBtn.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") !== "true";
    menuBtn.setAttribute("aria-expanded", open); navLinks.classList.toggle("open", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
  });
  navLinks.addEventListener("click", (e) => { if (e.target.closest("a") && menuBtn.getAttribute("aria-expanded") === "true") menuBtn.click(); });

  // An EEG-like trace along the bottom of the nav that draws as you read
  const trace = $("#tracePath");
  const pts = []; let s2 = 3; const r2 = () => ((s2 = (s2 * 48271) % 2147483647) / 2147483647);
  for (let x = 0; x <= 1000; x += 4) {
    let y = 11 + (r2() - 0.5) * 2.2;
    if (r2() < 0.035) y = 1 + r2() * 4;          // spike
    pts.push([x, y]);
  }
  let ticking = false;
  function drawTrace() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const k = max > 0 ? scrollY / max : 0, n = Math.max(1, Math.round(k * (pts.length - 1)));
    let d = "M0 11"; for (let i = 0; i <= n; i++) d += ` L${pts[i][0]} ${pts[i][1].toFixed(1)}`;
    trace.setAttribute("d", d);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(drawTrace); } }, { passive: true });
  drawTrace();

  window.mountObjects && window.mountObjects(document);

  /* ---------- Liquid cursor ---------- */
  if (fine && !reduce) {
    const blob = $("#blob");
    let x = innerWidth / 2, y = innerHeight / 2, bx = x, by = y, vx = 0, vy = 0;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    document.addEventListener("pointerover", (e) => blob.classList.toggle("big", !!e.target.closest("a, button, .m-node")));
    (function loop() {
      // spring toward the pointer, then stretch along the direction of travel
      const ax = (x - bx) * 0.18, ay = (y - by) * 0.18;
      vx = (vx + ax) * 0.62; vy = (vy + ay) * 0.62;
      bx += vx; by += vy;
      const sp = Math.min(Math.hypot(vx, vy) / 30, 0.6), ang = Math.atan2(vy, vx);
      blob.style.transform = `translate(${bx}px, ${by}px) rotate(${ang}rad) scale(${1 + sp}, ${1 - sp * 0.5})`;
      requestAnimationFrame(loop);
    })();
  }
})();
