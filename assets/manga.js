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

  const radial = (cx, cy, n, r1, r2, cls, jitter) => { let s = ""; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ((i * 37) % 7) * 0.01, a1 = r1 + ((i * 53) % (jitter || 1)); s += `<path class="${cls}" d="M${(cx + Math.cos(a) * a1).toFixed(1)} ${(cy + Math.sin(a) * a1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}"/>`; } return s; };

  // F1: lines rushing toward a vanishing point
  const VP = [900, 1170];
  let rush = ""; for (let i = 0; i < 46; i++) { const a = Math.PI * 0.62 + (i / 46) * Math.PI * 0.86, r1 = 90 + (i * 41) % 120; rush += `<path class="ink thin" d="M${(VP[0] + Math.cos(a) * r1).toFixed(1)} ${(VP[1] + Math.sin(a) * r1 * 0.55).toFixed(1)}L${(VP[0] + Math.cos(a) * 1100).toFixed(1)} ${(VP[1] + Math.sin(a) * 1100 * 0.55).toFixed(1)}"/>`; }
  let flag = ""; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) if ((r + c) % 2 === 0) flag += `<rect class="fill" x="${96 + c * 18}" y="${1040 + r * 16}" width="18" height="16"/>`;

  const car = "M560 1090 L600 1060 L690 1052 L730 1020 L790 1014 L812 1040 L900 1044 L920 1012 L960 1012 L960 1080 L920 1092 Z";

  const svg = `
  <svg viewBox="0 0 ${PW} ${PH}" role="img" aria-label="Manga page: off duty, photography, birdwatching and Formula 1">
    <defs>
      <filter id="inkWobble"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>
      <filter id="mangaTone" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer><feFuncR type="discrete" tableValues="0.06 0.3 0.6 0.96"/><feFuncG type="discrete" tableValues="0.06 0.3 0.6 0.96"/><feFuncB type="discrete" tableValues="0.05 0.28 0.56 0.92"/></feComponentTransfer>
      </filter>
      <pattern id="tone" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2" fill="#111"/></pattern>
      <linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="fadeM" maskContentUnits="objectBoundingBox"><rect x="0" y="0" width="1" height="1" fill="url(#fadeG)"/></mask>
      <clipPath id="lensGlass"><circle cx="262" cy="566" r="112"/></clipPath>
      ${P.map((p, i) => `<clipPath id="cp${i}"><polygon points="${p.pts}"/></clipPath>`).join("")}
    </defs>
    <rect width="${PW}" height="${PH}" fill="#F4F5F1"/>

    <!-- 0 · Splash: night, focus lines, the title -->
    <g data-p="0" clip-path="url(#cp0)">
      <rect class="night" x="0" y="0" width="${PW}" height="440"/>
      <g filter="url(#inkWobble)">
        ${radial(470, 200, 90, 190, 760, "ink w thin", 60)}
        <text class="sfx title" x="420" y="236" text-anchor="middle" transform="rotate(-4 420 200)">OFF DUTY</text>
        <text class="sfx kanji" x="900" y="130" text-anchor="middle">非</text>
        <text class="sfx kanji" x="900" y="250" text-anchor="middle">番</text>
        <g class="box"><rect x="52" y="48" width="372" height="56"/><text x="68" y="84">Not every hour is about trials.</text></g>
      </g>
    </g>

    <!-- 1 · Extreme close-up: the lens -->
    <a href="#lens" class="panel-link" aria-label="Photography: jump to the photo collage">
    <g data-p="1" clip-path="url(#cp1)">
      <rect class="tone" x="0" y="400" width="560" height="330" fill="url(#tone)" mask="url(#fadeM)"/>
      <g filter="url(#inkWobble)">
        ${radial(262, 566, 70, 250, 620, "ink thin", 40)}
        <circle class="paper" cx="262" cy="566" r="232"/>
        <circle class="ink thick" cx="262" cy="566" r="232"/>
        <circle class="ink" cx="262" cy="566" r="204"/>
        <circle class="ink thin" cx="262" cy="566" r="186"/>
        <circle class="fill" cx="262" cy="566" r="160"/>
        <circle class="ink w" cx="262" cy="566" r="138"/>
      </g>
      <image class="photo" href="assets/photos/neon.jpg" x="150" y="454" width="224" height="224" preserveAspectRatio="xMidYMid slice" clip-path="url(#lensGlass)" filter="url(#mangaTone)"/>
      <g filter="url(#inkWobble)">
        <path class="ink w thick" d="M196 500 Q230 470 280 466"/>
        <path class="ink w" d="M206 524 Q226 504 252 498"/>
        <text class="sfx jp" x="352" y="476" transform="rotate(-12 352 476)">カシャ</text>
      </g>
    </g>
    </a>

    <!-- 2 · The shot, through the viewfinder -->
    <a href="#lens" class="panel-link" aria-label="Photography: jump to the photo collage">
    <g data-p="2" clip-path="url(#cp2)">
      <image class="photo" href="assets/photos/storm-city.jpg" x="0" y="720" width="520" height="280" preserveAspectRatio="xMidYMid slice" filter="url(#mangaTone)"/>
      <g filter="url(#inkWobble)">
        <path class="ink w thick" d="M60 790 L60 766 L96 766 M420 762 L456 762 L456 786 M60 914 L60 944 L96 944 M420 944 L452 944 L452 914"/>
        <rect class="ink w" x="232" y="830" width="56" height="44"/>
        <path class="ink w thin" d="M260 818 L260 830 M260 874 L260 886 M220 852 L232 852 M288 852 L300 852"/>
        <g class="box"><rect x="44" y="904" width="198" height="50"/><text x="60" y="937">Photography</text></g>
      </g>
    </g>
    </a>

    <!-- 3 · Birdwatching (the bird itself breaks out of the panel, drawn last) -->
    <a href="#birds" class="panel-link" aria-label="Birdwatching: jump to the bird notes">
    <g data-p="3" clip-path="url(#cp3)">
      <image class="photo" href="assets/photos/birds-wires.jpg" x="500" y="360" width="480" height="380" preserveAspectRatio="xMidYMid slice" filter="url(#mangaTone)"/>
      <rect class="paper" x="500" y="720" width="480" height="270"/>
      <g filter="url(#inkWobble)">
        <path class="ink thick" d="M520 820 Q660 792 760 806 T990 776"/>
        <path class="ink" d="M640 806 Q650 840 680 858 M880 796 Q900 766 940 756"/>
        <g class="box"><path d="M596 842 L940 842 L940 906 L720 906 L690 936 L698 906 L596 906 Z"/><text x="614" y="884">Merlin says: Asian koel!</text></g>
        <g class="box"><rect x="596" y="920" width="356" height="50"/><text x="612" y="953">Birdwatching · 56 species</text></g>
      </g>
    </g>
    </a>

    <!-- 4 · Formula 1 -->
    <g data-p="4" clip-path="url(#cp4)">
      <polygon class="night" points="640,1000 1000,1000 1000,1390 520,1390"/>
      <g filter="url(#inkWobble)">
        ${rush}
        ${flag}
        <path class="ink" d="M92 1036 L92 1130"/>
        <g transform="rotate(-5 430 1240) translate(-507 -110) scale(1.25)">
          <path class="paper" d="${car}"/>
          <path class="ink thick" d="${car}"/>
          <path class="ink" d="M736 1020 Q760 990 796 1012"/>
          <path class="ink" d="M540 1100 L640 1100 L636 1086 L548 1088 Z"/>
          <circle class="fill" cx="640" cy="1098" r="46"/><circle class="paper" cx="640" cy="1098" r="18"/>
          <circle class="fill" cx="880" cy="1096" r="50"/><circle class="paper" cx="880" cy="1096" r="20"/>
          <path class="ink thin" d="M700 1070 L840 1066 M690 1082 L830 1080"/>
        </g>
        <text class="sfx jp w" x="880" y="1120" text-anchor="middle">ド</text>
        <text class="sfx jp w" x="880" y="1220" text-anchor="middle">ド</text>
        <text class="sfx jp w" x="880" y="1320" text-anchor="middle">ド</text>
        <g class="box"><rect x="60" y="1300" width="276" height="50"/><text x="76" y="1333">Formula 1 · Red Bull</text></g>
      </g>
    </g>

    <!-- Panel borders -->
    <g class="borders" filter="url(#inkWobble)">
      ${P.map((p, i) => `<polygon class="ink border" data-b="${i}" points="${p.pts}"/>`).join("")}
    </g>

    <!-- The bird bursts out over the border of its panel -->
    <a href="#birds" class="panel-link" aria-hidden="true" tabindex="-1">
    <g data-p="3" filter="url(#inkWobble)">
      <path class="paper" d="M640 560 Q660 510 720 502 Q770 498 800 520 Q790 550 750 568 Q700 585 640 560 Z M690 510 Q640 420 556 372 Q620 392 652 362 Q672 420 722 500 Z M742 502 Q762 392 828 330 Q816 394 860 384 Q806 436 772 506 Z"/>
      <path class="ink" d="M690 510 Q640 420 556 372 Q620 392 652 362 Q672 420 722 500"/>
      <path class="ink" d="M742 502 Q762 392 828 330 Q816 394 860 384 Q806 436 772 506"/>
      <path class="ink thin" d="M612 396 Q640 420 660 452 M790 380 Q784 420 776 456"/>
      <path class="ink thick" d="M640 560 Q660 510 720 502 Q770 498 800 520 Q790 550 750 568 Q700 585 640 560 Z"/>
      <circle class="paper" cx="814" cy="510" r="23"/>
      <circle class="ink" cx="814" cy="510" r="23"/>
      <path class="ink" d="M834 504 L864 512 L836 520"/>
      <circle class="fill" cx="820" cy="505" r="4.5"/>
      <path class="ink" d="M640 560 L588 600 L610 570 L582 580 L640 545"/>
      <path class="ink thin" d="M720 572 L716 596 M744 566 L748 590"/>
      <path class="ink thin" d="M540 470 q10 -16 24 -10 q-4 16 -24 10 M884 450 q14 -10 24 0 q-12 10 -24 0 M600 640 q12 -12 22 -2 q-10 10 -22 2"/>
      <text class="sfx jp small" x="610" y="340" transform="rotate(-10 610 340)">バサッ</text>
    </g>
    </a>
    ${P.slice(1).map((p, j) => { const i = j + 1, b = p.box, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, R = Math.hypot(b[2] - b[0], b[3] - b[1]);
      return `<g class="impact" data-i="${i}" clip-path="url(#cp${i})" opacity="0" aria-hidden="true"><rect x="${b[0]}" y="${b[1]}" width="${b[2] - b[0]}" height="${b[3] - b[1]}" fill="#111"/>${radial(cx, cy, 64, R * 0.16, R, "imp", Math.round(R * 0.12))}</g>`; }).join("")}
  </svg>`;
  host.innerHTML = svg;
  // the ink wobble filter is re-computed on every scroll frame; on phones it costs more than it shows
  if (matchMedia("(max-width: 720px), (pointer: coarse)").matches) host.querySelectorAll('[filter="url(#inkWobble)"]').forEach((g) => g.removeAttribute("filter"));

  const s = host.querySelector("svg");
  const prep = (el) => { const L = (el.getTotalLength ? el.getTotalLength() : 600) + 2; el.style.strokeDasharray = L; el.style.strokeDashoffset = L; return { el, L }; };
  const items = P.map((_, i) => {
    const groups = [...s.querySelectorAll(`[data-p="${i}"]`)];
    const pick = (sel) => groups.flatMap((g) => [...g.querySelectorAll(sel)]);
    return {
      strokes: pick(".ink").map(prep),
      late: pick(".fill, .sfx, .box, .paper, .tone"),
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
    const g = s.querySelector(`.impact[data-i="${i}"]`);
    g && g.animate([{ opacity: 0.95 }, { opacity: 0.95, offset: 0.18 }, { opacity: 0 }], { duration: 520, easing: "cubic-bezier(0.2, 0.9, 0.2, 1)" });
    s.animate([{ transform: "translate(0,0)" }, { transform: "translate(-5px,3px)" }, { transform: "translate(4px,-2px)" }, { transform: "translate(0,0)" }], { duration: 260, easing: "ease-out" });
  }
  function render(p) {
    const u = p * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(u)), f = u - k;
    const g = smooth(clamp((f - 0.45) / 0.55));
    const a = stops[k], b = stops[k + 1];
    if (!reduce) s.setAttribute("viewBox", a.map((v, i) => (v + (b[i] - v) * g).toFixed(1)).join(" "));

    items.forEach((it, i) => {
      const local = i === 0 ? Math.max(0.9, clamp((u + 0.3) / 0.85)) : clamp((u - (i - 0.3)) / 0.85);
      it.border.el.style.strokeDashoffset = it.border.L * (1 - ease(clamp(local * 3)));
      it.night.forEach((el) => (el.style.opacity = ease(clamp(local * 2.5))));
      it.photos.forEach((el) => (el.style.opacity = clamp((local - 0.05) / 0.4)));
      const m = it.strokes.length;
      it.strokes.forEach((st, j) => { const t = ease(clamp((local - 0.1 - (j / m) * 0.45) / 0.35)); st.el.style.strokeDashoffset = st.L * (1 - t); });
      const late = clamp((local - 0.55) / 0.3);
      it.late.forEach((el) => {
        el.style.opacity = el.classList.contains("tone") ? late * 0.55 : late;
        if (el.classList.contains("sfx")) el.style.scale = 1.25 - 0.25 * ease(late);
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
    render(p);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", () => { lastP = -1; onScroll(); });
  onScroll();
})();
