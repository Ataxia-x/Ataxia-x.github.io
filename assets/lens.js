/* Photography: a scattered manga page. Every photo is shown whole, at its own shape, in an ink
   frame. Where a source shot carried a sticker, another photo sits over that corner instead of
   cropping. Key shots land with an impact frame (speed-line burst + flash), once. */
(function () {
  const host = document.getElementById("lensCols");
  if (!host) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // name, width/height, alt
  const A = {
    "neon": [612 / 540, "Neon hotel signs over a crowded street at night"],
    "wires-cloud": [612 / 540, "Power lines against a towering blue cloud"],
    "sky": [304 / 269, "Wisps of cloud over a row of tower blocks"],
    "bokeh": [281 / 285, "Traffic lights blurred into streaks"],
    "red-tree": [304 / 268, "A tree in red bloom against the sky"],
    "purple-clouds": [304 / 268, "Purple storm clouds over the city"],
    "reflection": [612 / 800, "Bare branches reflected in a puddle"],
    "india-gate": [612 / 485, "India Gate lit at night, with light trails"],
    "tall-trees": [304 / 223, "Looking up through tall trees in mist"],
    "temple": [304 / 239, "A temple spire lit at night"],
    "light-trails": [304 / 268, "Green light trails on a night road"],
    "storm-city": [304 / 269, "City lights under a storm, seen from a hill"],
    "stall": [612 / 490, "A lit roadside stall at night"],
    "alley": [612 / 540, "A narrow alley under one street lamp"],
    "wires-vines": [572 / 376, "Vines strung along power lines"],
    "blue-hour-street": [612 / 540, "A street at blue hour, lamps coming on"],
    "pine-sunset": [612 / 475, "Pink clouds over a pine ridge"],
    "train": [304 / 228, "A train blurring past a station at night"],
    "stage-desk": [576 / 644, "A mixing desk in the dark before a lit stage"],
    "birds-wires": [304 / 268, "A flock of birds over power lines"],
    "ripples": [304 / 269, "Ripples over a sandy shore"]
  };
  // [name, x, y, width, tilt, layer, impact]  (units: % of board width)
  const DESK = [
    ["neon", 2, 4, 38, -1.2, 2, 1], ["wires-cloud", 43, 1, 30, 0.8, 1], ["sky", 70, 10, 27, 1.6, 1], ["bokeh", 86, 2, 12, -4, 4],
    ["red-tree", 43, 29, 22, -1.5, 3], ["purple-clouds", 67, 36, 30, 1, 2], ["reflection", 4, 40, 27, 1.4, 3],
    ["india-gate", 33, 50, 40, -0.6, 4, 1], ["tall-trees", 74, 62, 24, 2, 2], ["temple", 68, 73, 13, -3, 5],
    ["light-trails", 30, 81, 22, 1.2, 3], ["storm-city", 2, 77, 27, -1.5, 2], ["stall", 54, 84, 26, -0.8, 3],
    ["alley", 4, 102, 30, 1, 2], ["wires-vines", 36, 106, 30, -1, 3], ["blue-hour-street", 68, 103, 30, 1.4, 2],
    ["pine-sunset", 20, 126, 40, -0.6, 4, 1], ["train", 62, 132, 26, 1.6, 3]
  ];
  const PHONE = [
    ["neon", 2, 2, 62, -1.2, 2, 1], ["sky", 58, 22, 40, 1.6, 1], ["bokeh", 80, 14, 18, -4, 4], ["wires-cloud", 3, 58, 54, 0.8, 2],
    ["red-tree", 58, 64, 40, -1.5, 3], ["reflection", 2, 106, 46, 1.4, 3], ["purple-clouds", 50, 104, 48, 1, 2],
    ["india-gate", 30, 150, 66, -0.6, 4, 1], ["storm-city", 2, 210, 50, -1.5, 2], ["tall-trees", 54, 208, 44, 2, 2],
    ["temple", 46, 232, 22, -3, 5], ["stall", 2, 260, 52, -0.8, 3], ["light-trails", 56, 256, 42, 1.2, 3],
    ["alley", 4, 306, 50, 1, 2], ["blue-hour-street", 50, 300, 48, 1.4, 3], ["pine-sunset", 4, 352, 70, -0.6, 4, 1]
  ];
  
  /* ---------- Hand-drawn ink panels between the photos ----------
     Original illustrations in a seinen manner: solid blacks, ruled hatching, white line cut into black.
     Lines carry a little seeded wobble (no SVG filters, so scrolling stays cheap) and ink themselves in once. */
  const INK = "#0E0E0E", PAPER = "#F4F5F1";
  let hs = 7; const hr = () => ((hs = (hs * 16807) % 2147483647) / 2147483647) - 0.5;
  const n1 = (v) => v.toFixed(1);
  let lnI = 0;
  const dl = () => `style="--d:${(0.05 * (lnI++ % 18)).toFixed(2)}s"`;
  const ln = (pts, w = 3, col = INK, wob = 1.2) => {
    let d = ""; pts.forEach(([x, y], i) => {
      if (!i) { d = `M${n1(x + hr() * wob)} ${n1(y + hr() * wob)}`; return; }
      const [px, py] = pts[i - 1];
      for (let k = 1; k <= 3; k++) { const t = k / 3; d += `L${n1(px + (x - px) * t + hr() * wob)} ${n1(py + (y - py) * t + hr() * wob)}`; }
    });
    return `<path class="ln" pathLength="1" ${dl()} d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>`;
  };
  const ring = (cx, cy, r, w = 3, col = INK, from = 0, to = Math.PI * 2, n = 30) => ln(Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * (i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), w, col, r * 0.02);
  const blk = (d, col = INK) => `<path class="wash" d="${d}" fill="${col}"/>`;
  // ruled hatching inside a box at an angle: one path, so it inks in a single sweep
  const hatch = (x0, y0, x1, y1, deg, gap, col = INK, w = 1.1) => { const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + gap; let d = "";
    for (let o = -R; o <= R; o += gap) { const oo = o + hr() * gap * 0.35, px = cx - sn * oo, py = cy + c * oo; let t0 = -1e5, t1 = 1e5;
      [[px, c, x0, x1], [py, sn, y0, y1]].forEach(([p, dd, lo, hi]) => { if (Math.abs(dd) < 1e-9) { if (p < lo || p > hi) t1 = -1e6; return; } let u = (lo - p) / dd, z = (hi - p) / dd; if (u > z) [u, z] = [z, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, z); });
      const ta = t0 + Math.abs(hr()) * gap * 1.6, tb = t1 - Math.abs(hr()) * gap * 1.6; if (tb - ta < 4) continue;
      d += `M${n1(px + c * ta)} ${n1(py + sn * ta)}L${n1(px + c * tb)} ${n1(py + sn * tb)}`; }
    return d ? `<path class="ln" pathLength="1" ${dl()} d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>` : ""; };
  // radiating focus lines as filled black blades
  const blades = (cx, cy, n, r1, r2, x0, y0, x1, y1) => { let d = ""; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + hr() * 0.04, w = 0.008 + Math.abs(hr()) * 0.03, ri = r1 * (0.85 + Math.abs(hr()) * 0.5); d += `M${n1(cx + Math.cos(a) * ri)} ${n1(cy + Math.sin(a) * ri)}L${n1(cx + Math.cos(a - w) * r2)} ${n1(cy + Math.sin(a - w) * r2)}L${n1(cx + Math.cos(a + w) * r2)} ${n1(cy + Math.sin(a + w) * r2)}Z`; } return blk(d); };

  const ART = {
    // an old rangefinder, close up, with focus lines driving in
    camera: { vb: [340, 220], draw: () => `
      ${blades(170, 126, 90, 120, 260)}
      <rect class="wash" x="50" y="62" width="240" height="132" fill="${PAPER}"/>
      ${ln([[74, 72], [266, 72], [280, 86], [280, 170], [266, 182], [76, 182], [62, 168], [62, 86], [74, 72]], 4)}
      ${blk("M74 72 L266 72 L280 86 L280 112 L62 112 L62 86 Z")}${blk("M120 72 L132 50 L206 50 L218 72 Z")}
      ${ln([[236, 72], [236, 58], [258, 58], [258, 72]], 3.5)}
      ${ln([[82, 84], [120, 84], [120, 102], [82, 102], [82, 84]], 1.6, PAPER)}${ln([[130, 60], [208, 60]], 1.2, PAPER)}
      ${hatch(64, 114, 278, 180, 58, 4.5)}${hatch(64, 150, 278, 180, -30, 5)}
      ${blk("M170 72 m-56 56 a56 56 0 1 0 112 0 a56 56 0 1 0 -112 0")}
      ${ring(170, 128, 46, 1.4, PAPER)}${ring(170, 128, 34, 2.2, PAPER)}${ring(170, 128, 20, 1.2, PAPER)}
      ${blk("M146 112 Q156 96 176 92 Q160 104 154 120 Z", PAPER)}<circle class="wash" cx="190" cy="142" r="3" fill="${PAPER}"/>` },
    // a rainy street at night: black blocks, lit windows, one figure under an umbrella
    rain: { vb: [840, 300], draw: () => { let w = "", r = "";
      const tops = [[0, 150], [70, 150], [70, 92], [150, 92], [150, 120], [214, 120], [214, 60], [280, 60], [280, 130], [360, 130], [360, 84], [450, 84], [450, 140], [520, 140], [520, 70], [600, 70], [600, 112], [690, 112], [690, 96], [770, 96], [770, 150], [840, 150]];
      [[86, 104], [114, 104], [86, 130], [228, 78], [254, 78], [228, 104], [254, 130], [374, 100], [404, 100], [430, 124], [536, 88], [566, 88], [536, 116], [616, 128], [706, 112], [740, 128]].forEach(([x, y]) => { w += `<rect class="wash" x="${x}" y="${y}" width="9" height="13" fill="${PAPER}"/>`; });
      for (let i = 0; i < 90; i++) { const x = 10 + ((i * 97) % 820), y = 6 + ((i * 53) % 250); r += `M${x} ${y}L${x - 9} ${y + 30}`; }
      return `${hatch(0, 0, 840, 150, -14, 6)}${hatch(0, 0, 840, 70, 62, 7)}
        ${blk("M" + tops.map((p) => p.join(" ")).join("L") + "L840 300 L0 300 Z")}${w}
        ${hatch(0, 200, 840, 300, 0, 9, PAPER, 1)}
        ${blk("M540 186 Q566 154 604 152 Q626 156 636 186 Z", PAPER)}${ln([[540, 186], [566, 156], [604, 152], [636, 186]], 2)}
        ${ln([[588, 156], [588, 196]], 2, PAPER)}${blk("M578 196 L598 196 L604 252 L590 252 L588 226 L586 252 L572 252 Z", INK)}
        ${ln([[560, 262], [620, 262]], 1.6, PAPER)}${ln([[566, 274], [610, 274]], 1.2, PAPER)}
        <path class="ln" pathLength="1" ${dl()} d="${r}" fill="none" stroke="${PAPER}" stroke-width="1"/>` } },
    // a monsoon cloud over the wires: hatched mass, a white bolt, birds holding on
    storm: { vb: [840, 300], draw: () => { let edge = "", birds = "";
      const puffs = [[90, 112, 70], [180, 76, 84], [292, 68, 90], [400, 84, 78], [484, 116, 60]];
      puffs.forEach(([x, y, r]) => { edge += ring(x, y, r, 3.5, INK, Math.PI * 1.04, Math.PI * 1.96, 22); });
      [[520, 196], [556, 199], [596, 201], [640, 200], [676, 197]].forEach(([x, y]) => { birds += blk(`M${x - 10} ${y - 4} Q${x - 6} ${y - 18} ${x + 6} ${y - 16} Q${x + 12} ${y - 24} ${x + 14} ${y - 14} Q${x + 10} ${y - 4} ${x} ${y} Z M${x - 8} ${y - 6} L${x - 22} ${y}L${x - 8} ${y - 1}Z`); });
      return `${hatch(20, 60, 560, 160, -12, 5)}${hatch(20, 100, 560, 160, 60, 5)}${hatch(20, 130, 560, 160, -12, 3)}
        ${edge}${ln([[24, 152], [548, 152]], 3)}
        ${blk("M318 152 L288 222 L322 220 L296 292 L364 196 L330 198 L352 152 Z", INK)}${blk("M322 160 L298 216 L330 214 L306 276 L350 204 L322 206 L342 160 Z", PAPER)}
        ${ln([[470, 300], [470, 140]], 6)}${ln([[446, 156], [494, 156]], 5)}${ln([[760, 300], [760, 128]], 6)}${ln([[736, 146], [784, 146]], 5)}
        ${ln([[470, 156], [560, 196], [660, 200], [760, 146]], 2)}${ln([[494, 156], [600, 214], [700, 212], [784, 146]], 1.6)}${ln([[0, 186], [120, 210], [300, 196], [446, 156]], 1.6)}
        ${birds}${hatch(580, 40, 840, 120, -70, 9)}` } },
    // walking home: a full moon in a black sky, the pole, a kite caught on the wire
    moon: { vb: [840, 260], draw: () => { let st = "", trees = "";
      [[90, 40], [180, 86], [260, 30], [520, 60], [700, 90], [780, 46], [420, 24], [470, 110], [140, 120]].forEach(([x, y], i) => { st += `<circle class="wash" cx="${x}" cy="${y}" r="${i % 3 ? 1.4 : 2.4}" fill="${PAPER}"/>`; });
      for (let x = -10; x < 840; x += 34) { const h = 40 + ((x * 7 + 70) % 40); trees += `M${x} 260 L${x + 17} ${260 - h * 1.8} L${x + 36} 260 Z`; }
      return `${blk("M0 0 H840 V260 H0 Z")}${st}
        <circle class="wash" cx="330" cy="96" r="58" fill="${PAPER}"/>${ring(330, 96, 58, 1.6)}
        ${hatch(348, 40, 390, 156, -32, 4)}${ring(312, 80, 10, 1)}${ring(338, 118, 7, 1)}
        ${ln([[600, 260], [600, 70]], 6, PAPER)}${ln([[574, 92], [626, 92]], 5, PAPER)}${ln([[0, 140], [200, 170], [420, 150], [574, 92]], 1.6, PAPER)}${ln([[626, 92], [740, 128], [840, 118]], 1.6, PAPER)}
        ${ln([[600, 70], [590, 52], [604, 44], [622, 40], [626, 54], [640, 48], [630, 62], [620, 72], [600, 70]], 1.6, PAPER)}${ln([[598, 56], [584, 64], [570, 60]], 1.2, PAPER)}
        ${blk(trees)}${ln(trees ? [[0, 259], [840, 259]] : [], 1, PAPER)}` } }
  };
  // fills carry their strength as fill-opacity, so CSS can fade them in with plain opacity
  const ink = (key) => { const a = ART[key]; return `<svg class="cp__ink" viewBox="0 0 ${a.vb[0]} ${a.vb[1]}" aria-hidden="true">${a.draw().replace(/ opacity="/g, ' fill-opacity="')}</svg>`; };
  // move a run of photos down to make room for an ink panel
  const shift = (L, rules) => L.map((e) => { const dy = rules.reduce((s, [y0, d]) => (e[2] >= y0 ? s + d : s), 0); return dy ? [e[0], e[1], e[2] + dy, ...e.slice(3)] : e; });

  // one speed-line burst, reused by every impact frame
  let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let wedges = "";
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2 + rnd() * 0.05, w = 0.012 + rnd() * 0.02, r0 = 30 + rnd() * 14;
    const p = (ang, r) => `${(50 + Math.cos(ang) * r).toFixed(2)},${(50 + Math.sin(ang) * r).toFixed(2)}`;
    wedges += `<polygon points="${p(a - w, 80)} ${p(a, r0)} ${p(a + w, 80)}"/>`;
  }
  const burst = `<svg class="cp__burst" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${wedges}</svg>`;

  // the photo runs, pushed apart, with ink panels ("@name") in the gaps: [name, x, y, width, tilt, layer]
  const DESK_L = shift(DESK, [[40, 62], [102, 42]]).concat([
    ["@camera", 4, 42, 34, -1.6, 3], ["@rain", 6, 68, 88, 0.6, 2], ["@storm", 4, 171, 88, -0.7, 2], ["@moon", 8, 266, 84, 0.8, 2],
    ["stage-desk", 4, 298, 30, 1.2, 3, 1], ["birds-wires", 38, 302, 32, -1, 2], ["ripples", 72, 300, 26, 1.6, 3]
  ]);
  const PHONE_L = shift(PHONE, [[104, 42], [208, 36], [300, 52]]).concat([
    ["@rain", 3, 108, 94, 0.6, 2], ["@storm", 3, 248, 94, -0.7, 2], ["@camera", 18, 384, 64, -1.6, 3], ["@moon", 3, 540, 94, 0.8, 2],
    ["stage-desk", 3, 574, 52, 1.2, 3, 1], ["birds-wires", 52, 578, 46, -1, 2], ["ripples", 50, 622, 46, 1.6, 3]
  ]);

  let mode = "";
  function build() {
    const phone = host.clientWidth < 760, m = phone ? "phone" : "desk";
    if (m === mode) return; mode = m;
    const L = phone ? PHONE_L : DESK_L;
    let H = 0;
    const figs = L.map(([n, x, y, w, r, z, hit]) => {
      if (n[0] === "@") { const k = n.slice(1), vb = ART[k].vb; H = Math.max(H, y + w * vb[1] / vb[0] + 2);
        return `<figure class="cp cp--ink" style="--x:${x};--y:${y};--w:${w};--r:${r}deg;--z:${z}">${ink(k)}</figure>`; }
      const [ar, alt] = A[n]; H = Math.max(H, y + w / ar + 2);
      return `<figure class="cp${hit ? " cp--impact" : ""}" style="--x:${x};--y:${y};--w:${w};--r:${r}deg;--z:${z}">
        ${hit ? burst : ""}<img src="assets/photos/${n}.jpg" alt="${alt}" width="${Math.round(ar * 1000)}" height="1000" loading="lazy" decoding="async">
      </figure>`;
    }).join("");
    host.innerHTML = `<div class="lens__board" style="--h:${H.toFixed(1)}">${figs}</div>`;
    if (reduce) { host.querySelectorAll(".cp").forEach((f) => f.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.35 });
    host.querySelectorAll(".cp").forEach((f) => io.observe(f));
  }
  build();
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  // the running list beside the book follows the page being read
  const list = [...document.querySelectorAll("[data-hobby]")];
  const pages = [document.getElementById("lens"), document.getElementById("birds")];
  new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) list.forEach((li, i) => li.classList.toggle("on", i === pages.indexOf(e.target))); }),
    { rootMargin: "-45% 0px -45% 0px" }).observe(pages[0]);
  const io2 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) list.forEach((li, i) => li.classList.toggle("on", i === 1)); }), { rootMargin: "-45% 0px -45% 0px" });
  pages[1] && io2.observe(pages[1]);
})();
