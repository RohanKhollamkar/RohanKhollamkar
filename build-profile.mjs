// Builds the static profile assets (hero, section headers, about, skills, social buttons/cards)
// into assets/*.svg from profile.config.json, then writes README.md around them.
// Any existing <!--SHOWCASE:START--> ... <!--SHOWCASE:END--> block in README.md is preserved
// (generate.mjs keeps that block up to date). Run:  node build-profile.mjs

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { extname } from 'node:path';

const P = JSON.parse(readFileSync('profile.config.json', 'utf8'));
const OUT = 'assets';
mkdirSync(OUT, { recursive: true });

// ---------- tokens ----------
const ROSE = '#f0a6c4', ROSE_DIM = '#d68aae', ROSE_SOFT = '#e8a8c4';
const TEXT = '#f7eef2', MUTED = '#b7a0ab';
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
const SERIF = "Georgia, 'Times New Roman', 'Liberation Serif', serif";
const SANS = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1).trimEnd() + '…' : String(s));
function wrap(text, max, maxLines) {
  const lines = []; let cur = '';
  for (const w of String(text).split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > max) { lines.push(cur); cur = w; } else { cur = (cur + ' ' + w).trim(); }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
  return lines;
}

const CSS = `
    .mono { font-family: ${MONO}; } .serif { font-family: ${SERIF}; } .sans { font-family: ${SANS}; }
    .card { animation: rise .9s ease-out both; }
    .run { animation: run 6s linear infinite; }
    .blink { animation: blink 2.4s ease-in-out infinite; }
    .cursor { animation: cur 1s steps(1) infinite; }
    .type { animation: type 1s steps(26, end) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes run { from { stroke-dashoffset: 100; } to { stroke-dashoffset: -100; } }
    @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: .25; } }
    @keyframes cur { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
    @keyframes type { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
    @keyframes ring { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(2); opacity: 0; } }
    @keyframes scan { from { transform: translateX(-80px); } to { transform: translateX(460px); } }
    @keyframes bars { 0%,100% { transform: scaleY(.45); } 50% { transform: scaleY(1); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }`;

