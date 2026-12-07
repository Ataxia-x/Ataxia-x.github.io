/* Off duty: a one-page manga that inks itself as you scroll.
   The "camera" moves panel to panel like a reader's eye, each panel inks while it is in focus,
   and at the end the camera pulls back to show the finished page. */
(function () {
  const host = document.getElementById("mangaPage");
  if (!host) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PW = 1000, PH = 1400;

  // Panels, slanted like a real manga page
  const P = [
    { pts: "24,24 976,24 976,356 24,418" },        // 0 splash
    { pts: "24,442 540,404 506,704 24,722" },      // 1 lens close-up
    { pts: "24,746 504,728 482,984 24,984" },      // 2 the shot
    { pts: "566,402 976,368 976,984 508,984" },    // 3 the bird
    { pts: "24,1008 976,1008 976,1376 24,1376" }   // 4 the race
  ];
  P.forEach((p) => { const xy = p.pts.split(" ").map((s) => s.split(",").map(Number)); const xs = xy.map((a) => a[0]), ys = xy.map((a) => a[1]); p.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; });

  /* Impact frames, shōnen style: the panel cuts to black, tapered focus lines rush in on the subject,
     a white gash tears across and ink grit sprays out. No sound-effect lettering (user's call). Original art. */
  const BG = "#F4F5F1", INK = "#111";
  const lean = matchMedia("(max-width: 720px), (pointer: coarse)").matches;
  const FOCUS = { 1: [262, 566], 2: [262, 852], 3: [744, 556], 4: [452, 1192] };
  const GASH = { 1: -0.5, 2: 0.42, 3: -0.62, 4: 0.18 };
  const f1 = (v) => v.toFixed(1);
  // tapered wedges: thin at the focus, wide at the rim, like hand-ruled focus lines
  const wedges = (cx, cy, n, r1, r2, seed, col = BG) => { let s = ""; for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (((i * seed) % 13) - 6) * 0.006, w = 0.006 + ((i * 17 + seed) % 9) * 0.0024, ri = r1 * (0.78 + ((i * 29 + seed) % 8) * 0.07);
    s += `<path d="M${f1(cx + Math.cos(a) * ri)} ${f1(cy + Math.sin(a) * ri)}L${f1(cx + Math.cos(a - w) * r2)} ${f1(cy + Math.sin(a - w) * r2)}L${f1(cx + Math.cos(a + w) * r2)} ${f1(cy + Math.sin(a + w) * r2)}Z" fill="${col}"/>`;
  } return s; };
  // a sword-cut gash: a long leaf shape with a thin black core
  const gash = (cx, cy, len, th, ang) => { const c = Math.cos(ang), sn = Math.sin(ang), q = (t, o) => `${f1(cx + c * len * t - sn * o)} ${f1(cy + sn * len * t + c * o)}`;
    return `<path d="M${q(-1, 0)}L${q(-0.35, -th)}L${q(0.3, -th * 0.75)}L${q(1, 0)}L${q(0.3, th * 0.75)}L${q(-0.35, th)}Z" fill="${BG}"/><path d="M${q(-0.92, 0)}L${q(0.92, 0)}" stroke="${INK}" stroke-width="${f1(th * 0.22)}" stroke-linecap="round"/>`; };
  // ink grit sprayed outward from the hit
  const grit = (cx, cy, n, r, seed) => { let s = ""; for (let i = 0; i < n; i++) {
    const a = ((i * 137 + seed * 11) % 360) * Math.PI / 180, d = r * (0.42 + ((i * 13 + seed) % 10) * 0.07), rr = 1.6 + ((i * 7 + seed) % 6) * 0.9;
    s += `<circle cx="${f1(cx + Math.cos(a) * d)}" cy="${f1(cy + Math.sin(a) * d)}" r="${f1(rr)}" fill="${BG}"/>`;
  } return s; };
  const kit = `style="transform-box:fill-box;transform-origin:center"`;
  const impactFrames = P.slice(1).map((p, j) => {
    const i = j + 1, b = p.box, w = b[2] - b[0], h = b[3] - b[1], R = Math.hypot(w, h), [fx, fy] = FOCUS[i];
    const hole = Math.min(w, h) * 0.17;
    return `<g class="impact" data-i="${i}" clip-path="url(#cp${i})" opacity="0" style="display:none" aria-hidden="true">
      <rect x="${b[0]}" y="${b[1]}" width="${w}" height="${h}" fill="${INK}"/>
      <g class="imp-lines" ${kit}>${wedges(fx, fy, lean ? 46 : 84, hole * 1.05, R * 1.3, i * 31 + 7)}</g>
      <circle class="imp-hole" ${kit} cx="${fx}" cy="${fy}" r="${f1(hole)}" fill="${BG}"/>
      <circle class="imp-hole" ${kit} cx="${fx}" cy="${fy}" r="${f1(hole * 0.62)}" fill="none" stroke="${INK}" stroke-width="5"/>
      <g class="imp-grit" ${kit}>${grit(fx, fy, lean ? 16 : 30, Math.min(w, h) * 0.55, i)}</g>
      <g class="imp-gash" ${kit}>${gash(fx, fy, R * 0.62, Math.min(w, h) * 0.05, GASH[i])}</g>
    </g>`;
  }).join("");

  /* ---------- Seinen-style drawing kit (original art) ----------
     Heavy solid blacks, ruled hatching and tapered brush shapes instead of round cartoon outlines.
     Hatching is one path per layer, so it inks in a single sweep and costs one element. */
  let hz = 5; const hj = () => ((hz = (hz * 16807) % 2147483647) / 2147483647) - 0.5;
  const seg = (px, py, dx, dy, b) => { let t0 = -1e5, t1 = 1e5; const lim = (p, d, lo, hi) => { if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) t1 = -1e6; return; } let a = (lo - p) / d, z = (hi - p) / d; if (a > z) [a, z] = [z, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, z); }; lim(px, dx, b[0], b[2]); lim(py, dy, b[1], b[3]); return t1 > t0 ? [t0, t1] : null; };
  const hatch = (x0, y0, x1, y1, deg, gap, cls = "ink hair") => { const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + gap; let d = "";
    for (let o = -R; o <= R; o += gap) { const oo = o + hj() * gap * 0.35, px = cx - sn * oo, py = cy + c * oo, t = seg(px, py, c, sn, [x0, y0, x1, y1]); if (!t) continue; const ta = t[0] + Math.abs(hj()) * gap * 1.6, tb = t[1] - Math.abs(hj()) * gap * 1.6; if (tb - ta < 4) continue;
      d += `M${f1(px + c * ta)} ${f1(py + sn * ta)}L${f1(px + c * tb)} ${f1(py + sn * tb)}`; }
    return d ? `<path class="${cls}" d="${d}"/>` : ""; };
  // a tapered brush stroke along a polyline (thin, swelling, thin)
  const brush = (pts, w, cls = "fill") => { const n = pts.length, L = [], Rr = []; pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], m = Math.hypot(dx, dy) || 1, t = i / (n - 1), hw = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.55); L.push(`${f1(p[0] - dy / m * hw)} ${f1(p[1] + dx / m * hw)}`); Rr.unshift(`${f1(p[0] + dy / m * hw)} ${f1(p[1] - dx / m * hw)}`); }); return `<path class="${cls}" d="M${L.join("L")}L${Rr.join("L")}Z"/>`; };
  // one feather or blade: a leaf from base to tip, width w
  const leaf = (bx, by, deg, len, w) => { const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), nx = -sn * w / 2, ny = c * w / 2, tx = bx + c * len, ty = by + sn * len, mx = bx + c * len * 0.55, my = by + sn * len * 0.55;
    return { d: `M${f1(bx + nx)} ${f1(by + ny)}Q${f1(mx + nx * 1.5)} ${f1(my + ny * 1.5)} ${f1(tx)} ${f1(ty)}Q${f1(mx - nx * 1.2)} ${f1(my - ny * 1.2)} ${f1(bx - nx)} ${f1(by - ny)}Z`, shaft: `M${f1(bx + c * len * 0.12)} ${f1(by + sn * len * 0.12)}L${f1(bx + c * len * 0.8)} ${f1(by + sn * len * 0.8)}`, tip: [tx, ty] }; };
  const cap = (x, y, w, t) => `<g class="box"><rect x="${x}" y="${y}" width="${w}" height="46"/><text x="${x + 16}" y="${y + 30}">${t}</text></g>`;

  // 0 · splash: a night skyline under a hatched sky and a full moon
  let sky = "", ants = "", wins = "", tanks = "";
  { let x = 20, k = 0, d = "M20 440";
    while (x < 990) { const w = 40 + (k * 37) % 58, yb = 418 - (x - 24) * 0.065, top = x < 610 ? 236 + (k * 29) % 34 : yb - 70 - (k * 41) % 96;
      d += `L${x} ${top}L${x + w} ${top}`;
      if (x > 610) for (let wy = top + 16; wy < yb - 14; wy += 20) for (let wx = x + 8; wx < x + w - 10; wx += 14) if (((wx * 7 + wy * 3 + k) % 9) === 0) wins += `<rect class="paper" x="${wx}" y="${wy}" width="5" height="9"/>`;
      if (k % 3 === 1) ants += `<path class="ink" d="M${x + w / 2} ${top}L${x + w / 2} ${top - 44}M${x + w / 2 - 12} ${top - 28}L${x + w / 2 + 12} ${top - 28}M${x + w / 2 - 7} ${top - 38}L${x + w / 2 + 7} ${top - 38}"/>`;
      if (k % 4 === 2) tanks += `<path class="fill" d="M${x + 8} ${top}L${x + 8} ${top - 24}L${x + 19} ${top - 32}L${x + 30} ${top - 24}L${x + 30} ${top}Z"/>`;
      x += w; k++; }
    sky = d + "L990 440Z"; }

  // 1 · lens: knurled grip ticks
  let knurl = ""; for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2; knurl += `M${f1(262 + Math.cos(a) * 208)} ${f1(566 + Math.sin(a) * 208)}L${f1(262 + Math.cos(a) * 220)} ${f1(566 + Math.sin(a) * 220)}`; }

  // 3 · an Asian koel (male: glossy black, red eye) in flight, wings breaking out of the panel
  const koel = (() => { let out = "", sh = "";
    const fan = (px, py, a0, a1, n, l0, l1, w) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), f = leaf(px + t * 8, py - t * 6, a0 + (a1 - a0) * t, l0 + (l1 - l0) * Math.pow(t, 0.8), w); out += `<path class="ink thin" d="${f.d}"/><path class="fill" d="${f.d}"/>`; sh += f.shaft; } };
    fan(772, 494, -84, -38, 7, 150, 92, 18);          // far wing
    fan(726, 498, -170, -97, 12, 116, 236, 22);       // near wing, up through the border
    for (let i = 0; i < 4; i++) { const f = leaf(652, 538 + i * 3, 148 + i * 5, 150 - i * 14, 20); out += `<path class="ink thin" d="${f.d}"/><path class="fill" d="${f.d}"/>`; sh += f.shaft; } // long tail
    const body = "M832 508 C806 478 742 480 700 498 C668 512 642 528 616 548 C650 556 704 552 760 542 C792 536 818 528 832 508 Z";
    const cov = "M690 506 C700 452 722 420 760 402 C774 440 776 474 766 500 Z";
    out += `<path class="ink thick" d="${body}"/><path class="fill" d="${body}"/><path class="fill" d="${cov}"/><circle class="fill" cx="814" cy="500" r="21"/>`;
    out += `<path class="paper" d="M830 494 Q852 496 864 506 Q848 512 832 510 Z"/><path class="ink thin" d="M830 494 Q852 496 864 506 Q848 512 832 510"/>`;
    out += `<circle class="fill eye" cx="816" cy="495" r="4.2"/>`;
    out += `<path class="ink w hair" d="${sh}M700 502 Q740 490 790 494M690 520 Q730 510 770 514"/>`;
    return out; })();

  // 4 · F1: a low, modern car in side profile, with speed lines tearing past
  let speed = ""; for (let i = 0; i < (lean ? 34 : 56); i++) { const y = 1016 + ((i * 89) % 352), L = 160 + ((i * 131) % 520), w = 0.6 + ((i * 7) % 5) * 0.5; speed += `<path d="M16 ${f1(y - w)}L16 ${f1(y + w)}L${16 + L} ${y}Z"/>`; }
  const carBody = "M710 124 L648 116 L604 108 L540 98 L474 92 L446 76 L414 70 L386 46 L354 42 L330 60 L240 74 L170 86 L126 94 L118 124 L648 130 L712 134 Z";

  const svg = `
  <svg viewBox="0 0 ${PW} ${PH}" role="img" aria-label="Manga page: off duty, photography, birdwatching and Formula 1">
    <defs>
      <filter id="inkWobble"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>
      <filter id="mangaTone" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer><feFuncR type="discrete" tableValues="0.04 0.22 0.58 0.96"/><feFuncG type="discrete" tableValues="0.04 0.22 0.58 0.96"/><feFuncB type="discrete" tableValues="0.04 0.21 0.56 0.93"/></feComponentTransfer>
      </filter>
      <pattern id="tone" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2" fill="#111"/></pattern>
      <linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="fadeM" maskContentUnits="objectBoundingBox"><rect x="0" y="0" width="1" height="1" fill="url(#fadeG)"/></mask>
      <mask id="moonM" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="460"><rect width="1000" height="460" fill="#fff"/><circle cx="800" cy="140" r="114" fill="#000"/></mask>
      <mask id="sunM" maskUnits="userSpaceOnUse" x="480" y="340" width="520" height="440"><rect x="480" y="340" width="520" height="440" fill="#fff"/><circle cx="884" cy="640" r="84" fill="#000"/></mask>
      <clipPath id="moonC"><circle cx="800" cy="140" r="88"/></clipPath>
      <clipPath id="lensGlass"><circle cx="262" cy="566" r="112"/></clipPath>
      ${P.map((p, i) => `<clipPath id="cp${i}"><polygon points="${p.pts}"/></clipPath>`).join("")}
    </defs>
    <rect width="${PW}" height="${PH}" fill="#F4F5F1"/>

    <!-- 0 · Splash: night skyline, ruled sky, a full moon -->
    <g data-p="0" clip-path="url(#cp0)">
      <g filter="url(#inkWobble)">
        <g mask="url(#moonM)">${hatch(24, 24, 976, 330, -16, 8)}${hatch(24, 24, 976, 190, 64, 9)}${hatch(24, 24, 976, 96, -16, 4)}</g>
        <circle class="ink thin" cx="800" cy="140" r="88"/>
        <g clip-path="url(#moonC)">${hatch(836, 50, 892, 230, -30, 5)}</g>
        <circle class="ink hair" cx="772" cy="118" r="14"/><circle class="ink hair" cx="814" cy="170" r="9"/><circle class="ink hair" cx="790" cy="160" r="5"/>
        <path class="ink thin" d="M24 214 Q420 300 976 226"/>
        ${ants}
        <path class="fill" d="${sky}"/>${tanks}${wins}
        <text class="sfx chap" x="58" y="296">CHAPTER 5</text>
        <text class="sfx title" x="52" y="392">OFF DUTY</text>
        ${cap(52, 48, 352, "Not every hour is about trials.")}
      </g>
    </g>

    <!-- 1 · Extreme close-up: the lens -->
    <a href="#lens" class="panel-link" aria-label="Photography: jump to the photo collage">
    <g data-p="1" clip-path="url(#cp1)">
      <g class="fill">${wedges(262, 566, lean ? 64 : 120, 244, 720, 5, INK)}</g>
      <g filter="url(#inkWobble)">
        <circle class="ink thick" cx="262" cy="566" r="236"/>
        <circle class="fill" cx="262" cy="566" r="236"/>
        <circle class="ink w thin" cx="262" cy="566" r="226"/>
        <path class="ink w hair" d="${knurl}"/>
        <circle class="ink w" cx="262" cy="566" r="202"/>
        <circle class="ink w thin" cx="262" cy="566" r="186"/>
        <circle class="ink w hair" cx="262" cy="566" r="168"/>
        <circle class="ink w hair" cx="262" cy="566" r="140"/>
      </g>
      <image class="photo" href="assets/photos/neon.jpg" x="150" y="454" width="224" height="224" preserveAspectRatio="xMidYMid slice" clip-path="url(#lensGlass)" filter="url(#mangaTone)"/>
      <path class="paper" d="M176 536 A100 100 0 0 1 236 470 A116 116 0 0 0 190 548 Z"/>
      <circle class="paper" cx="318" cy="514" r="6"/>
    </g>
    </a>

    <!-- 2 · The shot, through the viewfinder -->
    <a href="#lens" class="panel-link" aria-label="Photography: jump to the photo collage">
    <g data-p="2" clip-path="url(#cp2)">
      <image class="photo" href="assets/photos/storm-city.jpg" x="0" y="720" width="520" height="280" preserveAspectRatio="xMidYMid slice" filter="url(#mangaTone)"/>
      <g filter="url(#inkWobble)">
        ${hatch(24, 728, 96, 990, 78, 5)}${hatch(420, 724, 510, 990, 78, 5)}${hatch(24, 728, 510, 772, -4, 5)}
        <path class="ink w thick" d="M110 800 L110 776 L146 776 M380 772 L416 772 L416 796 M110 914 L110 940 L146 940 M380 940 L412 940 L412 914"/>
        <rect class="ink w" x="234" y="830" width="52" height="42"/>
        <path class="ink w thin" d="M260 818 L260 830 M260 872 L260 884 M222 851 L234 851 M286 851 L298 851"/>
        ${cap(44, 906, 196, "Photography")}
      </g>
    </g>
    </a>

    <!-- 3 · Birdwatching: dusk, wires, and a koel (drawn last, over the border) -->
    <a href="#birds" class="panel-link" aria-label="Birdwatching: jump to the bird notes">
    <g data-p="3" clip-path="url(#cp3)">
      <g filter="url(#inkWobble)">
        <g mask="url(#sunM)">${hatch(500, 360, 984, 760, 0, 9)}${hatch(500, 360, 984, 600, 4, 7)}${hatch(500, 360, 984, 470, -5, 5)}</g>
        <circle class="ink hair" cx="884" cy="640" r="64"/>
        <path class="ink thick" d="M500 812 Q660 784 760 798 T990 768"/>
        <path class="ink thin" d="M500 842 Q680 818 800 830 T990 806"/>
        ${brush([[560, 612], [574, 604], [588, 612]], 5)}${brush([[612, 660], [622, 654], [632, 660]], 4)}${brush([[930, 560], [944, 552], [958, 560]], 4)}
        ${cap(596, 860, 344, "Merlin, at dusk: Asian koel")}
        ${cap(596, 918, 344, "Birdwatching · 56 species")}
      </g>
    </g>
    </a>

    <!-- 4 · Formula 1 -->
    <g data-p="4" clip-path="url(#cp4)">
      <g filter="url(#inkWobble)">
        ${hatch(24, 1008, 976, 1376, 0, 13)}
        <g class="fill">${speed}</g>
        <g transform="translate(136 1150) scale(1.08)">
          ${hatch(110, 142, 720, 176, -38, 5)}
          <path class="halo" d="${carBody}"/>
          <path class="ink thick" d="${carBody}"/>
          <path class="fill" d="${carBody}"/>
          <path class="fill" d="M84 10 L100 10 L104 30 L104 98 L86 98 Z M100 18 L178 22 L178 38 L100 36 Z M100 44 L172 46 L172 56 L100 54 Z M132 56 L144 56 L150 92 L138 92 Z"/>
          <path class="fill" d="M620 130 L716 130 L718 142 L614 142 Z"/>
          <path class="ink w thin" d="M604 108 L474 94 M330 62 L240 76 L170 88 M440 80 Q420 56 386 54"/>
          <circle class="paper" cx="416" cy="66" r="11"/><path class="fill" d="M408 62 L426 62 L426 70 L410 70 Z"/>
          <circle class="ink thick" cx="592" cy="114" r="50"/><circle class="fill" cx="592" cy="114" r="50"/>
          <circle class="ink thick" cx="152" cy="112" r="54"/><circle class="fill" cx="152" cy="112" r="54"/>
          <path class="ink w hair" d="M562 90 A38 38 0 0 1 626 96 M566 140 A38 38 0 0 0 622 138 M118 86 A42 42 0 0 1 186 90 M122 140 A42 42 0 0 0 184 138"/>
          <circle class="paper" cx="592" cy="114" r="7"/><circle class="paper" cx="152" cy="112" r="8"/>
        </g>
        ${cap(60, 1306, 276, "Formula 1 · Red Bull")}
      </g>
    </g>

    <!-- Panel borders -->
    <g class="borders" filter="url(#inkWobble)">
      ${P.map((p, i) => `<polygon class="ink border" data-b="${i}" points="${p.pts}"/>`).join("")}
    </g>

    <!-- The koel's wings break over the border of its panel -->
    <a href="#birds" class="panel-link" aria-hidden="true" tabindex="-1">
    <g data-p="3" filter="url(#inkWobble)">${koel}</g>
    </a>
    ${impactFrames}
  </svg>`;
  host.innerHTML = svg;
  // The ink wobble filter is re-rasterised on every frame the camera moves, which is what made scrolling heavy.
  // Phones never get it; desktops get it only while the page is at rest, and lose it the moment scrolling starts.
  const wobbly = [...host.querySelectorAll('[filter="url(#inkWobble)"]')];
  wobbly.forEach((g) => g.removeAttribute("filter"));
  const restWobble = !lean && !reduce;
  let wobbleOn = false, wobbleT = 0;
  const setWobble = (on) => { if (on === wobbleOn) return; wobbleOn = on; wobbly.forEach((g) => on ? g.setAttribute("filter", "url(#inkWobble)") : g.removeAttribute("filter")); };

  const s = host.querySelector("svg");
  const prep = (el) => { const L = (el.getTotalLength ? el.getTotalLength() : 600) + 2; el.style.strokeDasharray = L; el.style.strokeDashoffset = L; return { el, L }; };
  const items = P.map((_, i) => {
    const groups = [...s.querySelectorAll(`[data-p="${i}"]`)];
    const pick = (sel) => groups.flatMap((g) => [...g.querySelectorAll(sel)]);
    return {
      strokes: pick(".ink").map(prep),
      late: pick(".fill, .sfx, .box, .paper, .tone, .halo"),
      photos: pick(".photo"),
      night: pick(".night"),
      border: prep(s.querySelector(`[data-b="${i}"]`))
    };
  });

  const section = document.getElementById("mangaRun");
  const list = [...document.querySelectorAll("[data-hobby]")];
  const hobbyOf = [-1, 0, 0, 1, 2];
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const smooth = (t) => t * t * (3 - 2 * t);

  // camera stops: the whole page, each panel in turn, then the whole page again
  const A = PW / PH;
  const fit = (b) => { const pad = 34; let x = b[0] - pad, y = b[1] - pad, w = b[2] - b[0] + pad * 2, h = b[3] - b[1] + pad * 2; if (w / h > A) { const nh = w / A; y -= (nh - h) / 2; h = nh; } else { const nw = h * A; x -= (nw - w) / 2; w = nw; } return [x, y, w, h]; };
  const FULL = [0, 0, PW, PH];
  const stops = [...P.map((p) => fit(p.box)), FULL];

  // impact frame: one inverted beat with focus lines when the eye lands on a new panel
  const hit = {}; let lastAt = 0;
  function impact(i) {
    hit[i] = true; if (reduce) return;
    const g = s.querySelector(`.impact[data-i="${i}"]`); if (!g) return;
    // Timed "on threes" like hand-drawn animation: each move holds a few drawings instead of tweening every frame.
    // It reads more like manga and repaints the SVG far less often (phones hold even longer).
    const D = 640, held = lean ? 3 : 7;
    const on = (sel, k) => g.querySelectorAll(sel).forEach((el) => el.animate(k, { duration: D, easing: `steps(${held}, end)` }));
    g.style.display = ""; // kept out of the render tree except for the moment it fires
    setTimeout(() => { g.style.display = "none"; }, D + 40);
    // hard cut in, hold, then a double blink out
    g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.58 }, { opacity: 0.9, offset: 0.66 }, { opacity: 0, offset: 0.74 }, { opacity: 0 }], { duration: D, easing: "linear" });
    on(".imp-lines", [{ transform: "scale(1.28) rotate(-2deg)", opacity: 0.3 }, { transform: "scale(1) rotate(0deg)", opacity: 1, offset: 0.2 }, { transform: "scale(0.96) rotate(0.8deg)", opacity: 1 }]);
    on(".imp-hole", [{ transform: "scale(0.1)" }, { transform: "scale(1.22)", offset: 0.24 }, { transform: "scale(1)" }]);
    on(".imp-grit", [{ transform: "scale(0.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.3 }, { transform: "scale(1.16)", opacity: 1 }]);
    on(".imp-gash", [{ transform: "scale(0, 0.3)", opacity: 0 }, { transform: "scale(0, 0.3)", opacity: 0, offset: 0.12 }, { transform: "scale(1.06, 1)", opacity: 1, offset: 0.26 }, { transform: "scale(1, 1)", opacity: 1 }]);    // the whole page takes the hit; the host is a plain HTML box, so this shake runs on the compositor
    host.animate([{ transform: "rotate(0.6deg)" }, { transform: "translate(-10px,7px) rotate(-0.2deg) scale(1.02)", offset: 0.16 }, { transform: "translate(8px,-5px) rotate(1.15deg) scale(1.012)", offset: 0.4 }, { transform: "translate(-4px,2px) rotate(0.4deg)", offset: 0.68 }, { transform: "rotate(0.6deg)" }], { duration: 380, easing: "cubic-bezier(0.2, 0.9, 0.2, 1)" });
  }
  // write a style only when its value actually changes, so finished or untouched panels cost nothing per frame
  const put = (el, prop, v) => { v = Math.round(v * 1000) / 1000; const c = el.__c || (el.__c = {}); if (c[prop] !== v) { c[prop] = v; el.style[prop] = v; } };
  let lastVB = "";
  function render(p) {
    const u = p * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(u)), f = u - k;
    const g = smooth(clamp((f - 0.45) / 0.55));
    const a = stops[k], b = stops[k + 1];
    if (!reduce) { const vb = a.map((v, i) => (v + (b[i] - v) * g).toFixed(1)).join(" "); if (vb !== lastVB) { lastVB = vb; s.setAttribute("viewBox", vb); } }

    items.forEach((it, i) => {
      const local = i === 0 ? Math.max(0.9, clamp((u + 0.3) / 0.85)) : clamp((u - (i - 0.3)) / 0.85);
      put(it.border.el, "strokeDashoffset", it.border.L * (1 - ease(clamp(local * 3))));
      it.night.forEach((el) => put(el, "opacity", ease(clamp(local * 2.5))));
      it.photos.forEach((el) => put(el, "opacity", clamp((local - 0.05) / 0.4)));
      const m = it.strokes.length;
      it.strokes.forEach((st, j) => put(st.el, "strokeDashoffset", st.L * (1 - ease(clamp((local - 0.1 - (j / m) * 0.45) / 0.35)))));
      const late = clamp((local - 0.55) / 0.3);
      it.late.forEach((el) => {
        put(el, "opacity", el.classList.contains("tone") ? late * 0.55 : late);
        if (el.classList.contains("sfx")) put(el, "scale", 1.25 - 0.25 * ease(late));
      });
    });
    const at = Math.round(u);
    if (at > lastAt && at >= 1 && at < P.length && !hit[at]) impact(at);
    lastAt = Math.max(lastAt, at);
    const cur = u > stops.length - 1.6 ? 0 : hobbyOf[Math.min(P.length - 1, Math.max(0, Math.round(u)))];
    const r = section.getBoundingClientRect();
    if (r.bottom > innerHeight * 0.6) list.forEach((li, i) => li.classList.toggle("on", i === cur));
  }

  if (reduce) { render(1); section.classList.add("static"); return; }

  let ticking = false, lastP = -1;
  function onScroll() {
    ticking = false;
    if (!section.offsetParent) return; // off duty page not shown
    const r = section.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const total = r.height - innerHeight;
    const p = Math.round(clamp(-r.top / (total * 0.94)) * 2000) / 2000;
    if (p === lastP) return; lastP = p;
    if (restWobble) { setWobble(false); clearTimeout(wobbleT); wobbleT = setTimeout(() => setWobble(true), 220); }
    render(p);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", () => { lastP = -1; onScroll(); });
  onScroll();
  if (restWobble) setWobble(true);
})();
