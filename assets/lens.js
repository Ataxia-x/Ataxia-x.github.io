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
    "train": [304 / 228, "A train blurring past a station at night"]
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
  const SFX = { desk: [["パシャ", 2, 0, -8], ["カシャ", 63, 47, 6], ["ドン", 6, 125, -6]], phone: [["パシャ", 4, 0, -8], ["カシャ", 4, 152, 6]] };

  // one speed-line burst, reused by every impact frame
  let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let wedges = "";
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2 + rnd() * 0.05, w = 0.012 + rnd() * 0.02, r0 = 30 + rnd() * 14;
    const p = (ang, r) => `${(50 + Math.cos(ang) * r).toFixed(2)},${(50 + Math.sin(ang) * r).toFixed(2)}`;
    wedges += `<polygon points="${p(a - w, 80)} ${p(a, r0)} ${p(a + w, 80)}"/>`;
  }
  const burst = `<svg class="cp__burst" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${wedges}</svg>`;

  let mode = "";
  function build() {
    const phone = host.clientWidth < 760, m = phone ? "phone" : "desk";
    if (m === mode) return; mode = m;
    const L = phone ? PHONE : DESK;
    let H = 0;
    const figs = L.map(([n, x, y, w, r, z, hit]) => {
      const [ar, alt] = A[n]; H = Math.max(H, y + w / ar + 2);
      return `<figure class="cp${hit ? " cp--impact" : ""}" style="--x:${x};--y:${y};--w:${w};--r:${r}deg;--z:${z}">
        ${hit ? burst : ""}<img src="assets/photos/${n}.jpg" alt="${alt}" width="${Math.round(ar * 1000)}" height="1000" loading="lazy" decoding="async">
      </figure>`;
    }).join("");
    const fx = SFX[m].map(([t, x, y, r]) => `<span class="cp__sfx" aria-hidden="true" style="--x:${x};--y:${y};--r:${r}deg">${t}</span>`).join("");
    host.innerHTML = `<div class="lens__board" style="--h:${H.toFixed(1)}">${figs}${fx}</div>`;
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
