/* Home backdrop: a living neural network behind the glass brain.
   Neurons drift and connect to near neighbours; they fire on their own now and then, and spikes travel
   along the axons. The pointer is a stimulating electrode: neurons near it depolarise and fire.
   The network and the brain are wired together: spikes that reach the brain light up its cortex,
   and a click on the brain sends a burst back out into the network. */
(function () {
  const canvas = document.getElementById("netbg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BONE = "246,206,120", PINK = "255,214,110"; // warm, amber-gold neurons; firing turns them bright gold
  let W = 0, H = 0, DPR = 1, nodes = [], spikes = [], LINK = 140, wide = true;
  const ptr = { x: -9999, y: -9999, on: false };
  let running = false, raf = 0, last = 0, inView = false;
  const rand = (a, b) => a + Math.random() * (b - a);
  const brain = () => (window.__brainArea ? window.__brainArea() : { x: W * 0.69, y: H * 0.5, r: 0 });
  // The brain keeps a clear field: no neurons behind it, a soft fade at its edge.
  let B = { x: 0, y: 0, r: 0 };
  const edge = (x, y) => (B.r ? Math.hypot((x - B.x) / (B.r * 1.12), (y - B.y) / (B.r * 0.9)) : 9);
  const hole = (x, y) => Math.min(1, Math.max(0, (edge(x, y) - 1) / 0.22));

  function build() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height; wide = W > 860;
    DPR = Math.min(devicePixelRatio || 1, 1.25); // a soft backdrop: no need for full retina cost
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    LINK = wide ? 150 : 110;
    const count = Math.max(46, Math.min(120, Math.round((W * H) / 11500)));
    nodes = []; B = brain();
    for (let i = 0; i < count; i++) {
      // denser around the brain, sparse behind the words
      const x = wide ? Math.pow(Math.random(), 0.62) * W : rand(0, W);
      const rot = rand(0, 6.283), den = [];
      // a few tapering dendrites, some forked; the apical one is longer, like a pyramidal cell
      const nd = 3 + ((Math.random() * 3) | 0);
      for (let k = 0; k < nd; k++) {
        let a = rot + (k === 0 ? 0 : rand(1.4, 4.9)), L = k === 0 ? rand(16, 26) : rand(7, 14), px = 0, py = 0; const seg = [[0, 0]];
        for (let m = 0; m < 3; m++) { a += rand(-0.35, 0.35); px += Math.cos(a) * L / 3; py += Math.sin(a) * L / 3; seg.push([px, py]); }
        den.push(seg);
        if (Math.random() < 0.6) { const f = seg[2], b = a + rand(0.5, 0.9) * (Math.random() < 0.5 ? -1 : 1); den.push([[f[0], f[1]], [f[0] + Math.cos(b) * L * 0.35, f[1] + Math.sin(b) * L * 0.35]]); }
      }
      let y = rand(0, H), px = x;
      for (let t = 0; t < 12 && edge(px, y) < 1.15; t++) { px = wide ? Math.pow(Math.random(), 0.62) * W : rand(0, W); y = rand(0, H); }
      nodes.push({ x: px, y, vx: rand(-0.06, 0.06), vy: rand(-0.06, 0.06), v: rand(0, 0.7), glow: 0, refr: 0, r: rand(1.6, 2.8), rot, den });
    }
    spikes = [];
    if (reduce) { for (let i = 0; i < 8; i++) nodes[(Math.random() * nodes.length) | 0].glow = 0.7; draw(); }
  }
  // how loud a point may be: quiet behind the text column, full strength elsewhere
  const calm = (x, y) => (wide ? Math.min(1, 0.35 + Math.max(0, (x - W * 0.08) / (W * 0.5)) * 0.65) : (y < H * 0.5 ? 1 : 0.4));

  function fire(i, strength) {
    const n = nodes[i]; if (n.refr > 0) return;
    n.glow = 1; n.v = 0; n.refr = 0.9;
    for (let j = 0; j < nodes.length; j++) {
      if (j === i || spikes.length > 220) continue;
      const b = nodes[j], dx = n.x - b.x, dy = n.y - b.y;
      if (dx * dx + dy * dy < LINK * LINK && Math.random() < strength) spikes.push({ a: i, b: j, t: 0, sp: rand(0.9, 1.5) });
    }
  }
  window.__netBurst = (x, y) => nodes.forEach((n, i) => { const dx = n.x - x, dy = n.y - y; if (dx * dx + dy * dy < 200 * 200) setTimeout(() => fire(i, 0.7), Math.hypot(dx, dy) * 2); });

  let avalanche = 2;
  function step(dt) {
    B = brain();
    // every few seconds a small cascade starts somewhere on its own
    avalanche -= dt; if (avalanche <= 0 && nodes.length) { avalanche = rand(2.2, 4.2); fire((Math.random() * nodes.length) | 0, 0.75); }
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx * dt * 60; n.y += n.vy * dt * 60;
      if (n.x < -20) n.x = W + 20; else if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; else if (n.y > H + 20) n.y = -20;
      { const e = edge(n.x, n.y); if (e < 1.15) { const dx = n.x - B.x, dy = n.y - B.y, d = Math.hypot(dx, dy) || 1, k = (1.15 - e) * 1.6; n.x += (dx / d) * k; n.y += (dy / d) * k; } }
      n.glow = Math.max(0, n.glow - dt * 1.3); n.refr = Math.max(0, n.refr - dt); n.v = Math.max(0, n.v - dt * 0.25);
      if (ptr.on) {
        const dx = ptr.x - n.x, dy = ptr.y - n.y, d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) { const d = Math.sqrt(d2) || 1; n.x += (dx / d) * 0.22; n.y += (dy / d) * 0.22; n.v += dt * (1.9 - d / 90); }
      }
      if (Math.random() < dt * 0.09) n.v += 0.55;
      if (n.v >= 1) fire(i, 0.5);
    }
    for (let k = spikes.length - 1; k >= 0; k--) {
      const s = spikes[k]; s.t += dt * s.sp * 1.5;
      if (s.t >= 1) {
        const tg = nodes[s.b]; tg.v += 0.5; if (tg.v >= 1) fire(s.b, 0.4);
        if (edge(tg.x, tg.y) < 1.35 && window.__brainPing) window.__brainPing(tg.x, tg.y);
        spikes.splice(k, 1);
      }
    }
  }

  const bend = (i, j) => (((i * 31 + j * 17) % 9) - 4) * 0.09;
  function ctrl(a, b, k) { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; return [mx - (b.y - a.y) * k, my + (b.x - a.x) * k]; }
  function qpt(a, c, b, t) { const u = 1 - t; return [u * u * a.x + 2 * u * t * c[0] + t * t * b.x, u * u * a.y + 2 * u * t * c[1] + t * t * b.y]; }
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 > LINK * LINK) continue;
        const c2 = ctrl(a, b, bend(i, j)), f = 1 - Math.sqrt(d2) / LINK, g = Math.max(a.glow, b.glow), c = calm((a.x + b.x) / 2, (a.y + b.y) / 2) * Math.min(hole(a.x, a.y), hole(b.x, b.y), hole(c2[0], c2[1]), hole((a.x + b.x) / 2, (a.y + b.y) / 2));
        if (c < 0.02) continue;
        ctx.strokeStyle = g > 0.05 ? `rgba(${PINK},${((0.04 + f * 0.3 * g) * c).toFixed(3)})` : `rgba(${BONE},${(f * 0.13 * c).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c2[0], c2[1], b.x, b.y); ctx.stroke();
      }
    }
    ctx.lineWidth = 1.5;
    for (const s of spikes) {
      const a = nodes[s.a], b = nodes[s.b], i = Math.min(s.a, s.b), j = Math.max(s.a, s.b), cp = ctrl(nodes[i], nodes[j], bend(i, j));
      const at = (tt) => (s.a === i ? qpt(nodes[i], cp, nodes[j], tt) : qpt(nodes[i], cp, nodes[j], 1 - tt));
      const [x, y] = at(s.t), [x0, y0] = at(Math.max(0, s.t - 0.22)), [xm, ym] = at(Math.max(0, s.t - 0.11)), c = calm(x, y) * hole(x, y);
      if (c < 0.02) continue;
      ctx.strokeStyle = `rgba(${PINK},${(0.25 * c).toFixed(2)})`; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xm, ym); ctx.stroke();
      ctx.strokeStyle = `rgba(${PINK},${(0.85 * c).toFixed(2)})`; ctx.beginPath(); ctx.moveTo(xm, ym); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = `rgba(255,246,210,${(0.9 * c).toFixed(3)})`; ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    // dendrites, batched: resting ones in bone, active ones in pink
    const rest = new Path2D(), hot = new Path2D();
    for (const n of nodes) { if (hole(n.x, n.y) < 0.5) continue; const P = n.glow > 0.15 ? hot : rest; for (const d of n.den) { P.moveTo(n.x + d[0][0], n.y + d[0][1]); for (let k = 1; k < d.length; k++) P.lineTo(n.x + d[k][0], n.y + d[k][1]); } }
    ctx.lineWidth = 0.9; ctx.strokeStyle = `rgba(${BONE},0.24)`; ctx.stroke(rest);
    ctx.lineWidth = 1.1; ctx.strokeStyle = `rgba(${PINK},0.7)`; ctx.stroke(hot);
    for (const n of nodes) {
      const c = calm(n.x, n.y) * hole(n.x, n.y); if (c < 0.02) continue;
      if (n.glow > 0.02) { ctx.fillStyle = `rgba(${PINK},${(0.22 * n.glow * c).toFixed(3)})`; ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 10 * n.glow, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = n.glow > 0.02 ? `rgba(${PINK},${((0.5 + 0.5 * n.glow) * c).toFixed(3)})` : `rgba(${BONE},${(0.6 * c).toFixed(3)})`;
      // a small pyramidal cell body, pointing along its apical dendrite
      const r = n.r + n.glow * 1.2 + 0.8, ca = Math.cos(n.rot), sa = Math.sin(n.rot);
      ctx.beginPath(); ctx.moveTo(n.x + ca * r * 1.8, n.y + sa * r * 1.8);
      ctx.lineTo(n.x - ca * r + sa * r * 1.1, n.y - sa * r - ca * r * 1.1); ctx.lineTo(n.x - ca * r - sa * r * 1.1, n.y - sa * r + ca * r * 1.1); ctx.closePath(); ctx.fill();
    }
  }

  function loop(t) { const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; step(dt); draw(); if (running) raf = requestAnimationFrame(loop); }
  function start() { if (running || reduce || !inView) return; if (!W) build(); running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true; });
  hero.addEventListener("pointerleave", () => { ptr.on = false; });
  new IntersectionObserver((es) => { inView = es[0].isIntersecting; if (inView && !W) build(); inView ? start() : stop(); }).observe(hero);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  build();
})();
