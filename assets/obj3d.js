/* Animated 3D mechanism objects, one per paper, drawn on 2D canvas with a small projector.
   Each object is a list of points (with colour and size) and lines between them, plus an
   update(t) that moves them to show the mechanism. One shared loop; only on-screen canvases draw.
   Drag a large object to turn it. */
(function () {
  const C = { sand: [233, 236, 232], tan: [255, 79, 128], blood: [214, 76, 70], csf: [120, 184, 232], dim: [150, 160, 180] };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  let seed = 11; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const clamp01 = (x) => Math.max(0, Math.min(1, x));

  function Obj() {
    const o = { pts: [], lines: [], texts: [] };
    o.pt = (p, c, r, a) => { o.pts.push({ p: p.slice(), c: c || C.sand, r: r || 1.4, a: a == null ? 1 : a }); return o.pts.length - 1; };
    o.ln = (i, j, c, a, w) => { o.lines.push({ i, j, c: c || C.sand, a: a == null ? 0.35 : a, w: w || 1 }); return o.lines.length - 1; };
    // a tube along x made of rings; returns ring indices
    o.tube = (x0, x1, r, rings, n, c, a, fn) => {
      const ids = [];
      for (let k = 0; k < rings; k++) {
        const x = x0 + (x1 - x0) * (k / (rings - 1)), rr = fn ? r * fn(x) : r, ring = [];
        for (let i = 0; i < n; i++) { const t = (i / n) * TAU; ring.push(o.pt([x, Math.cos(t) * rr, Math.sin(t) * rr], c, 0.7, a)); }
        ring.forEach((id, i) => { o.ln(id, ring[(i + 1) % n], c, a); if (k) o.ln(id, ids[k - 1][i], c, a * 0.6); });
        ids.push(ring);
      }
      return ids;
    };
    o.ball = (cx, cy, cz, r, n, c, a, size, jit) => {
      const ids = [];
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / Math.max(1, n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.39996, j = jit ? 1 + (R() - 0.5) * jit : 1;
        ids.push(o.pt([cx + Math.cos(th) * rad * r * j, cy + y * r * j, cz + Math.sin(th) * rad * r * j], c, size || 1.2, a));
      }
      return ids;
    };
    o.text = (p, s, c, a, size) => { o.texts.push({ p, s, c, a, size }); return o.texts[o.texts.length - 1]; };
    return o;
  }

  const MAKE = {
    /* Glymphatic clearance: CSF flows along the perivascular space around an artery and carries
       waste (amyloid, tau) out of the brain tissue. */
    glymphatic() {
      const o = Obj();
      o.tube(-1.5, 1.5, 0.28, 9, 12, C.blood, 0.45);
      o.tube(-1.5, 1.5, 0.58, 9, 16, C.csf, 0.16);
      const csf = [], waste = [];
      for (let i = 0; i < 34; i++) csf.push({ id: o.pt([0, 0, 0], C.csf, 1.6, 0.9), x: -1.5 + R() * 3, a: R() * TAU, r: 0.36 + R() * 0.18, v: 0.35 + R() * 0.3 });
      for (let i = 0; i < 16; i++) waste.push({ id: o.pt([0, 0, 0], C.tan, 2.2, 1), ph: R(), a: R() * TAU, x: -1.1 + R() * 1.4, r0: 0.95 + R() * 0.35 });
      o.update = (t, dt) => {
        csf.forEach((f) => { f.x += dt * f.v; if (f.x > 1.5) f.x = -1.5; o.pts[f.id].p = [f.x, Math.cos(f.a) * f.r, Math.sin(f.a) * f.r]; });
        waste.forEach((w) => {
          const k = (t * 0.16 + w.ph) % 1; // 0..0.5 drift in from tissue, 0.5..1 carried away by flow
          const r = k < 0.5 ? w.r0 + (0.47 - w.r0) * ease(k / 0.5) : 0.47;
          const x = k < 0.5 ? w.x : w.x + (k - 0.5) * 2 * 1.8;
          const P = o.pts[w.id]; P.p = [x, Math.cos(w.a) * r, Math.sin(w.a) * r]; P.a = k > 0.85 ? (1 - k) / 0.15 : 1;
        });
      };
      return o;
    },

    /* ARIA: anti-amyloid antibodies bind amyloid in the vessel wall; the vessel leaks fluid
       (ARIA-E, oedema) and small amounts of blood (ARIA-H, microbleeds). */
    aria() {
      const o = Obj();
      o.tube(-1.5, 1.5, 0.34, 9, 12, C.blood, 0.4);
      const plaque = o.ball(0, 0.52, 0, 0.24, 46, C.tan, 1, 1.6, 0.6);
      plaque.forEach((id, i) => { if (i % 2 === 0) o.ln(id, plaque[(i + 5) % plaque.length], C.tan, 0.45); });
      const abs = [];
      for (let k = 0; k < 4; k++) {
        const ang = -0.9 + k * 0.6, dir = [Math.sin(ang), Math.cos(ang), (k % 2 ? 0.4 : -0.4)];
        const ids = [o.pt([0, 0, 0], C.sand, 1.4), o.pt([0, 0, 0], C.sand, 1.4), o.pt([0, 0, 0], C.sand, 1.6), o.pt([0, 0, 0], C.sand, 1.6)];
        o.ln(ids[0], ids[1], C.sand, 0.9, 1.4); o.ln(ids[1], ids[2], C.sand, 0.9, 1.4); o.ln(ids[1], ids[3], C.sand, 0.9, 1.4);
        abs.push({ ids, dir });
      }
      const edema = []; for (let i = 0; i < 40; i++) edema.push({ id: o.pt([0, 0, 0], C.csf, 1.3, 0), a: R() * TAU, b: R() * TAU });
      const bleeds = [[0.55, 0.42, 0.2], [-0.45, 0.4, -0.25], [0.15, 0.44, 0.38]].map((p) => o.pt(p, C.blood, 0, 1));
      o.update = (t) => {
        const k = (t / 6) % 1, dock = ease(k / 0.35);
        abs.forEach((A, n) => {
          const d = A.dir, s = 1.5 - 0.62 * dock, base = [d[0] * s, 0.5 + d[1] * s * 0.8, d[2] * s];
          const stem = [base[0] + d[0] * 0.22, base[1] + d[1] * 0.22, base[2] + d[2] * 0.22];
          const side = [d[1] * 0.16, -d[0] * 0.16, 0];
          o.pts[A.ids[0]].p = stem; o.pts[A.ids[1]].p = base;
          o.pts[A.ids[2]].p = [base[0] - d[0] * 0.18 + side[0], base[1] - d[1] * 0.18 + side[1], base[2] - d[2] * 0.18];
          o.pts[A.ids[3]].p = [base[0] - d[0] * 0.18 - side[0], base[1] - d[1] * 0.18 - side[1], base[2] - d[2] * 0.18];
        });
        const swell = ease((k - 0.38) / 0.3) * (1 - ease((k - 0.85) / 0.15));
        edema.forEach((e) => { const r = 0.42 + 0.5 * swell; const P = o.pts[e.id]; P.p = [Math.cos(e.a) * Math.sin(e.b) * r * 1.3, 0.5 + Math.cos(e.b) * r * 0.7, Math.sin(e.a) * Math.sin(e.b) * r]; P.a = 0.55 * swell; });
        bleeds.forEach((id, i) => { o.pts[id].r = 3.2 * ease((k - 0.55 - i * 0.07) / 0.15) * (1 - ease((k - 0.9) / 0.1)); });
      };
      return o;
    },

    /* Sleep in Alzheimer's: a crescent moon over a brain, with plaques; Z's drift up. */
    sleep() {
      const o = Obj();
      // a simple brain: two hemispheres as point shells with gyri-like jitter
      const L = o.ball(-0.32, -0.35, 0, 0.62, 120, C.sand, 0.55, 1.1, 0.12);
      const Rr = o.ball(0.32, -0.35, 0, 0.62, 120, C.sand, 0.55, 1.1, 0.12);
      [...L, ...Rr].forEach((id, i, arr) => { const P = o.pts[id].p; P[1] = -0.35 + (P[1] + 0.35) * 0.72; P[2] *= 1.35; if (P[1] < -0.62) P[1] = -0.62; if (i % 3 === 0) o.ln(id, arr[(i + 9) % arr.length], C.sand, 0.12); });
      for (let i = 0; i < 9; i++) o.pt([(R() - 0.5) * 1.2, -0.35 + (R() - 0.5) * 0.8, (R() - 0.5) * 0.8], C.tan, 2.4, 0.9);
      o.moon = { p: [0.85, 0.85, 0], r: 0.34 };
      const zs = [0, 1, 2].map((i) => o.text([0, 0, 0], "z", C.sand, 0, 14 + i * 4));
      o.update = (t) => {
        zs.forEach((z, i) => { const k = (t * 0.22 + i / 3) % 1; z.p = [0.1 + k * 0.5, 0.35 + k * 0.9, 0.2]; z.a = Math.sin(k * Math.PI); });
      };
      return o;
    },

    /* Sleep in multiple sclerosis: below, a myelinated axon with one demyelinated (dim) segment;
       above, a dotted crescent moon with stars and drifting z's. */
    msSleep() {
      const o = Obj(), y0 = -0.62, start = o.pts.length;
      o.tube(-1.2, 1.2, 0.07, 10, 6, C.sand, 0.3);
      [-0.87, -0.29, 0.29, 0.87].forEach((c, i) => o.tube(c - 0.23, c + 0.23, 0.24, 5, 12, i === 1 ? C.dim : C.sand, i === 1 ? 0.1 : 0.4));
      for (let i = start; i < o.pts.length; i++) o.pts[i].p[1] += y0;
      // night above the axon: a dotted crescent moon, a few twinkling stars and drifting z's
      const mc = [-0.2, 0.42, 0], MR = 0.36, ic = [mc[0] + 0.17, mc[1] + 0.1], IR = 0.31;
      const inside = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 < r * r;
      const rim = [];
      for (let i = 0; i < 64; i++) { const th = (i / 64) * TAU, x = mc[0] + Math.cos(th) * MR, y = mc[1] + Math.sin(th) * MR; if (!inside(x, y, ic[0], ic[1], IR)) rim.push(o.pt([x, y, 0], C.csf, 1.4, 0.95)); }
      for (let i = 0; i < 64; i++) { const th = (i / 64) * TAU, x = ic[0] + Math.cos(th) * IR, y = ic[1] + Math.sin(th) * IR; if (inside(x, y, mc[0], mc[1], MR)) rim.push(o.pt([x, y, 0], C.csf, 1.2, 0.8)); }
      for (let i = 0; i < 90; i++) { const x = mc[0] + (R() - 0.5) * 2 * MR, y = mc[1] + (R() - 0.5) * 2 * MR; if (inside(x, y, mc[0], mc[1], MR) && !inside(x, y, ic[0], ic[1], IR + 0.02)) o.pt([x, y, (R() - 0.5) * 0.06], C.csf, 0.9, 0.5); }
      const stars = [[0.55, 0.85], [0.95, 0.5], [-0.85, 0.7], [0.3, 0.15], [-1.0, 0.25], [0.75, 0.95]].map(([x, y]) => o.pt([x, y, -0.1], C.sand, 1.4, 0.6));
      const zs = [0, 1, 2].map((i) => o.text([0, 0, 0], "z", C.sand, 0, 13 + i * 4));
      // the impulse: jumps node to node, slows through the demyelinated segment
      const nodes = [-1.2, -0.58, 0, 0.58, 1.2];
      const spark = o.pt([0, y0, 0], C.tan, 5, 1), halo = o.pt([0, y0, 0], C.tan, 11, 0.25);
      o.update = (t) => {
        const q = (t * 0.45) % 1, sg = Math.floor(q * 4), sf = (q * 4) % 1;
        const prog = sg === 1 ? sf : ease(sf * 2.2), sx = nodes[sg] + (nodes[sg + 1] - nodes[sg]) * prog;
        o.pts[spark].p = [sx, y0, 0]; o.pts[halo].p = [sx, y0, 0]; o.pts[spark].r = sg === 1 ? 3 : 5;
        stars.forEach((id, i) => { o.pts[id].a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1)); });
        zs.forEach((z, i) => { const k = (t * 0.2 + i / 3) % 1; z.p = [0.25 + k * 0.6, 0.45 + k * 0.6, 0.1]; z.a = Math.sin(k * Math.PI) * 0.9; });
      };
      o.still = true;
      return o;
    },

    /* Aneurysmal SAH and tranexamic acid: blood leaks from a ruptured sac; TXA stabilises the
       fibrin mesh over the rupture and the leak stops. */
    aneurysm() {
      const o = Obj();
      o.tube(-1.5, 1.5, 0.26, 10, 12, C.blood, 0.45);
      const sac = o.ball(0.05, 0.55, 0, 0.36, 70, C.blood, 0.55, 1.1);
      sac.forEach((id, i) => { if (i % 2 === 0) o.ln(id, sac[(i + 7) % sac.length], C.blood, 0.2); });
      const leak = []; for (let i = 0; i < 18; i++) leak.push({ id: o.pt([0, 0, 0], C.blood, 1.8, 0), ph: R(), dx: (R() - 0.5) * 0.9, dz: (R() - 0.5) * 0.6 });
      const mesh = [], mpts = [];
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; mpts.push(o.pt([0.05 + Math.cos(a) * 0.2, 0.9 + Math.sin(a * 2) * 0.03, Math.sin(a) * 0.2], C.tan, 1.4, 0)); }
      for (let i = 0; i < 14; i++) for (const j of [3, 6]) mesh.push(o.ln(mpts[i], mpts[(i + j) % 14], C.tan, 0, 1.3));
      o.update = (t) => {
        const k = (t / 7) % 1, seal = ease((k - 0.45) / 0.25) * (1 - ease((k - 0.92) / 0.08));
        leak.forEach((l) => { const q = (t * 0.5 + l.ph) % 1; const P = o.pts[l.id]; P.p = [0.05 + l.dx * q, 0.9 + q * 0.9, l.dz * q]; P.a = (1 - q) * (1 - seal) * 0.9; });
        mpts.forEach((id) => { o.pts[id].a = seal; }); mesh.forEach((li) => { o.lines[li].a = 0.8 * seal; });
      };
      return o;
    },

    /* An omega-3 fatty acid (DHA-like): ball and stick; double bonds in tangerine, carboxyl oxygens in red. */
    omega() {
      const o = Obj(), ids = [];
      for (let i = 0; i < 20; i++) ids.push(o.pt([-1.5 + i * 0.16, (i % 2 ? 0.13 : -0.13), Math.sin(i * 0.5) * 0.5], C.sand, 3, 1));
      for (let i = 0; i < 19; i++) o.ln(ids[i], ids[i + 1], C.sand, 0.7, 1.6);
      [2, 5, 8, 11, 14, 17].forEach((i) => { o.pts[ids[i]].c = C.tan; o.pts[ids[i + 1]].c = C.tan; const a = o.pt([o.pts[ids[i]].p[0] + 0.04, o.pts[ids[i]].p[1] + 0.07, o.pts[ids[i]].p[2] + 0.07], C.tan, 0.1), b = o.pt([o.pts[ids[i + 1]].p[0] + 0.04, o.pts[ids[i + 1]].p[1] + 0.07, o.pts[ids[i + 1]].p[2] + 0.07], C.tan, 0.1); o.ln(a, b, C.tan, 0.9, 1.6); });
      const o1 = o.pt([1.66, 0.3, 0.3], C.blood, 3.6), o2 = o.pt([1.7, -0.3, 0.25], C.blood, 3.6);
      o.ln(ids[19], o1, C.sand, 0.7, 1.6); o.ln(ids[19], o2, C.sand, 0.7, 1.6);
      o.update = () => {};
      return o;
    },

    /* Multiple sclerosis and vitamin D: a myelinated axon; the impulse jumps node to node
       and stalls where the myelin is damaged. */
    myelin() {
      const o = Obj();
      const ax = o.tube(-1.6, 1.6, 0.09, 12, 6, C.sand, 0.35);
      const centres = [-1.2, -0.4, 0.4, 1.2];
      centres.forEach((c, i) => o.tube(c - 0.33, c + 0.33, 0.32, 5, 14, i === 2 ? C.dim : C.sand, i === 2 ? 0.12 : 0.45));
      const nodes = [-1.6, -0.8, 0, 0.8, 1.6];
      const spark = o.pt([0, 0, 0], C.tan, 5, 1), halo = o.pt([0, 0, 0], C.tan, 11, 0.25);
      // a small sun above: vitamin D. A soft glowing disc with short, separate rays (drawn in render).
      o.sun = { p: [0, 0.92, 0], r: 0.13 };
      o.update = (t) => {
        const k = (t * 0.45) % 1, seg = Math.floor(k * 4), f = (k * 4) % 1;
        // fast jump between nodes, slow crawl through the damaged (dim) segment 2
        const prog = seg === 2 ? f : ease(f * 2.2);
        const x = nodes[seg] + (nodes[seg + 1] - nodes[seg]) * prog;
        o.pts[spark].p = [x, 0, 0]; o.pts[halo].p = [x, 0, 0];
        o.pts[spark].r = seg === 2 ? 3 : 5;
      };
      return o;
    },

    /* MS fatigue: a neuron fires, but each wave of signal grows weaker before it recovers. */
    neuron() {
      const o = Obj(), tips = [];
      const soma = o.pt([0, 0, 0], C.sand, 7, 1);
      const segs = [];
      function branch(from, dir, len, depth) {
        const p = o.pts[from].p, q = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len];
        const id = o.pt(q, C.sand, depth ? 1 : 1.8, 0.8); segs.push([from, id]); o.ln(from, id, C.sand, 0.45, 1.2);
        if (!depth) { tips.push(id); return; }
        for (let k = 0; k < 2; k++) { const nd = [dir[0] + (R() - 0.5), dir[1] + (R() - 0.5), dir[2] + (R() - 0.5)]; const m = Math.hypot(...nd); branch(id, nd.map((v) => v / m), len * 0.66, depth - 1); }
      }
      for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; branch(soma, [Math.cos(a), Math.sin(a) * 0.7, Math.sin(a) * 0.6], 0.6, 2); }
      const pulses = segs.map(([a, b]) => ({ a, b, id: o.pt([0, 0, 0], C.tan, 2.4, 0) }));
      o.update = (t) => {
        const cyc = t % 6, wave = Math.floor(cyc / 1.5), k = (cyc % 1.5) / 1.5, strength = [1, 0.6, 0.3, 0.12][wave];
        o.pts[soma].c = C.tan; o.pts[soma].a = 0.4 + 0.6 * strength;
        pulses.forEach((P) => { const A = o.pts[P.a].p, B = o.pts[P.b].p, depth = Math.hypot(...A) / 1.4, q = clamp01(k * 1.6 - depth); o.pts[P.id].p = [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, A[2] + (B[2] - A[2]) * q]; o.pts[P.id].a = strength * (q > 0 && q < 1 ? 1 : 0); });
      };
      return o;
    },

    /* The correlation assumption: the same baseline and follow-up points under r = 0.2 and r = 0.9. */
    correlation() {
      const o = Obj(), pts = [];
      for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 2.2, n = (R() - 0.5) * 2, z = (R() - 0.5) * 0.4; pts.push({ id: o.pt([x, 0, z], C.sand, 1.8, 0.9), x, n, z }); }
      const a0 = o.pt([-1.3, -1.15, 0], C.dim, 0.1), a1 = o.pt([1.3, -1.15, 0], C.dim, 0.1), a2 = o.pt([-1.3, 1.15, 0], C.dim, 0.1);
      o.ln(a0, a1, C.dim, 0.6); o.ln(a0, a2, C.dim, 0.6);
      const l0 = o.pt([0, 0, 0], C.tan, 0.1), l1 = o.pt([0, 0, 0], C.tan, 0.1); o.ln(l0, l1, C.tan, 0.95, 1.8);
      const label = o.text([0.2, 1.05, 0], "r", C.tan, 1, 15);
      o.still = true;
      o.update = (t) => {
        const k = (Math.sin(t * 0.7) + 1) / 2, r = 0.2 + 0.7 * ease(k), noise = Math.sqrt(1 - r * r);
        pts.forEach((p) => { o.pts[p.id].p = [p.x, (p.x * r + p.n * noise * 0.55) * 0.9, p.z]; });
        o.pts[l0].p = [-1.2, -1.2 * r * 0.9, 0]; o.pts[l1].p = [1.2, 1.2 * r * 0.9, 0];
        label.s = "r = " + r.toFixed(1);
      };
      return o;
    },

    /* Bullous pemphigoid: autoantibodies at the skin's basement membrane lift tense blisters. */
    blister() {
      const o = Obj(), n = 13, grid = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -1.3 + (i / (n - 1)) * 2.6, z = -1.3 + (j / (n - 1)) * 2.6; grid.push({ id: o.pt([x, -0.3, z], C.sand, 0.9, 0.7), x, z }); }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = i * n + j; if (i < n - 1) o.ln(grid[k].id, grid[k + n].id, C.sand, 0.3); if (j < n - 1) o.ln(grid[k].id, grid[k + 1].id, C.sand, 0.3); }
      const domes = [[-0.4, -0.3, 0.45, 0], [0.55, 0.35, 0.36, 0.33], [0.05, 0.8, 0.26, 0.66]];
      const abs = domes.map(([x, z]) => [0, 1, 2].map((q) => o.pt([x + (q - 1) * 0.12, -0.42, z + (q % 2) * 0.08], C.tan, 2, 1)));
      o.update = (t) => {
        const hs = domes.map(([, , r, ph]) => { const k = (t * 0.18 + ph) % 1; return r * Math.sin(k * Math.PI) * 1.15; });
        grid.forEach((g) => {
          let h = 0, hot = false;
          domes.forEach(([bx, bz, br], i) => { const d = Math.hypot(g.x - bx, g.z - bz); if (d < br) { const v = Math.sqrt(br * br - d * d) / br * hs[i]; if (v > h) { h = v; hot = v > 0.08; } } });
          const P = o.pts[g.id]; P.p = [g.x, -0.3 + h, g.z]; P.c = hot ? C.tan : C.sand;
        });
      };
      return o;
    },

    /* Why neurology, "minutes": mechanical thrombectomy pulls a clot out of a blocked artery. */
    thrombectomy() {
      const o = Obj();
      o.tube(-1.6, 1.6, 0.3, 11, 12, C.blood, 0.4);
      const clot = o.ball(0, 0, 0, 0.2, 40, C.blood, 1, 1.9, 0.5);
      const cat = [o.pt([0, 0, 0], C.tan, 0.1), o.pt([0, 0, 0], C.tan, 2.4)]; o.ln(cat[0], cat[1], C.tan, 0.95, 2.2);
      const flow = []; for (let i = 0; i < 18; i++) flow.push({ id: o.pt([0, 0, 0], C.blood, 1.6, 0), x: -1.6 + R() * 3.2, a: R() * TAU, r: R() * 0.2 });
      const base = clot.map((id) => o.pts[id].p.slice());
      o.update = (t, dt) => {
        const k = (t / 6) % 1, inn = ease(k / 0.3), out = ease((k - 0.4) / 0.35);
        const tip = -1.6 + (0.2 + 1.6) * inn - (2.4) * out;
        o.pts[cat[0]].p = [-1.9, 0, 0]; o.pts[cat[1]].p = [Math.max(-1.9, tip), 0, 0];
        const cx = out > 0 ? tip - 0.15 : 0;
        clot.forEach((id, i) => { const b = base[i]; o.pts[id].p = [b[0] + cx, b[1], b[2]]; o.pts[id].a = cx < -1.6 ? 0 : 1; });
        const open = out > 0.5;
        flow.forEach((f) => { f.x += dt * (open ? 0.9 : 0.15); if (f.x > 1.6 || (!open && f.x > -0.25)) f.x = -1.6; const P = o.pts[f.id]; P.p = [f.x, Math.cos(f.a) * f.r, Math.sin(f.a) * f.r]; P.a = open ? 0.85 : 0.5; });
      };
      return o;
    },

    /* Why neurology, "years": a slow, steady neuron, the long relationship. */
    years() {
      const o = MAKE.neuron();
      const up = o.update;
      o.update = (t) => { up(1.0 + (t % 1.5) * 0.6); };
      return o;
    }
  };

  const objs = [];
  function mount(canvas) {
    const kind = canvas.dataset.obj; if (!MAKE[kind]) return;
    seed = 11 + kind.length * 7;
    const o = Object.assign(MAKE[kind](), { canvas, ctx: canvas.getContext("2d"), rx: -0.32, ry: 0.5, vis: false, drag: null, t: 0 });
    o.big = canvas.classList.contains("obj3d--big");
    if (o.still) o.rx = -0.06;
    canvas.addEventListener("pointerdown", (e) => { o.drag = { x: e.clientX, y: e.clientY, rx: o.rx, ry: o.ry }; canvas.setPointerCapture(e.pointerId); e.stopPropagation(); });
    canvas.addEventListener("pointermove", (e) => { if (o.drag) { o.ry = o.drag.ry + (e.clientX - o.drag.x) * 0.012; o.rx = Math.max(-1.2, Math.min(1.2, o.drag.rx + (e.clientY - o.drag.y) * 0.012)); } });
    canvas.addEventListener("pointerup", () => { o.drag = null; });
    io.observe(canvas);
    objs.push(o);
    o.update(2, 0.016); draw(o, 0);
  }

  function draw(o, dt) {
    const c = o.canvas, r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    const ctx = o.ctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, r.width, r.height);
    if (!reduce) { o.t += dt; if (!o.drag) { if (o.still) o.ry = 0.25 * Math.sin(o.t * 0.4); else o.ry += dt * 0.35; } o.update(o.t, dt); }
    const cy = Math.cos(o.ry), sy = Math.sin(o.ry), cx = Math.cos(o.rx), sx = Math.sin(o.rx);
    const S = Math.min(r.width, r.height) * 0.3, W2 = r.width / 2, H2 = r.height / 2, k = o.big ? 1.6 : Math.max(0.7, r.width / 110);
    const proj = (p) => {
      const x = p[0] * cy - p[2] * sy, z0 = p[0] * sy + p[2] * cy, y = p[1];
      const y2 = y * cx - z0 * sx, z = y * sx + z0 * cx, f = 3.2 / (3.2 + z);
      return [W2 + x * S * f, H2 - y2 * S * f, z, f];
    };
    const Q = o.pts.map((pt) => proj(pt.p));
    const fog = (z) => 0.45 + 0.55 * (1 - (z + 1.6) / 3.2);
    for (const L of o.lines) {
      if (L.a <= 0.01) continue;
      const a = Q[L.i], b = Q[L.j], al = L.a * fog((a[2] + b[2]) / 2) * Math.min(o.pts[L.i].a, o.pts[L.j].a, 1) ** 0.3;
      ctx.strokeStyle = `rgba(${L.c.join(",")},${al.toFixed(3)})`; ctx.lineWidth = L.w * (o.big ? 1.3 : 0.9);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    const order = Q.map((q, i) => i).sort((i, j) => Q[j][2] - Q[i][2]);
    for (const i of order) {
      const P = o.pts[i], q = Q[i]; if (P.a <= 0.01 || P.r <= 0.05) continue;
      const rad = P.r * q[3] * k * 0.9, al = P.a * fog(q[2]);
      if (rad > 2.6) { // shaded sphere for big atoms and sparks
        const g = ctx.createRadialGradient(q[0] - rad * 0.35, q[1] - rad * 0.35, rad * 0.1, q[0], q[1], rad);
        g.addColorStop(0, `rgba(255, 244, 248,${al})`); g.addColorStop(0.35, `rgba(${P.c.join(",")},${al})`); g.addColorStop(1, `rgba(${P.c.map((v) => v * 0.45 | 0).join(",")},${al})`);
        ctx.fillStyle = g;
      } else ctx.fillStyle = `rgba(${P.c.join(",")},${al.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(q[0], q[1], rad, 0, TAU); ctx.fill();
    }
    if (o.sun) { // vitamin D sun: warm glow, solid disc, short rays with a gap, turning slowly
      const q = proj(o.sun.p), rad = o.sun.r * S * q[3];
      const halo = ctx.createRadialGradient(q[0], q[1], rad * 0.6, q[0], q[1], rad * 2.6);
      halo.addColorStop(0, "rgba(255,196,110,0.28)"); halo.addColorStop(1, "rgba(255,196,110,0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(q[0], q[1], rad * 2.6, 0, TAU); ctx.fill();
      const g = ctx.createRadialGradient(q[0] - rad * 0.3, q[1] - rad * 0.3, rad * 0.1, q[0], q[1], rad);
      g.addColorStop(0, "rgba(255,240,205,0.98)"); g.addColorStop(1, "rgba(255,180,90,0.95)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], rad, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(255,196,110,0.75)"; ctx.lineWidth = Math.max(1, rad * 0.16); ctx.lineCap = "round";
      const rot = o.t * 0.15;
      for (let i = 0; i < 12; i++) {
        const th = rot + (i / 12) * TAU, r0 = rad * 1.45, r1 = rad * (i % 2 ? 1.8 : 2.05);
        ctx.beginPath(); ctx.moveTo(q[0] + Math.cos(th) * r0, q[1] + Math.sin(th) * r0); ctx.lineTo(q[0] + Math.cos(th) * r1, q[1] + Math.sin(th) * r1); ctx.stroke();
      }
      ctx.lineCap = "butt";
    }
    if (o.moon) { // crescent: a lit disc with a navy disc cut out of it
      const q = proj(o.moon.p), rad = o.moon.r * S * q[3];
      ctx.fillStyle = "rgba(255, 79, 128,0.95)"; ctx.beginPath(); ctx.arc(q[0], q[1], rad, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(q[0] + rad * 0.45, q[1] - rad * 0.25, rad * 0.9, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = "source-over";
    }
    for (const T of o.texts) {
      if (T.a <= 0.01) continue;
      const q = proj(T.p); ctx.fillStyle = `rgba(${T.c.join(",")},${T.a})`;
      ctx.font = `${Math.round(T.size * (o.big ? 1.6 : r.width / 110))}px "Geist Mono", monospace`; ctx.fillText(T.s, q[0], q[1]);
    }
  }

  const io = new IntersectionObserver((es) => es.forEach((e) => { const o = objs.find((x) => x.canvas === e.target); if (o) o.vis = e.isIntersecting; }));
  let last = performance.now();
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    for (const o of objs) if (o.vis && o.canvas.isConnected) draw(o, dt);
    requestAnimationFrame(loop);
  }
  window.mountObjects = function (root) {
    for (let i = objs.length - 1; i >= 0; i--) if (!objs[i].canvas.isConnected) { io.unobserve(objs[i].canvas); objs.splice(i, 1); }
    (root || document).querySelectorAll("canvas[data-obj]:not([data-mounted])").forEach((c) => { c.dataset.mounted = "1"; mount(c); });
  };
  if (!reduce) requestAnimationFrame(loop);
  else setInterval(() => objs.forEach((o) => o.vis && draw(o, 0)), 500);
})();
