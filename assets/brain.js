/* Prologue: a glass brain.
   A translucent cortex of points; inside it the deep grey nuclei and ventricles; underneath, the
   circle of Willis and its arteries with blood pulsing outward. Structures are named one at a time;
   the pointer names whatever it is near; a click on an artery blocks it, its territory goes dark,
   and after a moment the vessel reopens. */
(function () {
  const canvas = document.getElementById("neural");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- geometry (x: left-right, y: up, z: front +) ----------
  function catmull(pts, per) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < per; k++) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }

  // Cortex (glass shell) with gyri and a midline fissure
  const cortex = [];
  const NC = innerWidth < 700 ? 2000 : 3300;
  for (let i = 0; i < NC; i++) {
    const v = 1 - (i / (NC - 1)) * 2, rad = Math.sqrt(1 - v * v), th = i * 2.399963;
    const dx = Math.cos(th) * rad, dy = v, dz = Math.sin(th) * rad;
    const side = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) < 0.06) continue;
    const phi = Math.atan2(dz, dy), lam = Math.atan2(dx, dz);
    const fold = 1 + 0.045 * Math.sin(11 * phi + 3 * lam) * Math.sin(7 * lam + 2 * phi) + 0.02 * Math.sin(23 * phi);
    let x = side * 0.05 + dx * 0.64 * fold, y = dy * 0.66 * fold, z = dz * 0.98 * fold;
    if (y < -0.3) y = -0.3 + (y + 0.3) * 0.45;
    if (z > 0.3 && y < -0.1) y += (z - 0.3) * 0.25;
    y += 0.12;
    // territory: PCA (back, and the underside of the temporal lobe), ACA (medial and top), MCA (the rest)
    const ter = z < -0.52 || (y < -0.06 && z < -0.12) ? "PCA" : Math.abs(x) < 0.3 && y > 0.12 ? "ACA" : "MCA";
    const nl = Math.hypot(dx / 0.64, dy / 0.66, dz / 0.98) || 1;
    cortex.push({ nx: dx / 0.64 / nl, ny: dy / 0.66 / nl, nz: dz / 0.98 / nl, x, y, z, side, ter, lit: 0, isch: 0, ph: R() * TAU, k: 0.5 + R() });
  }
  const cereb = [];
  for (let i = 0, n = NC * 0.2; i < n; i++) {
    const v = 1 - (i / n) * 2, rad = Math.sqrt(1 - v * v), th = i * 2.399963, f = 1 + 0.06 * Math.sin(v * 26);
    { const a = Math.cos(th) * rad / 0.5, b = v / 0.24, c = Math.sin(th) * rad / 0.3, L = Math.hypot(a, b, c) || 1; cereb.push({ nx: a / L, ny: b / L, nz: c / L, x: Math.cos(th) * rad * 0.5 * f, y: -0.42 + v * 0.24 * f, z: -0.66 + Math.sin(th) * rad * 0.3 * f, ter: "PCA", lit: 0, isch: 0, post: true }); }
  }
  const stem = [];
  for (let i = 0; i < 150; i++) { const t = R(), a = R() * TAU; stem.push({ x: Math.cos(a) * 0.11, y: -0.3 - t * 0.7, z: -0.3 - t * 0.12 + Math.sin(a) * 0.11, ter: "PCA", lit: 0, isch: 0, post: true }); }

  // Deep structures as point clouds
  function blob(c, r, n) { const a = []; for (let i = 0; i < n; i++) { let x, y, z; do { x = R() * 2 - 1; y = R() * 2 - 1; z = R() * 2 - 1; } while (x * x + y * y + z * z > 1); a.push([c[0] + x * r[0], c[1] + y * r[1], c[2] + z * r[2]]); } return a; }
  function tube(path, r, per) { const a = []; catmull(path, per).forEach((p, i, arr) => { const k = 1 - 0.5 * (i / arr.length); for (let j = 0; j < 3; j++) a.push([p[0] + (R() - 0.5) * r * 2 * k, p[1] + (R() - 0.5) * r * 2 * k, p[2] + (R() - 0.5) * r * 2 * k]); }); return a; }
  const deep = [];
  const GOLD = [110, 224, 190], BLUE = [150, 190, 255];
  function addDeep(name, note, col, mk) { const pts = []; [1, -1].forEach((s) => mk(s).forEach((p) => pts.push(p))); deep.push({ name, note, col, pts, kind: "deep", lit: 0 }); }
  addDeep("Thalamus", "Relay hub for sensation, movement and arousal", GOLD, (s) => blob([0.1 * s, 0.04, -0.1], [0.065, 0.07, 0.13], 90));
  addDeep("Putamen", "Shapes movement", GOLD, (s) => blob([0.26 * s, 0.04, 0.1], [0.045, 0.1, 0.15], 80));
  addDeep("Caudate nucleus", "Movement and learning", GOLD, (s) => tube([[0.13 * s, 0.14, 0.36], [0.15 * s, 0.22, 0.08], [0.17 * s, 0.17, -0.22], [0.24 * s, 0.05, -0.34]], 0.04, 10));
  addDeep("Hippocampus", "Where memories are made", GOLD, (s) => tube([[0.3 * s, -0.17, 0.02], [0.29 * s, -0.14, -0.26], [0.2 * s, -0.04, -0.42]], 0.035, 12));
  addDeep("Lateral ventricles", "Filled with cerebrospinal fluid", BLUE, (s) => tube([[0.1 * s, 0.16, 0.42], [0.11 * s, 0.25, 0.05], [0.14 * s, 0.17, -0.38], [0.3 * s, -0.08, -0.36], [0.34 * s, -0.18, -0.02]], 0.04, 12));

  // Arteries: each with a side, a territory and an optional parent
  const vessels = [];
  function V(feat, side, ter, pts, parent, w) { const v = { feat, side, ter, s: catmull(pts, 9), parent, w: w || 1 }; vessels.push(v); return v; }
  const F = {
    ICA: { name: "Internal carotid artery", note: "Feeds the front of the circle of Willis" },
    MCA: { name: "Middle cerebral artery", note: "Supplies the side of each hemisphere" },
    ACA: { name: "Anterior cerebral artery", note: "Supplies the medial frontal and parietal lobes" },
    PCA: { name: "Posterior cerebral artery", note: "Occipital lobe, inferomedial temporal lobe, thalamus" },
    BA: { name: "Basilar artery", note: "Brainstem and cerebellum" }
  };
  Object.values(F).forEach((f) => (f.kind = "artery"));
  V(F.BA, 1, "POST", [[0.1, -1.0, -0.36], [0.07, -0.8, -0.3], [0, -0.7, -0.24]], null, 0.8);
  V(F.BA, -1, "POST", [[-0.1, -1.0, -0.36], [-0.07, -0.8, -0.3], [0, -0.7, -0.24]], null, 0.8);
  const basilar = V(F.BA, 0, "POST", [[0, -0.7, -0.24], [0, -0.5, -0.19], [0, -0.28, -0.1]], null, 1.1);
  [1, -1].forEach((s) => {
    const ica = V(F.ICA, s, "ANT", [[0.16 * s, -0.95, 0.04], [0.17 * s, -0.6, 0.1], [0.14 * s, -0.4, 0.02], [0.16 * s, -0.25, 0.08]], null, 1.1);
    const mca = V(F.MCA, s, "MCA", [[0.16 * s, -0.25, 0.08], [0.3 * s, -0.24, 0.12], [0.45 * s, -0.16, 0.08], [0.56 * s, -0.06, 0.02]], ica, 1);
    const m = [0.56 * s, -0.06, 0.02];
    V(F.MCA, s, "MCA", [m, [0.61 * s, 0.12, 0.2], [0.62 * s, 0.32, 0.3], [0.52 * s, 0.5, 0.38]], mca, 0.7);
    V(F.MCA, s, "MCA", [m, [0.64 * s, 0.2, -0.05], [0.63 * s, 0.42, -0.15], [0.5 * s, 0.6, -0.2]], mca, 0.7);
    V(F.MCA, s, "MCA", [m, [0.63 * s, 0.02, -0.25], [0.61 * s, 0.08, -0.48], [0.52 * s, 0.18, -0.62]], mca, 0.7);
    V(F.MCA, s, "MCA", [m, [0.61 * s, -0.12, 0.22], [0.56 * s, -0.18, 0.42]], mca, 0.6);
    V(F.ACA, s, "ACA", [[0.16 * s, -0.25, 0.08], [0.06 * s, -0.2, 0.3], [0.04 * s, -0.02, 0.58], [0.04 * s, 0.3, 0.66], [0.04 * s, 0.58, 0.42], [0.04 * s, 0.72, 0.05], [0.04 * s, 0.62, -0.4]], ica, 0.85);
    V(F.PCA, s, "PCA", [[0, -0.28, -0.1], [0.14 * s, -0.26, -0.14], [0.28 * s, -0.22, -0.38], [0.3 * s, -0.12, -0.66], [0.22 * s, 0.02, -0.86]], basilar, 0.85);
    V(F.ICA, s, "NONE", [[0.16 * s, -0.25, 0.08], [0.15 * s, -0.26, -0.03], [0.14 * s, -0.26, -0.14]], ica, 0.5);
  });
  vessels.forEach((v) => { v.phase = R(); let d = 0, a = v.parent; while (a) { d++; a = a.parent; } v.depth = d; });

  const features = [F.MCA, deep[0], F.PCA, deep[3], F.ACA, deep[4], F.BA, deep[2], F.ICA, deep[1]];

  // ---------- scan views: the same brain as anatomy, MRI, DTI and DSA ----------
  const MODES = [
    { id: "anat", name: "Anatomy", note: "Arteries, deep nuclei and territories. Click an artery to block it." },
    { id: "mri", name: "MRI", note: "T2-weighted MRI: an axial slice moves through the brain." },
    { id: "dti", name: "DTI", note: "Diffusion tractography: white-matter tracts, coloured by direction." },
    { id: "dsa", name: "DSA", note: "Angiography: contrast fills the arteries from the carotids outward." }
  ];
  const wM = [1, 0, 0, 0];
  let mode = 0, modeT = 9, modeAge = 0, holdUntil = 0;
  let t2c = null; const t2img = new Image();
  t2img.onload = () => { // brightness becomes opacity, so the slice glows over the page instead of covering it
    const c = document.createElement("canvas"); c.width = t2img.naturalWidth; c.height = t2img.naturalHeight;
    const x = c.getContext("2d"); x.drawImage(t2img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const L = a[i]; a[i] = 225; a[i + 1] = 232; a[i + 2] = 228; a[i + 3] = L; }
    x.putImageData(d, 0, 0); t2c = c;
  };
  t2img.src = "assets/scan/t2.jpg";
  // DTI streamlines (x: left-right, y: up, z: front)
  // Tract courses follow the Stanford Fiber Tractography Lab atlas of major white-matter tracts and Radiopaedia;
  // arterial segments (M1-M4, lenticulostriates, A1/A2, P1/P2) follow Radiopaedia and StatPearls.
  const tracts = [];
  const TB = {
    cc: { name: "Corpus callosum", note: "The bridge between the two hemispheres", kind: "tract" },
    cst: { name: "Corticospinal tract", note: "Carries movement commands to the spinal cord", kind: "tract" },
    af: { name: "Arcuate fasciculus", note: "Links the brain's language areas", kind: "tract" },
    ifof: { name: "Inferior fronto-occipital fasciculus", note: "Joins the frontal and occipital lobes", kind: "tract" },
    unc: { name: "Uncinate fasciculus", note: "Temporal pole to frontal lobe: memory and emotion", kind: "tract" },
    ilf: { name: "Inferior longitudinal fasciculus", note: "Carries what we see toward recognition", kind: "tract" },
    cing: { name: "Cingulum", note: "A memory and emotion circuit above the callosum", kind: "tract" },
    mcp: { name: "Middle cerebellar peduncle", note: "Bridges the pons and the cerebellum", kind: "tract" },
    fx: { name: "Fornix", note: "The hippocampus's main output", kind: "tract" }
  };
  const J = (a, j) => a.map((p) => [p[0] + (R() - 0.5) * j, p[1] + (R() - 0.5) * j, p[2] + (R() - 0.5) * j]);
  const addTract = (b, pts, j) => tracts.push({ b, s: catmull(J(pts, (j || 0.05) * 0.5), 6), ph: R() });
  for (let i = 0; i < 22; i++) { const z0 = -0.46 + (i / 21) * 0.98, bend = Math.abs(z0) > 0.3 ? Math.sign(z0) * 0.2 : 0, h = 0.4 + R() * 0.12;
    addTract(TB.cc, [[-0.52, h, z0 + bend], [-0.27, 0.33, z0], [0, 0.27, z0], [0.27, 0.33, z0], [0.52, h, z0 + bend]], 0.04); }
  [1, -1].forEach((s) => {
    for (let i = 0; i < 12; i++) { const u = i / 11; addTract(TB.cst, [[s * 0.05, -0.85, -0.34], [s * 0.1, -0.35, -0.14], [s * 0.2, 0.05, -0.08], [s * (0.14 + 0.32 * u), 0.42, -0.14 + u * 0.06], [s * (0.08 + 0.46 * u), 0.68 - u * 0.3, -0.12 + u * 0.08]]); }
    for (let i = 0; i < 8; i++) { const o = (i / 7 - 0.5) * 0.1; addTract(TB.af, [[s * 0.47, 0.08 + o, 0.42], [s * 0.49, 0.3 + o, 0.08], [s * 0.48, 0.28 + o, -0.3], [s * 0.54, 0.04 + o, -0.34], [s * 0.57, -0.13 + o, -0.06]]); }
    for (let i = 0; i < 6; i++) { const o = (i / 5 - 0.5) * 0.08; addTract(TB.ifof, [[s * 0.28, 0.02 + o, 0.78], [s * 0.33, -0.04 + o, 0.2], [s * 0.32, 0.0 + o, -0.4], [s * 0.24, 0.06 + o, -0.82]]); }
    for (let i = 0; i < 5; i++) { const o = (i / 4 - 0.5) * 0.05; addTract(TB.unc, [[s * 0.42, -0.24 + o, 0.3], [s * 0.38, -0.14 + o, 0.2], [s * 0.32, -0.08 + o, 0.3], [s * 0.24, -0.1 + o, 0.5], [s * 0.18, -0.08 + o, 0.66]], 0.03); }
    for (let i = 0; i < 5; i++) { const o = (i / 4 - 0.5) * 0.04; addTract(TB.cing, [[s * (0.08 + o), 0.04, 0.5], [s * (0.08 + o), 0.38, 0.3], [s * (0.08 + o), 0.43, -0.1], [s * (0.09 + o), 0.3, -0.45], [s * (0.14 + o), -0.06, -0.5], [s * (0.24 + o), -0.18, -0.22]], 0.03); }
  });
  const TCOL = { cc: "rgb(236,120,128)", cst: "rgb(128,164,240)", af: "rgb(140,206,150)", ifof: "rgb(172,214,140)", unc: "rgb(120,200,180)", cing: "rgb(200,222,150)" };
  Object.keys(TCOL).forEach((k) => { TB[k].col = TCOL[k]; });
  tracts.forEach((tr) => { tr.c = tr.b.col; });
  let tractFocus = null, tractFocusUntil = 0;
  // DSA: fine distal branches grown from the cerebral arteries toward the cortex
  const twigs = [];
  function grow(v, k, p, d, n, w, depth) {
    const pts = [p.slice()];
    for (let i = 0; i < n; i++) { d = d.map((c) => c + (R() - 0.5) * 0.6); const L = Math.hypot(...d) || 1; d = d.map((c) => c / L); p = p.map((c, j) => c + d[j] * 0.04); pts.push(p.slice()); }
    twigs.push({ v, k, s: pts, depth, w });
    if (w > 0.3) for (let m = 0; m < 2; m++) { const at = pts[2 + ((R() * (pts.length - 3)) | 0)]; grow(v, k, at, d.map((c) => c + (R() - 0.5) * 1.2), n - 2, w * 0.6, depth + 0.15); }
  }
  vessels.filter((v) => v.ter === "MCA" || v.ter === "ACA" || v.ter === "PCA").forEach((v) => {
    for (let k = 2; k < v.s.length; k += 3) {
      const p = v.s[k], L0 = Math.hypot(p[0], p[1] - 0.05, p[2]) || 1;
      grow(v, k, p, [p[0] / L0, (p[1] - 0.05) / L0, p[2] / L0], 6, v.w * 0.6, v.depth + k / v.s.length);
    }
  });
  // lenticulostriate perforators from the first part of each MCA
  vessels.filter((v) => v.ter === "MCA" && v.depth === 1).forEach((v) => { for (let k = 2; k < 12; k += 2) grow(v, k, v.s[k], [0, 1, 0.1], 5, 0.35, v.depth + k / v.s.length); });

  // ---------- view ----------
  let W = 0, H = 0, DPR = 1, S = 1, CX = 0, CY = 0, wide = true;
  function size() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height; DPR = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    wide = W > 860;
    const Hv = wide ? H : Math.min(H, innerHeight); // on phones the hero can be taller than the screen; keep the brain in the first screen
    S = wide ? Math.min(W * 0.25, H * 0.46) : Math.min(W * 0.42, Hv * 0.24);
    CX = wide ? W * 0.69 : W * 0.5; CY = wide ? H * 0.5 : Hv * 0.28;
  }
  let yaw = 0.9, pitch = -0.16, cyw = 1, syw = 0, cp = 1, sp = 0;
  const ptr = { x: -1e4, y: -1e4, on: false, sx: 0, sy: 0 };
  // camera: a click zooms toward that spot; scrolling lets the brain drift apart
  const ZMAX = 1.45;
  const cam = { z: 1, tz: 1, fx: 0, fy: 0, tfx: 0, tfy: 0, until: 0 };
  let scr = 0;
  function proj(x, y, z, o) {
    const x1 = x * cyw - z * syw, z1 = x * syw + z * cyw;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const f = 3.4 / (3.4 + z2), k = (cam.z - 1) / (ZMAX - 1);
    o.X = CX + (x1 * S * f - cam.fx * k) * cam.z + (wide ? (cam.z - 1) * S * 0.9 : 0); o.Y = CY + (-y2 * S * f - cam.fy * k) * cam.z; o.z = z2; o.f = f * cam.z; return o;
  }
  const tmp = {};

  // ---------- state ----------
  let t = 0, featIdx = 0, featT = 0.8, hoverFeat = null, occl = null;
  const waves = [];

  function vesselBlocked(v) {
    if (!occl) return -1;
    let a = v;
    while (a) { if (a === occl.v) return a === v ? occl.k : 0; a = a.parent; }
    return -1;
  }
  function territoryHit(p) {
    if (!occl) return 0;
    const v = occl.v;
    if (v.ter === "POST") return p.ter === "PCA" ? 1 : 0;
    if (p.post || p.side !== v.side) return 0;
    if (v.ter === "ANT") return p.ter === "MCA" || p.ter === "ACA" ? 1 : 0;
    if (v.ter === p.ter) return v.parent && v.parent.ter === "MCA" ? 0.6 : 1;
    return 0;
  }
  function inFeatTerritory(f, p) {
    if (f.kind !== "artery" || occl) return 0;
    if (f === F.MCA) return p.ter === "MCA" && !p.post;
    if (f === F.ACA) return p.ter === "ACA";
    if (f === F.PCA) return p.ter === "PCA" && !p.post;
    if (f === F.ICA) return !p.post && p.ter !== "PCA";
    return p.post ? 1 : 0;
  }

  const front = [];
  function frame(dt) {
    t += dt;
    if (!reduce) {
      const zk = (cam.z - 1) / (ZMAX - 1);
      if (!drag.on) { yaw += dt * 0.12 * (1 - zk) + drag.vx; drag.vx *= 0.94; pitch += (-0.16 - pitch) * 0.01 * (1 - zk); }
      if (cam.tz > 1 && t > cam.until) cam.tz = 1;
      const ez = 1 - Math.pow(0.06, dt);
      cam.z += (cam.tz - cam.z) * ez; cam.fx += (cam.tfx - cam.fx) * ez; cam.fy += (cam.tfy - cam.fy) * ez;
      const hs = hero.offsetHeight || H; scr += (Math.max(0, Math.min(1, scrollY / hs)) - scr) * 0.15;
      const tx = ptr.on && !drag.on ? (ptr.x - CX) / W : ptr.sx, ty = ptr.on && !drag.on ? (ptr.y - CY) / H : ptr.sy;
      ptr.sx += (tx - ptr.sx) * 0.05; ptr.sy += (ty - ptr.sy) * 0.05;
      featT -= dt;
      if (featT <= 0) { featIdx = (featIdx + 1) % features.length; featT = 3.4; }
      if (occl && t - occl.t0 > 4.2) occl = null;
      modeAge += dt; modeT -= dt;
      if (modeT <= 0 && t > holdUntil && !occl) setMode(nextMode());
    }
    { const e2 = reduce ? 1 : 1 - Math.pow(0.25, dt); for (let i = 0; i < 4; i++) wM[i] += ((i === mode ? 1 : 0) - wM[i]) * e2; }
    const gw = wM[0], mriW = wM[1], dtiW = wM[2], dsaW = wM[3];
    const blush = mode === 3 ? Math.max(0, Math.min(1, (modeAge - 2.6) / 1.5)) : 0; // capillary phase
    shellK = 0.38 + 0.62 * gw + 0.1 * mriW;
    slabY = 0.15 + 0.42 * Math.sin(t * 0.32);
    cyw = Math.cos(yaw + ptr.sx * 0.8 + scr * 1.4); syw = Math.sin(yaw + ptr.sx * 0.8 + scr * 1.4);
    const pc = pitch + ptr.sy * 0.5 + wM[1] * 0.45; cp = Math.cos(pc); sp = Math.sin(pc);
    const feat = hoverFeat || (occl ? occl.v.feat : features[featIdx]);
    const ph = occl ? t - occl.t0 : 0;
    // ischaemia rises fast, holds, then recovers after the vessel reopens at 2.4 s
    const ischLevel = occl ? (ph < 0.5 ? ph / 0.5 : ph < 2.4 ? 1 : Math.max(0, 1 - (ph - 2.4) / 1.6)) : 0;
    const reopened = occl && ph >= 2.4;

    ctx.globalAlpha = 1; curFill = "";
    ctx.clearRect(0, 0, W, H);
    front.length = 0;
    while (waves.length && t - waves[0].t0 > 2.6) waves.shift();

    function shell(p) {
      // scrolling: each point drifts outward along its own direction
      const spread = scr * 0.9 * (p.k || 1), L = Math.hypot(p.x, p.y, p.z) || 1;
      proj(p.x + (p.x / L) * spread, p.y + (p.y / L) * spread + scr * 0.15, p.z + (p.z / L) * spread, tmp);
      let e = 0;
      if (ptr.on && !drag.on) {
        const dx = tmp.X - ptr.x, dy = tmp.Y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < 10000) { const d = Math.sqrt(d2) || 1, push = 1 - d / 100; tmp.X += (dx / d) * push * 12; tmp.Y += (dy / d) * push * 12; e = push * 0.9; }
      }
      for (const w of waves) {
        const d = Math.hypot(p.x - w.x, p.y - w.y, p.z - w.z), fr = (t - w.t0) * 0.9;
        const g = Math.exp(-((d - fr) ** 2) / 0.012) * Math.max(0, 1 - (t - w.t0) / 2.4) * (w.soft ? 0.55 : 1);
        if (g > e) e = g;
      }
      const lt = inFeatTerritory(feat, p) ? 1 : 0;
      p.lit += (lt - p.lit) * 0.06;
      p.isch += (territoryHit(p) * ischLevel * (mode === 3 ? 0 : 1) - p.isch) * 0.12;
      const q = p.q || (p.q = {});
      q.X = tmp.X; q.Y = tmp.Y; q.z = tmp.z; q.f = tmp.f; q.e = e; q.lit = p.lit; q.isch = p.isch;
      q.sh = (0.82 + 0.18 * Math.sin(t * 1.6 + (p.ph || 0))) * (1 - scr * 0.55) * shellK;
      if (p.nx !== undefined) { const nz1 = p.nx * syw + p.nz * cyw, nzr = p.ny * sp + nz1 * cp, rim = 1 - Math.abs(nzr); q.rim = rim * rim * rim * (1 - scr * 0.8); } else q.rim = 0;
      q.m = dsaW > 0.02 ? dsaW * blush * 0.32 * (occl && !reopened ? 1 - territoryHit(p) : 1) : 0;
      if (tmp.z > 0) drawShellPt(q, true); else front.push(q);
    }
    cortex.forEach(shell); cereb.forEach(shell); stem.forEach(shell);

    curFill = ""; const fadeK = 1 - scr * 0.75; ctx.globalAlpha = fadeK;
    // deep structures
    deep.forEach((d) => {
      d.lit += ((feat === d ? 1 : 0) - d.lit) * 0.08;
      ctx.fillStyle = `rgb(${d.col.join(",")})`;
      for (const p of d.pts) {
        proj(p[0], p[1], p[2], tmp);
        const depth = 1 - (tmp.z + 1) / 2, rr = (0.9 + d.lit * 0.7) * tmp.f;
        const sl = mriW > 0.02 ? Math.exp(-((p[1] - slabY) ** 2) / 0.002) * mriW : 0;
        ctx.globalAlpha = Math.min(1, (0.14 + depth * 0.28 + d.lit * 0.5 * gw) * (0.2 + 0.8 * gw) + sl * 0.7) * fadeK;
        ctx.fillRect(tmp.X - rr, tmp.Y - rr, rr * 2, rr * 2);
      }
    });

    // MRI: the real slice, laid into the brain at the slab height
    if (mriW > 0.02 && t2c) {
      const rr = Math.sqrt(Math.max(0, 1 - ((slabY - 0.12) / 0.7) ** 2)), wx = 0.92 * rr, wz = 1.12 * rr;
      const a = proj(-wx, slabY, wz, {}), b = proj(wx, slabY, wz, {}), c = proj(-wx, slabY, -wz, {});
      const iw = t2c.width, ih = t2c.height;
      ctx.save();
      ctx.setTransform(DPR * (b.X - a.X) / iw, DPR * (b.Y - a.Y) / iw, DPR * (c.X - a.X) / ih, DPR * (c.Y - a.Y) / ih, DPR * a.X, DPR * a.Y);
      ctx.globalAlpha = 0.6 * mriW * fadeK;
      ctx.drawImage(t2c, 0, 0);
      ctx.restore(); curFill = "";
    }
    // DTI: tracts, coloured by direction (red left-right, green front-back, blue up-down).
    // Drawn as soft fibres inside the glass: far segments fade, the front shell is painted over them,
    // and hovering one bundle brightens it while the rest stay in view, only quieter.
    if (dtiW > 0.02) {
      const focusB = (hoverFeat && hoverFeat.kind === "tract" && hoverFeat) || (t < tractFocusUntil ? tractFocus : null);
      const bins = new Map();
      tracts.forEach((tr) => {
        const on = focusB === tr.b, dim = focusB && !on;
        let prev = null;
        tr.s.forEach((p) => {
          proj(p[0], p[1], p[2], tmp);
          if (prev) { const d = Math.max(0, Math.min(2, ((prev[2] + tmp.z) / 2 + 0.6) / 0.6 | 0)), key = tr.c + "|" + d + "|" + (on ? 2 : dim ? 0 : 1);
            let P = bins.get(key); if (!P) bins.set(key, (P = new Path2D())); P.moveTo(prev[0], prev[1]); P.lineTo(tmp.X, tmp.Y); }
          prev = [tmp.X, tmp.Y, tmp.z];
        });
      });
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      const DA = [0.62, 0.42, 0.22], LA = [0.35, 1, 1.35], LW = [1, 1.15, 1.9];
      bins.forEach((P, key) => { const [col, d, lv] = key.split("|"); ctx.strokeStyle = col; ctx.lineWidth = LW[lv] * (d === "0" ? 1.15 : 1);
        ctx.globalAlpha = Math.min(1, DA[d] * LA[lv]) * dtiW * fadeK; ctx.stroke(P); });
      ctx.fillStyle = "rgb(255,250,240)";
      tracts.forEach((tr, k) => { if (k % 2 || (focusB && tr.b !== focusB)) return; const u = (t * 0.25 + tr.ph) % 1, p = tr.s[Math.floor(u * (tr.s.length - 1))]; proj(p[0], p[1], p[2], tmp);
        ctx.globalAlpha = (tmp.z < 0 ? 0.6 : 0.3) * dtiW * fadeK; ctx.fillRect(tmp.X - 1, tmp.Y - 1, 2, 2); });
      curFill = "";
    }
    // DSA: contrast fills the tree from the carotids outward, then washes out
    const dye = dsaW > 0.02 ? Math.min(6, modeAge * (mode === 3 ? 1.6 : 6)) : 6;
    if (dsaW > 0.02) {
      // batched: three width bands, one stroke each (hundreds of separate strokes made this view lag)
      const band = [new Path2D(), new Path2D(), new Path2D()];
      twigs.forEach((tw) => {
        if (tw.depth > dye) return;
        if (occl && !reopened) { const bk = vesselBlocked(tw.v); if (bk === 0 || (bk > 0 && tw.k >= bk)) return; }
        const P = band[tw.w > 0.45 ? 0 : tw.w > 0.25 ? 1 : 2];
        tw.s.forEach((p, i) => { proj(p[0], p[1], p[2], tmp); i ? P.lineTo(tmp.X, tmp.Y) : P.moveTo(tmp.X, tmp.Y); });
      });
      ctx.strokeStyle = "rgb(236, 238, 240)"; ctx.lineCap = "butt"; ctx.lineJoin = "round"; ctx.globalAlpha = 0.55 * dsaW * fadeK;
      [0.75, 0.45, 0.28].forEach((w, i) => { ctx.lineWidth = w; ctx.stroke(band[i]); });
    }

    // arteries, with pulses of blood moving outward
    ctx.globalAlpha = fadeK;
    ctx.lineCap = "round";
    vessels.forEach((v) => {
      const blk = reopened ? -1 : vesselBlocked(v), on = feat === v.feat;
      const pts = v.s.map((p) => { proj(p[0], p[1], p[2], tmp); return [tmp.X, tmp.Y, tmp.z]; });
      // one stroke per vessel and state (alive / blocked), using its mid-depth for alpha and width
      const mid = pts[pts.length >> 1], depth = 1 - (mid[2] + 1) / 2, cut = blk >= 0 ? blk : pts.length - 1;
      const lw = (on && gw > 0.5 ? 2.4 : 1.5) * v.w * (0.8 + depth * 0.4) * (1 + dsaW * 0.6);
      const filled = Math.max(0, Math.min(cut, Math.floor((dye - v.depth) * pts.length) + 1));
      const seg = (a, b, style, w) => { if (b <= a) return; ctx.strokeStyle = style; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); for (let i = a + 1; i <= b; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); };
      const col = (al) => `rgba(${(255 - 19 * dsaW) | 0},${(79 + 159 * dsaW) | 0},${(128 + 112 * dsaW) | 0},${Math.min(1, Math.max(0, al)).toFixed(3)})`;
      const base = (on && gw > 0.5 ? 0.78 : 0.34) + depth * 0.22, rest = gw + (mriW + dtiW) * 0.18;
      ctx.lineJoin = "round";
      if (dsaW > 0.02) { seg(0, filled, col(base * (rest + dsaW * 1.3)), lw); seg(filled, cut, col(base * rest), lw); }
      else seg(0, cut, col(base * rest), lw);
      if (blk >= 0) seg(blk, pts.length - 1, `rgba(130,120,130,${(0.22 + depth * 0.2).toFixed(3)})`, lw);
      const n = pts.length;
      for (let k = 0; k < 2; k++) {
        const pp = (((t * 0.55 + v.phase + k * 0.5 - v.depth * 0.18) % 1) + 1) % 1, idx = Math.floor(pp * (n - 1));
        if ((blk >= 0 && idx >= blk) || gw < 0.3) continue;
        const q = pts[idx], depth = 1 - (q[2] + 1) / 2;
        ctx.fillStyle = `rgba(255, 210, 225,${(0.45 + depth * 0.5).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(q[0], q[1], (1.5 + depth * 1.4) * v.w, 0, TAU); ctx.fill();
      }
      if (occl && occl.v === v && !reopened) {
        const q = pts[occl.k], pulse = 1 + 0.15 * Math.sin(t * 9);
        ctx.fillStyle = "rgba(60,14,20,0.95)"; ctx.strokeStyle = "rgba(255, 79, 128,0.9)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(q[0], q[1], 5.5 * pulse, 0, TAU); ctx.fill(); ctx.stroke();
      }
    });

    curFill = "";
    for (const q of front) drawShellPt(q, false);
    ctx.globalAlpha = 1;
    if (gw > 0.6 || occl || hoverFeat || (dtiW > 0.6 && t < tractFocusUntil)) label(dtiW > 0.6 && !hoverFeat && t < tractFocusUntil ? tractFocus : feat, ph);
  }

  const LIT = [0, 1, 2, 3, 4].map((i) => { const l = i / 4; return `rgb(${(233 + 9 * l) | 0},${(236 - 90 * l) | 0},${(232 - 150 * l) | 0})`; });
  const ISCH = [0, 1, 2, 3].map((i) => { const l = (i + 1) / 4; return `rgb(${(200 - 20 * l) | 0},${(70 - 20 * l) | 0},${(96 - 10 * l) | 0})`; });
  let curFill = "", shellK = 1, slabY = 0;
  function drawShellPt(q, back) {
    const depth = 1 - (q.z + 1) / 2;
    let a = (back ? 0.13 + depth * 0.26 : 0.26 + depth * 0.42) * q.sh + q.rim * (back ? 0.35 : 0.6);
    let r = (0.95 + q.rim * 0.45) * q.f, col;
    if (q.isch > 0.03) { col = ISCH[Math.min(3, (q.isch * 4) | 0)]; a = Math.max(a, 0.25 + 0.6 * q.isch); r *= 1 + 0.6 * q.isch; }
    else if (q.e > 0.05) { col = "rgb(255,150,180)"; a = Math.max(a, q.e * 0.8); r *= 1 + q.e; }
    else if (q.m > 0.06) { col = LIT[0]; a = Math.max(a, q.m * 0.85); r *= 1 + q.m * 0.5; }
    else if (q.lit > 0.03) { col = LIT[Math.min(4, Math.round(q.lit * 4))]; a += q.lit * 0.22; }
    else col = LIT[0];
    if (col !== curFill) { ctx.fillStyle = col; curFill = col; }
    ctx.globalAlpha = a > 1 ? 1 : a;
    ctx.fillRect(q.X - r, q.Y - r, r * 2, r * 2);
  }

  // the label hangs off the part of the structure that faces us
  function anchorOf(f) {
    let best = null;
    const take = (p) => { proj(p[0], p[1], p[2], tmp); if (!best || tmp.z < best.z) best = { X: tmp.X, Y: tmp.Y, z: tmp.z }; };
    if (f.kind === "deep") { for (let i = 0; i < f.pts.length; i += 7) take(f.pts[i]); }
    else if (f.kind === "tract") { tracts.forEach((tr) => { if (tr.b === f) take(tr.s[Math.floor(tr.s.length / 2)]); }); }
    else if (occl && occl.v.feat === f) take(occl.v.s[occl.k]);
    else vessels.filter((v) => v.feat === f && v.w >= 0.85).forEach((v) => take(v.s[Math.floor(v.s.length * 0.6)]));
    return best;
  }
  const lab = { a: 0, name: "", x: 0, y: 0 };
  function label(f, ph) {
    const an = anchorOf(f); if (!an || (wide && an.X < W * 0.5)) return;
    let title = f.name, note = f.note;
    if (occl && occl.v.feat === f) {
      title = ph < 2.4 ? f.name.replace(" artery", "") + " occlusion" : "Vessel reopened";
      note = ph < 2.4 ? (mode === 3 ? "Contrast stops here: the territory beyond stays dark" : "The tissue it feeds is starved of blood") : "Blood flow returns";
    }
    if (lab.name !== title) { lab.name = title; lab.a = 0; lab.x = an.X; lab.y = an.Y; }
    lab.a = Math.min(1, lab.a + 0.06);
    lab.x += (an.X - lab.x) * 0.25; lab.y += (an.Y - lab.y) * 0.25;
    const toRight = wide ? lab.x > CX - S * 0.15 : lab.x < CX;
    const ex = lab.x + (toRight ? 1 : -1) * (wide ? 64 : 36), ey = lab.y - (wide ? 52 : 38);
    const a = lab.a;
    ctx.strokeStyle = `rgba(233, 236, 232,${(0.5 * a).toFixed(3)})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(lab.x, lab.y); ctx.lineTo(ex, ey); ctx.lineTo(ex + (toRight ? 14 : -14), ey); ctx.stroke();
    ctx.fillStyle = `rgba(255, 79, 128,${a})`; ctx.beginPath(); ctx.arc(lab.x, lab.y, 3, 0, TAU); ctx.fill();
    const f1 = `500 ${wide ? 13 : 11}px "Geist Mono", ui-monospace, monospace`, f2 = `400 ${wide ? 14 : 12}px "Geist", system-ui, sans-serif`;
    ctx.font = f1; const w1 = ctx.measureText(title.toUpperCase()).width; ctx.font = f2; const w2 = ctx.measureText(note).width;
    const tw = Math.max(w1, w2);
    let tx = ex + (toRight ? 20 : -20 - tw);
    tx = Math.max(wide ? W * 0.56 : 12, Math.min(W - 12 - tw, tx));
    ctx.fillStyle = `rgba(9, 20, 23,${(0.72 * a).toFixed(3)})`;
    ctx.fillRect(tx - 8, ey - 12, tw + 16, 42);
    ctx.textAlign = "left";
    ctx.fillStyle = `rgba(233, 236, 232,${a})`; ctx.font = f1;
    ctx.fillText(title.toUpperCase(), tx, ey + 4);
    ctx.fillStyle = `rgba(233, 236, 232,${(0.7 * a).toFixed(3)})`; ctx.font = f2;
    ctx.fillText(note, tx, ey + 23);
  }

  // ---------- pointer ----------
  function nearest(x, y, arteriesOnly) {
    if (mode === 2 && !arteriesOnly) {
      let bt = null, bdt = (wide ? 14 : 24) ** 2;
      tracts.forEach((tr) => { for (let k = 0; k < tr.s.length; k += 2) { const p = tr.s[k]; proj(p[0], p[1], p[2], tmp); const d = (tmp.X - x) ** 2 + (tmp.Y - y) ** 2; if (d < bdt) { bdt = d; bt = { f: tr.b, tract: true }; } } });
      return bt;
    }
    let best = null, bd = (wide ? 30 : 44) ** 2;
    vessels.forEach((v) => v.s.forEach((p, k) => { if (k % 2) return; proj(p[0], p[1], p[2], tmp); const d = (tmp.X - x) ** 2 + (tmp.Y - y) ** 2; if (d < bd) { bd = d; best = { f: v.feat, v, k }; } }));
    if (best || arteriesOnly) return best;
    let bd2 = 18 * 18;
    deep.forEach((dp) => { for (let i = 0; i < dp.pts.length; i += 3) { const p = dp.pts[i]; proj(p[0], p[1], p[2], tmp); const d = (tmp.X - x) ** 2 + (tmp.Y - y) ** 2; if (d < bd2) { bd2 = d; best = { f: dp }; } } });
    return best;
  }
  const hero = canvas.parentElement;
  let hoverTick = 0;
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
    if (e.pointerType !== "mouse") return;
    if (e.target.closest("a, button")) { hoverFeat = null; return; }
    const now = performance.now(); if (now - hoverTick < 60) return; hoverTick = now;
    const n = nearest(ptr.x, ptr.y);
    hoverFeat = n ? n.f : null;
    if (!drag.on) hero.style.cursor = n && n.v ? "pointer" : (ptr.x > CX - S * 1.1 && ptr.x < CX + S * 1.1 ? "grab" : "");
  });
  hero.addEventListener("pointerleave", () => { ptr.on = false; hoverFeat = null; hero.style.cursor = ""; });
  // drag to turn the brain; a press without a drag acts as a click
  const drag = { on: false, id: 0, x: 0, y: 0, moved: 0, vx: 0, vy: 0 };
  hero.style.touchAction = "pan-y";
  hero.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button") || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag.on = true; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.vx = drag.vy = 0;
  });
  addEventListener("pointermove", (e) => {
    if (!drag.on || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 6) {
      document.body.classList.add("dragging"); hero.style.cursor = "grabbing"; hoverFeat = null;
      drag.vx = dx * 0.008; drag.vy = dy * 0.006;
      yaw += drag.vx; pitch = Math.max(-1.1, Math.min(0.9, pitch + drag.vy));
      if (reduce) frame(0);
    }
  });
  addEventListener("pointercancel", () => { drag.on = false; document.body.classList.remove("dragging"); });
  addEventListener("pointerup", (e) => {
    if (!drag.on || e.pointerId !== drag.id) return;
    drag.on = false; hero.style.cursor = ""; document.body.classList.remove("dragging"); getSelection && getSelection().removeAllRanges();
    if (drag.moved > 6) return;
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (mode === 2) { // DTI: click a bundle to isolate it
      const tn = nearest(x, y, false);
      if (tn && tn.tract) { tractFocus = tn.f; tractFocusUntil = t + 6; holdUntil = t + 14; modeT = Math.max(modeT, 6); return; }
    }
    const n = nearest(x, y, true);
    const zoomTo = () => { const k = (cam.z - 1) / (ZMAX - 1); cam.tfx = (x - CX) / cam.z + cam.fx * k; cam.tfy = (y - CY) / cam.z + cam.fy * k; if (cam.z < 1.02) { cam.fx = cam.tfx; cam.fy = cam.tfy; } cam.tz = ZMAX; cam.until = t + 4.5; };
    if (n) { if (mode === 2) setMode(0, true); else if (mode === 3) { holdUntil = t + 14; modeT = Math.max(modeT, 6); } occl = { v: n.v, k: Math.max(1, Math.min(n.v.s.length - 2, n.k)), t0: t }; hoverFeat = null; zoomTo(); if (reduce) frame(0); return; }
    let best = null, bd = 1e12;
    cortex.forEach((p) => { proj(p.x, p.y, p.z, tmp); const d = (tmp.X - x) ** 2 + (tmp.Y - y) ** 2 + (tmp.z > 0 ? 4000 : 0); if (d < bd) { bd = d; best = p; } });
    if (best && bd < 3600) { waves.push({ x: best.x, y: best.y, z: best.z, t0: t }); if (waves.length > 4) waves.shift(); zoomTo(); setMode(nextMode(), true); window.__netBurst && window.__netBurst(x, y); }
    else cam.tz = 1;
  });

  const modeBtns = [...document.querySelectorAll("[data-mode]")], modeNote = document.getElementById("modeNote");
  const nextMode = () => (mode === 0 ? 2 : mode === 2 ? 3 : 0); // anatomy, DTI, DSA
  function setMode(i, user) {
    mode = i; modeAge = 0; modeT = i === 0 ? 9 : 7.5;
    if (user) holdUntil = t + 14;
    modeBtns.forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.mode === i)));
    if (modeNote) modeNote.textContent = MODES[i].note;
    if (reduce) frame(0);
  }
  modeBtns.forEach((b) => b.addEventListener("click", () => setMode(+b.dataset.mode, true)));
  setMode(0);

  // the background network feeds the brain: a spike that lands inside it lights the nearest cortex
  window.__brainArea = () => ({ x: CX, y: CY, r: S * 0.95 });
  let lastPing = 0;
  window.__brainPing = (x, y) => {
    if (t - lastPing < 0.7 || waves.length > 3) return; lastPing = t;
    let best = null, bd = 1e12;
    for (let i = 0; i < cortex.length; i += 3) { const p = cortex[i]; proj(p.x, p.y, p.z, tmp); if (tmp.z > 0.2) continue; const d = (tmp.X - x) ** 2 + (tmp.Y - y) ** 2; if (d < bd) { bd = d; best = p; } }
    if (best) waves.push({ x: best.x, y: best.y, z: best.z, t0: t, soft: 1 });
  };

  // ---------- loop ----------
  let running = false, last = 0, raf = 0;
  function loop(now) { const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; frame(dt); if (running) raf = requestAnimationFrame(loop); }
  function start() { if (running || !inView) return; size(); if (reduce) { frame(0); return; } running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  let inView = false;
  new IntersectionObserver((es) => { inView = es[0].isIntersecting; inView ? start() : stop(); }).observe(hero);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (reduce) frame(0); }, 150); });
  size();
  if (reduce && document.fonts) document.fonts.ready.then(() => frame(0));
})();