function shell(w, h, label, body, { cx = 0.82, cy = 0.28, grid = true, gridX = 0.62, extraCss = '', extraDefs = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
  <defs>
    <radialGradient id="glow" cx="${cx}" cy="${cy}" r="0.62">
      <stop offset="0" stop-color="#6e1b3d" stop-opacity="0.9"/><stop offset="0.55" stop-color="#3a0f24" stop-opacity="0.45"/><stop offset="1" stop-color="#14070d" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${ROSE}" stop-opacity="0"/><stop offset="0.5" stop-color="${ROSE}"/><stop offset="1" stop-color="${ROSE}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${ROSE}" stop-opacity="0.9"/><stop offset="1" stop-color="${ROSE}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M22 0H0V22" fill="none" stroke="${ROSE}" stroke-opacity="0.07" stroke-width="1"/>
    </pattern>
    <clipPath id="clip"><rect width="${w}" height="${h}" rx="18"/></clipPath>${extraDefs}
  </defs>
  <style>${CSS}${extraCss}
  </style>
  <g class="card" clip-path="url(#clip)">
    <rect width="${w}" height="${h}" rx="18" fill="#14070d"/>
    <rect width="${w}" height="${h}" fill="url(#glow)"/>
    ${grid ? `<rect x="${w * gridX}" width="${w * (1 - gridX)}" height="${h}" fill="url(#grid)"/>` : ''}
    <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="18" fill="none" stroke="#5a2339"/>
    <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="none" stroke="url(#edge)" stroke-width="2" pathLength="100" stroke-dasharray="22 78" class="run"/>
    ${body}
  </g>
</svg>
`;
}

const save = (name, svg) => writeFileSync(`${OUT}/${name}.svg`, svg);

// ---------- original hero character: a floating, cross-legged meditator ----------
function characterArt(cx, cy) {
  const SCALE = 1.35;
  const defs = `
    <radialGradient id="chAura" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${ROSE}" stop-opacity="0.42"/><stop offset="0.55" stop-color="#b8476f" stop-opacity="0.18"/><stop offset="1" stop-color="#b8476f" stop-opacity="0"/></radialGradient>
    <radialGradient id="chHaloFill" cx="0.5" cy="0.5" r="0.5"><stop offset="0.55" stop-color="#f6c9da" stop-opacity="0"/><stop offset="1" stop-color="#f6c9da" stop-opacity="0.22"/></radialGradient>
    <linearGradient id="chRobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8426d"/><stop offset="1" stop-color="#5a1d3a"/></linearGradient>
    <linearGradient id="chSleeve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e3560"/><stop offset="1" stop-color="#4a1630"/></linearGradient>
    <linearGradient id="chLap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b2548"/><stop offset="1" stop-color="#2e0f21"/></linearGradient>
    <linearGradient id="chSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d3b8"/><stop offset="1" stop-color="#e5a98a"/></linearGradient>
    <radialGradient id="chCloud" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f6dbe8" stop-opacity="0.22"/><stop offset="1" stop-color="#f6dbe8" stop-opacity="0"/></radialGradient>`;
  const css = `
    .float { animation: bob 5s ease-in-out infinite; }
    .shd { transform-box: fill-box; transform-origin: center; animation: shd 5s ease-in-out infinite; }
    .breathe { transform-box: fill-box; transform-origin: 50% 100%; animation: breathe 4s ease-in-out infinite; }
    .drift { animation: drift 9s ease-in-out infinite; }
    .twinkle { animation: blink 2.8s ease-in-out infinite; }
    @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
    @keyframes shd { 0%,100% { transform: scaleX(1); opacity: .42; } 50% { transform: scaleX(.78); opacity: .24; } }
    @keyframes breathe { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(1.025); } }
    @keyframes drift { 0%,100% { transform: translateX(-6px); } 50% { transform: translateX(6px); } }`;

  const wisp = (x, y, rx, ry, dur, begin) =>
    `<g><circle cx="${x}" cy="${y}" r="8" fill="${ROSE}" opacity=".22"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>
     <animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="M0 0 a${rx} ${ry} 0 1 1 ${(x < 0 ? 2 : -2) * rx} 0 a${rx} ${ry} 0 1 1 ${(x < 0 ? -2 : 2) * rx} 0"/></g>`;
  const spark = (x, y, d) =>
    `<path d="M${x} ${y - 5} V${y + 5} M${x - 5} ${y} H${x + 5}" stroke="#fbdce8" stroke-width="1.2" stroke-linecap="round" class="twinkle" style="animation-delay:${d}s"/>`;

  const markup = `
    <g transform="translate(${cx} ${cy + 22}) scale(${SCALE})">
      <circle cx="0" cy="-26" r="104" fill="url(#chAura)"/>
      <circle cx="0" cy="-58" r="46" fill="url(#chHaloFill)" stroke="#f0c9d8" stroke-opacity=".6" stroke-width="1.2"/>
      <circle cx="0" cy="-58" r="55" fill="none" stroke="${ROSE}" stroke-opacity=".45" stroke-dasharray="2 6">
        <animateTransform attributeName="transform" type="rotate" from="0 0 -58" to="360 0 -58" dur="40s" repeatCount="indefinite"/>
      </circle>
      <g class="drift">
        <ellipse cx="-34" cy="74" rx="52" ry="9" fill="url(#chCloud)"/>
        <ellipse cx="40" cy="80" rx="60" ry="10" fill="url(#chCloud)"/>
      </g>
      <ellipse cx="0" cy="82" rx="46" ry="6" fill="#000" class="shd"/>

      <g class="float">
        <path d="M -68 40 C -70 20 -34 8 0 8 C 34 8 70 20 68 40 C 66 52 36 56 0 56 C -36 56 -66 52 -68 40 Z" fill="url(#chLap)"/>
        <path d="M -52 38 C -32 28 -12 36 0 30 M 52 38 C 32 28 12 36 0 30" fill="none" stroke="${ROSE}" stroke-opacity=".28"/>
        <ellipse cx="-20" cy="50" rx="13" ry="6.5" fill="url(#chSkin)" transform="rotate(-8 -20 50)"/>
        <ellipse cx="20" cy="50" rx="13" ry="6.5" fill="url(#chSkin)" transform="rotate(8 20 50)"/>

        <g class="breathe">
          <path d="M -28 -30 C -34 -10 -30 8 -24 14 L 24 14 C 30 8 34 -10 28 -30 C 14 -36 -14 -36 -28 -30 Z" fill="url(#chRobe)"/>
          <path d="M -12 -34 L 0 -14 L 12 -34" fill="none" stroke="#f3d9c8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>
          <rect x="-26" y="8" width="52" height="7" rx="3.5" fill="#f3d9c8" opacity=".92"/>
          <circle cx="9" cy="11.5" r="4" fill="${ROSE}"/>
          <path d="M 7 15 C 9 24 5 30 9 38 M 11 15 C 15 22 14 30 18 36" fill="none" stroke="#f3d9c8" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
        </g>

        <path d="M -26 -28 C -45 -20 -57 4 -54 34 C -52 40 -43 42 -39 36 C -41 16 -34 0 -22 -8 Z" fill="url(#chSleeve)"/>
        <path d="M 26 -28 C 45 -20 57 4 54 34 C 52 40 43 42 39 36 C 41 16 34 0 22 -8 Z" fill="url(#chSleeve)"/>
        <circle cx="-47" cy="38" r="6.2" fill="url(#chSkin)"/><circle cx="-47" cy="38" r="2.6" fill="none" stroke="#c98a6c" stroke-width=".9"/>
        <circle cx="47" cy="38" r="6.2" fill="url(#chSkin)"/><circle cx="47" cy="38" r="2.6" fill="none" stroke="#c98a6c" stroke-width=".9"/>

        <rect x="-5.5" y="-42" width="11" height="12" fill="#d9987a"/>
        <ellipse cx="-21" cy="-56" rx="3.6" ry="5.2" fill="#e5a98a"/><ellipse cx="21" cy="-56" rx="3.6" ry="5.2" fill="#e5a98a"/>
        <circle cx="0" cy="-58" r="21" fill="url(#chSkin)"/>
        <circle cx="-12.5" cy="-47" r="4" fill="#f08fa8" opacity=".35"/><circle cx="12.5" cy="-47" r="4" fill="#f08fa8" opacity=".35"/>
        <path d="M -12 -56 q 4.5 4.5 9 0 M 3 -56 q 4.5 4.5 9 0" fill="none" stroke="#3a1428" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M -13 -62 q 5 -3 10 -1 M 3 -63 q 5 -2 10 1" fill="none" stroke="#2b1220" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M 0 -54 q 1.6 4 -1 5" fill="none" stroke="#c98a6c" stroke-width=".9" stroke-linecap="round"/>
        <path d="M -4 -44 q 4 3.5 8 0" fill="none" stroke="#a2455f" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M -23 -54 C -27 -96 27 -96 23 -54 C 20 -61 13 -67 3 -66 C -7 -65 -16 -62 -23 -54 Z" fill="#2b1220"/>
        <path d="M -11 -80 C -3 -85 8 -83 13 -76" fill="none" stroke="#7a3a5c" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>
        <path d="M 1 -83 C -2 -93 7 -98 14 -95 C 12 -87 8 -83 1 -83 Z" fill="${ROSE}"/>
        <circle cx="0" cy="-60.5" r="1.9" fill="#f7b6cd"/><circle cx="0" cy="-60.5" r="4.5" fill="#f7b6cd" opacity=".25"/>

        <path d="M -17 -37 C -8 -30 8 -30 17 -37 L 19 -31 C 8 -22 -8 -22 -19 -31 Z" fill="#f6dbe8"/>
        <path d="M 16 -31 C 28 -46 42 -36 52 -54" fill="none" stroke="#f3cfdd" stroke-width="5.5" stroke-linecap="round">
          <animate attributeName="d" dur="3.2s" repeatCount="indefinite" values="M16 -31 C28 -46 42 -36 52 -54; M16 -31 C30 -40 40 -48 56 -46; M16 -31 C28 -46 42 -36 52 -54"/>
        </path>
        <path d="M -16 -31 C -27 -44 -38 -36 -47 -50" fill="none" stroke="#e9b8cd" stroke-width="5" stroke-linecap="round">
          <animate attributeName="d" dur="3.8s" repeatCount="indefinite" values="M-16 -31 C-27 -44 -38 -36 -47 -50; M-16 -31 C-28 -38 -36 -46 -50 -44; M-16 -31 C-27 -44 -38 -36 -47 -50"/>
        </path>
      </g>

      ${wisp(92, -20, 92, 34, 16, 0)}${wisp(-80, -52, 80, 30, 21, -7)}
      ${spark(-78, -88, 0)}${spark(84, -78, 0.9)}${spark(-92, 6, 1.7)}${spark(72, 46, 2.3)}
    </g>`;
  return { defs, css, markup };
}

// ---------- hero ----------
function hero() {
  const W = 1000, H = 440, cx = 790, cy = 205;
  const pw = Math.ceil((P.prompt.path.length + P.prompt.cmd.length + 3) * 7.2 + 52);

  const angles = [-65, -5, 40, 140, 210, 180];
  const orbit = P.orbit.slice(0, 6).map((label, i) => {
    const a = (angles[i] * Math.PI) / 180;
    const x = cx + 140 * Math.cos(a), y = cy + 140 * Math.sin(a);
    const right = Math.cos(a) >= 0;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${ROSE}" class="blink" style="animation-delay:${i * 0.4}s"/>
    <text x="${(x + (right ? 10 : -10)).toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}" class="mono orb">${esc(label)}</text>`;
  }).join('');

  const orbitDot = (r, dur, begin) =>
    `<circle cx="${cx + r}" cy="${cy}" r="3" fill="#fff"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="M0 0 A${r} ${r} 0 1 1 ${-2 * r} 0 A${r} ${r} 0 1 1 0 0"/></circle>`;

  const initials = `${P.first[0]}${P.last[0]}`.toUpperCase();
  let inner = `<text x="${cx}" y="${cy + 28}" text-anchor="middle" class="serif mono-ini">${esc(initials)}</text>`;
  let photoDefs = '';
  if (P.photo && existsSync(P.photo)) {
    const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }[extname(P.photo).toLowerCase()] || 'image/jpeg';
    const b64 = readFileSync(P.photo).toString('base64');
    photoDefs = `<clipPath id="arch"><path d="M715 305 V180 A75 75 0 0 1 865 180 V305 Z"/></clipPath>
    <linearGradient id="archbase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbdce8"/><stop offset="0.55" stop-color="#e3a9c4"/><stop offset="1" stop-color="#8a3358"/></linearGradient>
    <linearGradient id="archfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.62" stop-color="#14070d" stop-opacity="0"/><stop offset="1" stop-color="#14070d" stop-opacity="0.9"/></linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${ROSE}" stop-opacity="0.38"/><stop offset="0.6" stop-color="#b8476f" stop-opacity="0.16"/><stop offset="1" stop-color="#b8476f" stop-opacity="0"/></radialGradient>`;
    inner = `<g clip-path="url(#arch)">
      <rect x="715" y="105" width="150" height="200" fill="url(#archbase)"/>
      <image href="data:${mime};base64,${b64}" x="715" y="105" width="150" height="200" preserveAspectRatio="xMidYMid slice" style="mix-blend-mode:multiply;filter:brightness(1.28) contrast(1.04) saturate(1.0)"/>
      <rect x="715" y="105" width="150" height="200" fill="url(#archfade)"/>
    </g>
    <path d="M715 305 V180 A75 75 0 0 1 865 180 V305 Z" fill="none" stroke="#f0c9d8" stroke-opacity=".55" stroke-width="1.2"/>
    <path d="M879 150 V318 H702 M879 150" fill="none" stroke="#d9bd9c" stroke-opacity=".6" stroke-width="1"/>`;
  }

  const CH = P.portrait === 'character' ? characterArt(cx, cy) : null;
  const body = `
    <rect x="48" y="40" width="${pw}" height="34" rx="17" class="pillbox"/>
    <circle cx="68" cy="57" r="4" fill="${ROSE}"/>
    <text x="82" y="61.5" class="mono pr">${esc(P.prompt.path)} <tspan fill="${ROSE}">$</tspan> <tspan class="prc">${esc(P.prompt.cmd)}</tspan></text>

    <line x1="48" y1="122" x2="82" y2="122" stroke="${ROSE_DIM}" stroke-opacity=".6"/>
    <text x="94" y="126" class="mono eyebrow">${esc(P.eyebrow)}</text>

    <text x="46" y="204" class="serif nm it">${esc(P.first)}</text>
    <text x="46" y="294" class="serif nm it" fill="url(#nameg)">${esc(P.last)}</text>
    <rect x="48" y="310" width="520" height="2" fill="url(#fade)"/>

    <text x="48" y="346" class="mono hd">${esc(clip(P.headline, 56))}</text>
    <text x="48" y="380" class="serif tg">${esc(clip(P.tagline, 62))}</text>

    <circle cx="${cx}" cy="${cy}" r="105" class="rg"/>
    <circle cx="${cx}" cy="${cy}" r="140" class="rg d"/>
    <circle cx="${cx}" cy="${cy}" r="75" class="ringp"/>
    ${orbit}
    ${orbitDot(105, 14, 0)}${orbitDot(140, 22, -6)}
    ${CH ? CH.markup : `${P.photo && existsSync(P.photo) ? `<circle cx="${cx}" cy="${cy}" r="150" fill="url(#halo)"/>` : ''}
    <path d="M715 305 V180 A75 75 0 0 1 865 180 V305 Z" fill="url(#archg)" stroke="${ROSE}" stroke-opacity=".55"/>
    ${inner}`}

    <line x1="48" y1="398" x2="952" y2="398" stroke="${ROSE}" stroke-opacity=".2"/>
    <text x="48" y="424" class="mono ft">${esc(clip(P.footerLeft, 56))}</text>
    <text x="952" y="424" text-anchor="end" class="mono ft">${esc(clip(P.footerRight, 60))}</text>`;

  const css = `
    .pillbox { fill: #1d0a13; stroke: #5a2339; }
    .pr { font-size: 12px; fill: ${MUTED}; } .prc { fill: ${TEXT}; font-weight: 700; }
    .eyebrow { font-size: 12px; letter-spacing: .26em; fill: ${ROSE_DIM}; }
    .nm { font-size: 88px; fill: ${TEXT}; } .nm.it { font-style: italic; }
    .hd { font-size: 12.5px; letter-spacing: .16em; fill: ${TEXT}; font-weight: 700; }
    .tg { font-size: 20px; font-style: italic; fill: ${MUTED}; }
    .ft { font-size: 10.5px; letter-spacing: .14em; fill: #8d6f7c; }
    .rg { fill: none; stroke: ${ROSE}; stroke-opacity: .22; stroke-width: 1; } .rg.d { stroke-dasharray: 3 6; }
    .ringp { fill: none; stroke: ${ROSE}; stroke-width: 1.2; transform-box: fill-box; transform-origin: center; animation: ring 3.6s ease-out infinite; }
    .orb { font-size: 10px; letter-spacing: .2em; fill: ${ROSE_DIM}; }
    .mono-ini { font-size: 58px; fill: ${TEXT}; text-anchor: middle; }${CH ? CH.css : ''}`;
  const defs = `
    <linearGradient id="nameg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dbe8"/><stop offset="1" stop-color="#d98bb0"/></linearGradient>
    <linearGradient id="archg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a1d3a"/><stop offset="1" stop-color="#1c0a14"/></linearGradient>${photoDefs}${CH ? CH.defs : ''}`;
  save('hero', shell(W, H, `${P.first} ${P.last} — ${P.title}`, body, { extraCss: css, extraDefs: defs, gridX: 0.6 }));
}

// ---------- section headers ----------
function header(file, n, label, parts, right) {
  const W = 1000, H = 96;
  const title = parts.map(([t, it]) => it ? `<tspan class="hi">${esc(t)}</tspan>` : esc(t)).join('');
  const body = `
    <text x="48" y="30" class="mono sn"><tspan class="snn">${n}</tspan> ${esc(label)}</text>
    <text x="952" y="30" text-anchor="end" class="mono sr">${esc(right)}</text>
    <text x="48" y="70" class="serif ht">${title}</text>
    <rect x="48" y="83" width="904" height="1" fill="url(#fade)"/>
    <circle cx="48" cy="83.5" r="3" fill="${ROSE}"><animateMotion dur="7s" repeatCount="indefinite" path="M0 0 H880"/></circle>`;
  const css = `
    .sn { font-size: 11px; letter-spacing: .22em; fill: ${ROSE_DIM}; } .snn { fill: ${ROSE}; font-weight: 700; }
    .sr { font-size: 10px; letter-spacing: .22em; fill: #8d6f7c; }
    .ht { font-size: 38px; fill: ${TEXT}; } .hi { font-style: italic; fill: ${ROSE_SOFT}; }`;
  save(file, shell(W, H, parts.map(p => p[0]).join(''), body, { extraCss: css, grid: false, cx: 0.9, cy: 0.2 }));
}

// ---------- about (terminal + stat tiles) ----------
function about() {
  const W = 1000, H = 336;
  const lines = P.terminal.slice(0, 4).map((l, i) => {
    const y = 104 + i * 52;
    const last = i === P.terminal.length - 1 || i === 3;
    return `<g class="type" style="animation-delay:${(0.6 + i * 1.3).toFixed(1)}s">
      <text x="72" y="${y}" class="mono tcmd"><tspan fill="${ROSE}">$</tspan> ${esc(l.cmd)}</text>
      <text x="72" y="${y + 21}" class="mono tout">${esc(clip(l.out, 66))}${last ? '<tspan class="cursor" fill="' + ROSE + '"> ▍</tspan>' : ''}</text></g>`;
  }).join('');
  const tiles = P.stats.slice(0, 3).map((s, i) => {
    const y = 36 + i * 92;
    return `<g><rect x="664" y="${y}" width="288" height="80" rx="12" class="tile"/>
      <rect x="664" y="${y + 12}" width="3" height="56" rx="1.5" fill="${ROSE}"/>
      <text x="686" y="${y + 24}" class="mono tl">${esc(s.label)}</text>
      <text x="686" y="${y + 54}" class="serif tv">${esc(s.value)}</text>
      <text x="686" y="${y + 70}" class="mono ts">${esc(clip(s.sub, 42))}</text></g>`;
  }).join('');
  const body = `
    <rect x="48" y="36" width="592" height="264" rx="12" class="term"/>
    <path d="M48 48 a12 12 0 0 1 12 -12 H628 a12 12 0 0 1 12 12 V68 H48 Z" fill="#1d0a13"/>
    <circle cx="68" cy="52" r="5" fill="#a2315f"/><circle cx="88" cy="52" r="5" fill="#5a2339"/><circle cx="108" cy="52" r="5" fill="#5a2339"/>
    <text x="344" y="56" text-anchor="middle" class="mono tt">${esc(P.first.toLowerCase())}@portfolio: ~</text>
    ${lines}${tiles}`;
  const css = `
    .term { fill: #0f0509; stroke: #5a2339; }
    .tt { font-size: 11px; fill: #8d6f7c; }
    .tcmd { font-size: 13.5px; fill: ${TEXT}; font-weight: 700; } .tout { font-size: 13px; fill: ${MUTED}; }
    .tile { fill: #1d0a13; stroke: #4a1c30; }
    .tl { font-size: 10px; letter-spacing: .2em; fill: ${ROSE_DIM}; }
    .tv { font-size: 30px; fill: ${TEXT}; } .ts { font-size: 10px; fill: ${MUTED}; }`;
  save('about', shell(W, H, 'About', body, { extraCss: css, gridX: 0.65 }));
}

// ---------- expertise (leadership + AI craft + industries) ----------
function expertise() {
  const W = 1000, H = 380;
  const lead = P.leadership.slice(0, 2).map((t, i) => {
    const y = 70 + i * 104;
    const bars = [0, 1, 2, 3].map(k =>
      `<rect x="${430 + k * 9}" y="${y + 30}" width="5" height="32" rx="2.5" fill="${ROSE}" opacity=".55" class="bar" style="animation-delay:${(k * 0.25 + i * 0.4).toFixed(2)}s"/>`).join('');
    return `<g><rect x="48" y="${y}" width="422" height="92" rx="14" class="tile"/>
      <text x="68" y="${y + 62}" class="serif big">0${i + 1}</text>
      <text x="136" y="${y + 38}" class="mono tl">${i === 0 ? 'STRATEGY' : 'LEADERSHIP'}</text>
      <text x="136" y="${y + 66}" class="serif lt">${esc(clip(t, 26))}</text>
      ${bars}</g>`;
  }).join('');

  let px = 48;
  const inds = P.industries.map(t => {
    const w = Math.ceil(t.length * 7.4 + 28);
    const out = `<rect x="${px}" y="318" width="${w}" height="30" rx="15" class="pill"/><text x="${px + w / 2}" y="337" text-anchor="middle" class="mono pt">${esc(t)}</text>`;
    px += w + 8;
    return out;
  }).join('');

  const craft = P.craft.slice(0, 6).map((t, i) => {
    const x = 520 + (i % 2) * 224, y = 70 + Math.floor(i / 2) * 96;
    return `<g><rect x="${x}" y="${y}" width="212" height="84" rx="12" class="tile"/>
      <text x="${x + 16}" y="${y + 24}" class="mono tl">0${i + 1}</text>
      <circle cx="${x + 194}" cy="${y + 20}" r="3.5" fill="${ROSE}" class="blink" style="animation-delay:${(i * 0.45).toFixed(2)}s"/>
      ${wrap(t, 23, 2).map((l, k) => `<text x="${x + 16}" y="${y + 50 + k * 19}" class="sans ct">${esc(l)}</text>`).join('')}</g>`;
  }).join('');

  const body = `
    <text x="48" y="52" class="mono lab">LEADERSHIP</text>
    <text x="520" y="52" class="mono lab">AI CRAFT</text>
    <text x="48" y="304" class="mono lab">INDUSTRIES</text>
    ${lead}${inds}${craft}
    <clipPath id="grid-clip"><rect x="520" y="70" width="436" height="276"/></clipPath>
    <g clip-path="url(#grid-clip)"><rect x="520" y="70" width="80" height="276" fill="url(#scanc)" class="scanr"/></g>`;
  const css = `
    .lab { font-size: 11px; letter-spacing: .24em; fill: ${ROSE_DIM}; }
    .tile { fill: #1d0a13; stroke: #4a1c30; }
    .tl { font-size: 10px; letter-spacing: .2em; fill: ${ROSE_DIM}; }
    .big { font-size: 46px; fill: none; stroke: ${ROSE}; stroke-opacity: .75; stroke-width: 1; }
    .lt { font-size: 21px; fill: ${TEXT}; }
    .ct { font-size: 15px; fill: ${TEXT}; }
    .pill { fill: #2a1019; stroke: #6b2a44; } .pt { font-size: 12px; fill: #e9b8cd; }
    .bar { transform-box: fill-box; transform-origin: bottom; animation: bars 2.6s ease-in-out infinite; }
    .scanr { animation: scan 6s linear infinite; }`;
  const defs = `<linearGradient id="scanc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${ROSE}" stop-opacity="0"/><stop offset="1" stop-color="${ROSE}" stop-opacity=".14"/></linearGradient>`;
  save('expertise', shell(W, H, 'Expertise', body, { extraCss: css, extraDefs: defs, gridX: 0.5 }));
}

// ---------- course card ----------
function course() {
  const C = P.course;
  if (!C || !C.title) return false;
  const W = 1000, H = 456;
  const pw = t => Math.ceil(t.length * 7.2 + 26);
  const pills = C.audience.map((row, r) => {
    let x = 48;
    return row.map((t, k) => {
      const w = pw(t), y = 242 + r * 38, first = r === 0 && k === 0;
      const out = `<rect x="${x}" y="${y}" width="${w}" height="30" rx="15" class="${first ? 'pill pon' : 'pill'}"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" class="mono ${first ? 'pt pton' : 'pt'}">${esc(t)}</text>`;
      x += w + 8;
      return out;
    }).join('');
  }).join('');

  // small looping diagrams, one per feature
  const dot = (path, dur, begin = 0) => `<circle r="2.6" fill="#fff"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${path}"/></circle>`;
  const icons = [
    // events: one producer fanning out to three consumers
    (x, y) => `<g transform="translate(${x} ${y}) scale(.85)"><path d="M0 0 H26 M26 0 L58 -16 M26 0 H58 M26 0 L58 16" class="wire"/>
      <circle r="5" class="node"/><circle cx="26" r="3.5" fill="${ROSE}"/>
      <circle cx="62" cy="-16" r="4" class="node"/><circle cx="62" r="4" class="node"/><circle cx="62" cy="16" r="4" class="node"/>
      ${dot('M0 0 H26 L58 -16', 2.4)}${dot('M0 0 H26 H58', 2.4, 0.8)}${dot('M0 0 H26 L58 16', 2.4, 1.6)}</g>`,
    // api: request out, response back
    (x, y) => `<g transform="translate(${x} ${y}) scale(.85)"><rect x="-8" y="-11" width="18" height="22" rx="4" class="node"/><rect x="52" y="-11" width="18" height="22" rx="4" class="node"/>
      <path d="M14 -5 H48 M48 5 H14" class="wire"/>
      ${dot('M14 -5 H48', 1.6)}${dot('M48 5 H14', 1.6, 0.8)}</g>`,
    // hybrid: a sync call that also emits an event
    (x, y) => `<g transform="translate(${x} ${y}) scale(.85)"><rect x="-8" y="-11" width="18" height="22" rx="4" class="node"/>
      <path d="M14 0 H34 M34 0 L58 -13 M34 0 L58 13" class="wire"/><path d="M34 0 L58 13" class="wire dash"/>
      <rect x="58" y="-22" width="14" height="16" rx="3.5" class="node"/><circle cx="64" cy="14" r="5" class="node"/>
      ${dot('M14 0 H34 L58 -13', 2.2)}${dot('M14 0 H34 L58 13', 2.2, 1.1)}</g>`,
    // case study: a page being read, line by line
    (x, y) => `<g transform="translate(${x} ${y}) scale(.85)"><rect x="6" y="-20" width="46" height="40" rx="5" class="node"/>
      <path d="M14 -10 H44 M14 0 H38 M14 10 H44" class="wire"/>
      <circle cx="60" cy="-16" r="4" fill="${ROSE}" class="blink"/>
      ${dot('M14 -10 H44 M14 0 H38 M14 10 H44', 3.6)}</g>`,
  ];

  const feats = C.features.map((f, i) => {
    const tall = !!f.chips, x = 520, w = 432;
    const y = 70 + i * 82, h = tall ? 104 : 72;
    let cx = x + 84;
    const chips = (f.chips || []).map(t => {
      const cw = Math.ceil(t.length * 6.6 + 20);
      const out = `<rect x="${cx}" y="${y + 66}" width="${cw}" height="24" rx="12" class="chip"/><text x="${cx + cw / 2}" y="${y + 82}" text-anchor="middle" class="mono cpt">${esc(t)}</text>`;
      cx += cw + 6;
      return out;
    }).join('');
    return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="tile"/>
      ${icons[i % icons.length](x + 13, y + 36)}
      <text x="${x + 84}" y="${y + 28}" class="mono tl">${esc(f.tag)}</text>
      <text x="${x + 84}" y="${y + 52}" class="sans ft">${esc(clip(f.title, 40))}</text>
      <circle cx="${x + w - 18}" cy="${y + 20}" r="3.5" fill="${ROSE}" class="blink" style="animation-delay:${(i * 0.45).toFixed(2)}s"/>
      ${chips}</g>`;
  }).join('');

  const badgeW = C.badge ? Math.ceil(C.badge.length * 6.9 + 24) : 0;
  const badge = C.badge
    ? `<rect x="${472 - badgeW}" y="34" width="${badgeW}" height="26" rx="13" class="badge"/><text x="${472 - badgeW / 2}" y="51" text-anchor="middle" class="mono bdt">${esc(C.badge)}</text>`
    : '';
  const tagline = wrap(C.tagline || '', 58, 3);
  const ctaW = Math.ceil((C.cta || '').length * 8.6 + 58);
  const extras = (C.extras || []).slice(0, 2).map((t, k) =>
    `<circle cx="${48 + ctaW + 22}" cy="${403 + k * 17}" r="2.5" fill="${ROSE}"/><text x="${48 + ctaW + 32}" y="${407 + k * 17}" class="mono ex">${esc(clip(t, 24))}</text>`).join('');

  const body = `
    <text x="48" y="52" class="mono lab">${esc(C.eyebrow || 'COURSE')}</text>
    ${badge}
    <text x="48" y="108" class="serif ctitle">${esc(clip(C.title, 30))}</text>
    <text x="48" y="140" class="serif csub">${esc(clip(C.titleSub || '', 44))}</text>
    ${tagline.map((l, k) => `<text x="48" y="${170 + k * 20}" class="sans ctag">${esc(l)}</text>`).join('')}
    ${pills}
    <rect x="48" y="392" width="${ctaW}" height="38" rx="19" class="cta"/>
    <text x="${48 + ctaW / 2 - 8}" y="416" text-anchor="middle" class="mono ctat">${esc(C.cta || 'VIEW COURSE')}</text>
    <text x="${48 + ctaW - 26}" y="416" class="mono ctat arrow">→</text>
    ${extras}
    <text x="520" y="52" class="mono lab">WHAT YOU’LL LEARN</text>
    ${feats}`;
  const css = `
    .lab { font-size: 11px; letter-spacing: .24em; fill: ${ROSE_DIM}; }
    .badge { fill: #2a1019; stroke: ${ROSE}; stroke-opacity: .6; } .bdt { font-size: 10.5px; letter-spacing: .08em; fill: ${ROSE}; font-weight: 700; }
    .ctitle { font-size: 31px; fill: ${TEXT}; } .csub { font-size: 21px; font-style: italic; fill: ${ROSE_SOFT}; }
    .ctag { font-size: 14px; fill: ${MUTED}; }
    .pill { fill: #2a1019; stroke: #6b2a44; } .pt { font-size: 12px; fill: #e9b8cd; }
    .pon { fill: ${ROSE}; stroke: ${ROSE}; } .pton { fill: #14070d; font-weight: 700; }
    .tile { fill: #1d0a13; stroke: #4a1c30; }
    .tl { font-size: 10px; letter-spacing: .2em; fill: ${ROSE_DIM}; }
    .ft { font-size: 16px; fill: ${TEXT}; }
    .chip { fill: #2a1019; stroke: #6b2a44; } .cpt { font-size: 10.5px; fill: #e9b8cd; }
    .wire { fill: none; stroke: ${ROSE}; stroke-opacity: .55; stroke-width: 1.3; stroke-linecap: round; } .wire.dash { stroke-dasharray: 3 4; }
    .node { fill: #2a1019; stroke: ${ROSE}; stroke-opacity: .8; stroke-width: 1.3; }
    .cta { fill: ${ROSE}; } .ctat { font-size: 12px; letter-spacing: .12em; font-weight: 700; fill: #14070d; }
    .arrow { animation: nudge 1.6s ease-in-out infinite; }
    .ex { font-size: 10.5px; fill: ${MUTED}; }
    @keyframes nudge { 0%,100% { transform: translateX(0); } 50% { transform: translateX(4px); } }`;
  save('course', shell(W, H, `${C.title} ${C.titleSub || ''}`.trim(), body, { extraCss: css, gridX: 0.5 }));
  return true;
}

// ---------- course intro video tile ----------
function courseVideo() {
  const V = P.course && P.course.video;
  if (!V || !V.url) return false;
  const W = 1000, H = 236;
  const fx = 596, fy = 28, fw = 356, fh = 180;   // 16:9 thumbnail frame
  let thumb = `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="12" fill="url(#vph)"/>`;
  if (V.thumb && existsSync(V.thumb)) {
    const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }[extname(V.thumb).toLowerCase()] || 'image/jpeg';
    const b64 = readFileSync(V.thumb).toString('base64');
    thumb = `<g clip-path="url(#vclip)"><image href="data:${mime};base64,${b64}" x="${fx}" y="${fy}" width="${fw}" height="${fh}" preserveAspectRatio="xMidYMid slice"/>
      <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="#b8476f" opacity=".22"/>
      <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#vshade)"/></g>`;
  }
  const body = `
    <text x="48" y="52" class="mono lab">${esc(V.label || 'WATCH THE INTRO')}</text>
    <g transform="translate(86 128)">
      <circle r="30" fill="none" stroke="${ROSE}" class="vring"/>
      <circle r="30" fill="none" stroke="${ROSE}" class="vring" style="animation-delay:1.1s"/>
      <circle r="30" fill="${ROSE}"/>
      <path d="M-8 -13 L15 0 L-8 13 Z" fill="#14070d"/>
    </g>
    <text x="140" y="118" class="serif vt">${esc(clip(V.title || '', 46))}</text>
    <text x="140" y="146" class="serif vs">${esc(clip(V.sub || '', 50))}</text>
    <text x="140" y="176" class="mono vm">${esc(V.meta || 'YOUTUBE')}</text>
    ${thumb}
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="12" fill="none" stroke="#6b2a44"/>
    <g transform="translate(${fx + fw / 2} ${fy + fh / 2 - 6})"><circle r="24" fill="#14070d" fill-opacity=".72" stroke="${ROSE}"/><path d="M-6 -10 L12 0 L-6 10 Z" fill="${ROSE}"/></g>
    <rect x="${fx + 16}" y="${fy + fh - 16}" width="${fw - 32}" height="3" rx="1.5" fill="#fff" opacity=".22"/>
    <rect x="${fx + 16}" y="${fy + fh - 16}" width="${fw - 32}" height="3" rx="1.5" fill="${ROSE}" class="vprog"/>`;
  const css = `
    .lab { font-size: 11px; letter-spacing: .24em; fill: ${ROSE_DIM}; }
    .vt { font-size: 21px; fill: ${TEXT}; } .vs { font-size: 18px; font-style: italic; fill: ${ROSE_SOFT}; }
    .vm { font-size: 10.5px; letter-spacing: .2em; fill: #8d6f7c; }
    .vring { transform-box: fill-box; transform-origin: center; animation: ring 2.2s ease-out infinite; }
    .vprog { transform-box: fill-box; transform-origin: left; animation: vprog 9s linear infinite; }
    @keyframes vprog { from { transform: scaleX(0); } to { transform: scaleX(1); } }`;
  const defs = `<linearGradient id="vph" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a1d3a"/><stop offset="1" stop-color="#1d0a13"/></linearGradient>
    <linearGradient id="vshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="#14070d" stop-opacity="0"/><stop offset="1" stop-color="#14070d" stop-opacity=".7"/></linearGradient>
    <clipPath id="vclip"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="12"/></clipPath>`;
  save('course-video', shell(W, H, `Watch: ${V.title || 'course intro'}`, body, { extraCss: css, extraDefs: defs, grid: false, cx: 0.75, cy: 0.5 }));
  return true;
}

// ---------- social buttons + cards ----------
const iconIn = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect width="22" height="22" rx="4" fill="#fff"/><text x="11" y="17" text-anchor="middle" class="sans" font-size="15" font-weight="800" fill="#0d0508">in</text></g>`;
const iconMail = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="1" y="3" width="22" height="16" rx="2.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M2 5 L12 13 L22 5" fill="none" stroke="#fff" stroke-width="2"/></g>`;

function button(file, icon, label, value) {
  const H = 40;
  const lw = Math.ceil(16 + 24 + 10 + label.length * 9.6 + 18);
  const rw = Math.ceil(value.length * 10.4 + 36);
  const W = lw + rw;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}: ${esc(value)}">
  <style>.sans{font-family:${SANS}} .l{font-size:14px;letter-spacing:.08em;fill:#fff} .v{font-size:13px;font-weight:800;letter-spacing:.07em;fill:#fff}</style>
  <rect width="${lw}" height="${H}" fill="#0d0508"/><rect x="${lw}" width="${rw}" height="${H}" fill="#7a1d44"/>
  ${icon(16, 9)}
  <text x="${16 + 24 + 10}" y="25.5" class="sans l">${esc(label)}</text>
  <text x="${lw + rw / 2}" y="25.5" text-anchor="middle" class="sans v">${esc(value.toUpperCase())}</text>
</svg>
`;
  save(file, svg);
}

function linkCard(file, iconFn, label, value, cta) {
  const W = 490, H = 130;
  const body = `
    <rect x="28" y="37" width="56" height="56" rx="14" fill="#2a1019" stroke="${ROSE}" stroke-opacity=".6"/>
    <g transform="translate(40 49) scale(1.17)">${iconFn === 'in'
      ? `<rect width="22" height="22" rx="4" fill="${ROSE}"/><text x="11" y="17" text-anchor="middle" class="sans" font-size="15" font-weight="800" fill="#14070d">in</text>`
      : `<rect x="1" y="3" width="22" height="16" rx="2.5" fill="none" stroke="${ROSE}" stroke-width="2"/><path d="M2 5 L12 13 L22 5" fill="none" stroke="${ROSE}" stroke-width="2"/>`}</g>
    <text x="108" y="48" class="mono tl">${esc(label)}</text>
    <text x="108" y="80" class="serif cv">${esc(clip(value, 28))}</text>
    <text x="108" y="106" class="mono cta">${esc(cta)} →</text>`;
  const css = `
    .tl { font-size: 10.5px; letter-spacing: .22em; fill: ${ROSE_DIM}; }
    .cv { font-size: 24px; fill: ${TEXT}; } .cta { font-size: 11px; letter-spacing: .16em; fill: ${ROSE}; }`;
  save(file, shell(W, H, `${label}: ${value}`, body, { extraCss: css, gridX: 0.7 }));
}

// ---------- README ----------
// ---------- Toptal hexagonal credential badge ----------
function toptalBadge() {
  if (!P.toptal) return false;
  // Hex: outer light-blue ring, inner blue gradient. 190×220 viewBox, same polygon proportions as the brand's clip-path.
  // Outer  polygon(50%,0  100%,24%  100%,76%  50%,100%  0,76%  0,24%) at 190×220
  const oHex = '95,0 190,52.8 190,167.2 95,220 0,167.2 0,52.8';
  // Inner (inset ~6 px by scaling to 94.7% around centroid 95,110)
  const iHex = '95,6 184,55.9 184,164.1 95,214 6,164.1 6,55.9';

  // Stars SVG paths from the original Toptal HTML (viewBox 0 0 60 17)
  const starPath = 'm20.85 6.38 6.06-.89 2.72-5.49 2.71 5.49 6.06.89-4.39 4.28 1.04 6.03-5.42-2.85-5.43 2.85 1.04-6.03zm33.06 7.17 1.85-.27.82-1.67.83 1.67 1.84.27-1.33 1.31.31 1.83-1.65-.87-1.66.87.32-1.83zm-3.38-3.01-3.61-.52-1.61-3.26-1.62 3.26-3.6.52 2.6 2.55-.61 3.59 3.23-1.69 3.21 1.69-.61-3.59zm-45.19 3.01-1.85-.27-.82-1.67-.83 1.67-1.84.27 1.33 1.31-.31 1.83 1.65-.87 1.65.87-.31-1.83zm3.38-3.01 3.61-.52 1.61-3.26 1.61 3.26 3.61.52-2.6 2.55.61 3.59-3.23-1.69-3.22 1.69.62-3.59z';

  // Toptal wordmark paths (viewBox 0 0 108 30)
  const wordPath1 = 'm8.11 0 6.71 6.7c.05.05.09.1.15.15l5.85 5.85-9.51 9.46 4.35 4.36-2.91 2.89-6.66-6.66c-.08-.07-.16-.15-.24-.23l-5.85-5.84 9.48-9.43-4.32-4.31zm4.25 10.5c-.09-.02-.18-.02-.26 0-.09.03-.16.07-.32.22l-5.41 5.39c-.16.16-.2.23-.22.31-.03.09-.03.18 0 .26.02.09.07.17.22.32l1.72 1.72c.15.15.22.19.31.22.09.02.17.02.26 0 .09-.03.16-.07.31-.22l5.41-5.39c.16-.15.2-.23.23-.31.02-.09.02-.17 0-.26s-.07-.16-.22-.31l-1.72-1.72c-.15-.16-.23-.2-.31-.23z';
  const wordPath2 = 'm62.65 7.76c2.11 0 3.91.82 5.34 2.4 1.46 1.53 2.19 3.64 2.18 6.26 0 2.56-.75 4.8-2.24 6.38-1.47 1.57-3.34 2.37-5.58 2.37-1.93-.01-3.68-.7-4.84-1.89l-.16-.17-.01 6.75-3.82-.01v-.28l.04-21.61h3.8l-.01 2.64c1.25-1.41 3.26-2.84 5.3-2.84zm24.45.06c2.18 0 3.68.49 4.84 1.44 1.11.92 1.7 2.56 1.75 4.29v.26l-.02 11.14h-3.87v-.46c0-.48 0-.97 0-1.47-1.12 1.55-2.68 2.3-4.76 2.3-1.65 0-3.05-.5-4.07-1.43-1.03-.94-1.58-2.23-1.58-3.73.02-2.83 2.02-4.79 5.52-5.4l.27-.05 4.64-.73v-.37c0-.78-.23-1.72-.69-2.11-.47-.4-1.04-.73-2.03-.73-2.73 0-3.29 2.01-3.32 3.02v.09l-3.42.04c0-1.49.69-3.42 2.08-4.63 1.12-.97 2.75-1.42 4.33-1.47h.3zm-14.98-4.36h3.81l-.01 4.56h3.53v3.18l-3.54-.01-.01 8.54c0 .94.19 1.56.6 1.85.43.3 1.3.02 1.3.02l.34 3.32s-1.2.31-1.96.31c-.99 0-1.84-.25-2.49-.75-1.06-.8-1.6-2.2-1.6-4.17l.02-9.12-3.19-3.19 3.2.01zm-22.46 6.8c1.1 1.13 2.41 3.14 2.4 6.26-.01 3.11-1.32 5.11-2.41 6.24-1.5 1.54-3.54 2.42-5.59 2.42-.08 0-.16 0-.25-.01-2.19-.01-4.13-.79-5.75-2.33-1.63-1.55-2.46-3.68-2.46-6.36s.84-4.82 2.47-6.36c1.62-1.53 3.55-2.3 5.75-2.3 2.17-.07 4.29.83 5.84 2.44zm-8.81-7.04v3.77l-7.36.01.02 17.97-3.97-.01v-.34l.03-17.63h-7.51l.01-3.77zm54.68.25 3.42.01v.09l-.03 21.38-3.42-.01v-.1zm-5.71 13.58-3.81.64c-1.86.32-2.72 1.04-2.73 2.3-.01 1.15.81 1.92 2.09 1.99h.16.02c2.44 0 4.17-1.9 4.26-4.67l.01-.22zm-46.02-5.84c-1.28 0-2.39.49-3.29 1.47-.88.96-1.33 2.24-1.33 3.81 0 1.58.45 2.86 1.33 3.82.89.98 2 1.47 3.28 1.48 1.3 0 2.42-.49 3.31-1.47.9-.98 1.35-2.26 1.36-3.81.01-1.56-.45-2.84-1.35-3.82s-2.01-1.48-3.31-1.48zm17.94.12h-.02c-1.28 0-2.34.46-3.24 1.43-.9.94-1.35 2.16-1.36 3.63 0 1.49.45 2.83 1.35 3.8.92.95 1.98 1.42 3.25 1.42 1.29 0 2.38-.48 3.25-1.41.91-.97 1.35-2.3 1.36-3.79 0-1.48-.46-2.7-1.34-3.63-.87-.96-1.96-1.45-3.25-1.45z';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="190" height="220" viewBox="0 0 190 220" role="img" aria-label="Toptal — Top 3% Talent · Hire me">
  <defs>
    <linearGradient id="hexbg" x1="0.18" y1="0" x2="0.82" y2="1">
      <stop offset="0%" stop-color="#0667ff"/><stop offset="40%" stop-color="#204ecf"/><stop offset="100%" stop-color="#0f256e"/>
    </linearGradient>
    <clipPath id="hxclip"><polygon points="${iHex}"/></clipPath>
  </defs>
  <!-- Outer light-blue ring -->
  <polygon points="${oHex}" fill="#25a9ef"/>
  <!-- Inner gradient hex -->
  <polygon points="${iHex}" fill="url(#hexbg)"/>
  <!-- Content clipped to inner hex -->
  <g clip-path="url(#hxclip)">
    <!-- Stars row (Toptal stars SVG, viewBox 0 0 60 17, displayed at 72×20 centered) -->
    <svg x="59" y="38" width="72" height="20" viewBox="0 0 60 17" xmlns="http://www.w3.org/2000/svg">
      <path d="${starPath}" fill="#fff"/>
    </svg>
    <!-- TOP 3% TALENT -->
    <text x="95" y="80" font-family="Arial,Helvetica,sans-serif" font-size="13" font-weight="700" fill="#fff" text-anchor="middle" letter-spacing="0.4">TOP 3% TALENT</text>
    <!-- Separator -->
    <line x1="32" y1="91" x2="158" y2="91" stroke="#25a9ef" stroke-width="1"/>
    <!-- Vetted by -->
    <text x="95" y="112" font-family="Arial,Helvetica,sans-serif" font-size="11" fill="#fff" fill-opacity="0.8" text-anchor="middle">Vetted by</text>
    <!-- Toptal wordmark (viewBox 0 0 108 30, width 100, centered at x=45..145) -->
    <svg x="45" y="120" width="100" height="28" viewBox="0 0 108 30" xmlns="http://www.w3.org/2000/svg">
      <g clip-rule="evenodd" fill="#fff" fill-rule="evenodd">
        <path d="${wordPath1}"/>
        <path d="${wordPath2}"/>
      </g>
    </svg>
    <!-- Hire me pill -->
    <rect x="53" y="162" width="84" height="22" rx="5" fill="#296bff"/>
    <text x="95" y="177" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="500" fill="#fff" text-anchor="middle">Hire me</text>
  </g>
</svg>`;

  writeFileSync(`${OUT}/toptal-badge.svg`, svg);
  return true;
}

function readme() {
  let block = '<!--SHOWCASE:START-->\n<!--SHOWCASE:END-->';
  if (existsSync('README.md')) {
    const m = readFileSync('README.md', 'utf8').match(/<!--SHOWCASE:START-->[\s\S]*?<!--SHOWCASE:END-->/);
    if (m) block = m[0];
  }
  const img = (f, alt, extra = 'width="100%"') => `<img src="assets/${f}.svg" alt="${esc(alt)}" ${extra}>`;
  const md = `<div align="center">

${img('hero', `${P.first} ${P.last} — ${P.title}`)}

<a href="${P.linkedin}">${img('btn-linkedin', 'LinkedIn', '')}</a>
<a href="mailto:${P.email}">${img('btn-email', 'Email', '')}</a>
${P.toptal ? `\n<a href="${esc(P.toptal)}"><img src="assets/toptal-badge.svg" alt="Toptal — Top 3% Talent · Hire me" width="160"></a>` : ''}

${img('sec-about', 'About')}

${img('about', 'About me')}

${img('sec-expertise', 'Expertise')}

${img('expertise', 'Expertise')}

${img('sec-work', 'Selected work')}

${block}
${HAS_COURSE ? `
${img('sec-course', 'Course')}

<a href="${P.course.url}">${img('course', `${P.course.title} ${P.course.titleSub || ''}`.trim())}</a>
${HAS_VIDEO ? `
<a href="${P.course.video.url}">${img('course-video', `Watch: ${P.course.video.title || 'course intro'}`)}</a>
` : ''}` : ''}
${img('sec-connect', 'Connect')}

<a href="${P.linkedin}">${img('card-linkedin', 'LinkedIn', 'width="49%"')}</a>
<a href="mailto:${P.email}">${img('card-email', 'Email', 'width="49%"')}</a>

</div>
`;
  writeFileSync('README.md', md);
}

hero();
toptalBadge();
header('sec-about', '01', 'ABOUT', [["Hello, I'm ", false], [P.first, true], ['.', false]], 'WHO I AM');
header('sec-expertise', '02', 'EXPERTISE', [['What I ', false], ['lead & build', true], ['.', false]], 'STRATEGY · AI CRAFT · INDUSTRIES');
header('sec-work', '03', 'SELECTED WORK', [['Things I’ve ', false], ['built', true], ['.', false]], 'LATEST REPOSITORIES · AUTO-UPDATED');
const HAS_COURSE = course();
const HAS_VIDEO = HAS_COURSE && courseVideo();
if (HAS_COURSE) header('sec-course', '04', 'COURSE', [['Learn ', false], ['with me', true], ['.', false]], 'MASTERCLASS · ON TOPMATE');
header('sec-connect', HAS_COURSE ? '05' : '04', 'CONNECT', [['Let’s ', false], ['talk', true], ['.', false]], 'FIND ME ONLINE');
about();
expertise();
button('btn-linkedin', iconIn, 'LINKEDIN', P.linkedinHandle);
button('btn-email', iconMail, 'EMAIL', P.email);
linkCard('card-linkedin', 'in', 'LINKEDIN', `in/${P.linkedinHandle}`, 'VIEW PROFILE');
linkCard('card-email', 'mail', 'EMAIL', P.email, 'SEND A MESSAGE');
readme();
console.log('Wrote assets/*.svg and README.md');
