// Clean vector recreation of Amier's bulb + tie icon.
import { writeFileSync } from 'node:fs';

const INK = '#0D0E10', OR = '#FF4D1C', IV = '#EFE9DC';
const OR_L = '#FFB27A', OR_M = '#FF7A3D';
const IV_D = '#C9C2B2', IV_DD = '#A9A292';

// --- the bulb art, drawn in a 512 box (version B proportions) -----------
const bulbArt = `
  <g>
    ${[
      [-75, 138, 186], [-50, 136, 184], [-25, 134, 180], [0, 132, 178],
      [25, 134, 180], [50, 136, 184], [75, 138, 186],
    ].map(([deg, r1, r2]) => {
      const a = (deg * Math.PI) / 180;
      const cx = 256, cy = 196;
      const x1 = cx + r1 * Math.sin(a), y1 = cy - r1 * Math.cos(a);
      const x2 = cx + r2 * Math.sin(a), y2 = cy - r2 * Math.cos(a);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${OR}" stroke-width="24" stroke-linecap="round"/>`;
    }).join('')}

    <defs>
      <linearGradient id="glass" x1="0.1" y1="0" x2="0.5" y2="1">
        <stop offset="0" stop-color="${OR_L}"/>
        <stop offset="0.5" stop-color="${OR_M}"/>
        <stop offset="1" stop-color="${OR}"/>
      </linearGradient>
      <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${IV_DD}"/>
        <stop offset="0.3" stop-color="${IV}"/>
        <stop offset="0.62" stop-color="${IV_D}"/>
        <stop offset="1" stop-color="${IV_DD}"/>
      </linearGradient>
    </defs>

    <path d="M256 88 C322 88 376 142 376 206 C376 250 350 274 330 296 C322 306 318 312 318 318 L194 318 C194 312 190 306 182 296 C162 274 136 250 136 206 C136 142 190 88 256 88 Z" fill="url(#glass)"/>
    <path d="M180 122 C198 102 224 90 250 89" fill="none" stroke="${IV}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>

    <path d="M228 142 L284 142 L270 184 L242 184 Z" fill="${INK}"/>
    <path d="M242 184 L270 184 L290 266 L256 302 L222 266 Z" fill="${INK}"/>

    <ellipse cx="196" cy="168" rx="30" ry="46" transform="rotate(-26 196 168)" fill="${IV}" opacity="0.4"/>

    <rect x="200" y="316" width="112" height="90" rx="10" fill="url(#metal)"/>
    <rect x="200" y="330" width="112" height="8" fill="${IV_DD}" opacity="0.85"/>
    <rect x="200" y="348" width="112" height="8" fill="${IV_DD}" opacity="0.85"/>
    <rect x="200" y="366" width="112" height="8" fill="${IV_DD}" opacity="0.85"/>
    <rect x="200" y="384" width="112" height="8" fill="${IV_DD}" opacity="0.85"/>
    <ellipse cx="256" cy="404" rx="26" ry="10" fill="${INK}"/>
  </g>`;

// version A: art scaled up and moved so the wordmark sits inside the safe circle
const ART_SCALE_A = 0.683;
const artA = `<g transform="translate(81 17) scale(${ART_SCALE_A})">${bulbArt}</g>`;

const wordA = `
  <text x="256" y="360" text-anchor="middle" font-family="Liberation Sans, Arial, sans-serif" font-weight="700" font-size="46" letter-spacing="1">
    <tspan fill="${OR}">HATO</tspan><tspan fill="${IV}">SAL</tspan>
  </text>`;

const svgWrap = (inner, id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs><clipPath id="${id}"><circle cx="256" cy="256" r="256"/></clipPath></defs>
  <g clip-path="url(#${id})">
    <rect width="512" height="512" fill="${INK}"/>
    ${inner}
  </g>
</svg>`;

const iconA = svgWrap(artA + wordA, 'ca');
const iconB = svgWrap(bulbArt, 'cb');

writeFileSync('/workspace/app/icons/logo-A.svg', iconA);
writeFileSync('/workspace/app/icons/logo-B.svg', iconB);

// --- preview page ------------------------------------------------------
const tile = (label, inner, mask, screen, screenBg, labelColor) => {
  const maskCss = mask === 'circle'
    ? 'border-radius:50%'
    : 'border-radius:26%';
  return `<div class="tile" style="background:${screenBg}">
    <div class="icon" style="${maskCss};overflow:hidden">${inner}</div>
    <div class="name" style="color:${labelColor}">هتوصل</div>
  </div>`;
};

const lightBg = 'linear-gradient(160deg,#F4F4F6,#DCDCE2)';
const darkBg = 'linear-gradient(160deg,#24262B,#101114)';

const tileFor = (which, mask, theme) => {
  const inner = which === 'A' ? iconA : iconB;
  return tile('هتوصل', inner, mask, theme, theme === 'light' ? lightBg : darkBg, theme === 'light' ? '#2A2C31' : '#EFE9DC');
};

const grid = `
  <div class="row">
    ${tileFor('A', 'circle', 'light')}
    ${tileFor('A', 'circle', 'dark')}
    ${tileFor('A', 'squircle', 'light')}
    ${tileFor('A', 'squircle', 'dark')}
  </div>
  <div class="row">
    ${tileFor('B', 'circle', 'light')}
    ${tileFor('B', 'circle', 'dark')}
    ${tileFor('B', 'squircle', 'light')}
    ${tileFor('B', 'squircle', 'dark')}
  </div>`;

writeFileSync('/workspace/app/icons/logo-preview.html', `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0D0E10;font-family:system-ui,sans-serif;padding:24px;width:1120px}
  .head{color:#EFE9DC;margin-bottom:18px}
  .head b{font-size:22px}
  .head div{color:#9C9C96;font-size:12.5px;margin-top:6px}
  .row{display:flex;gap:14px;margin-bottom:16px}
  .row:first-of-type{}
  .tile{width:262px;height:300px;border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
  .icon{width:150px;height:150px}
  .icon svg{width:150px;height:150px;display:block}
  .name{font-size:13px;font-weight:600}
  .lab{color:#9C9C96;font-size:11px;margin-top:2px;text-align:center}
</style></head><body>
  <div class="head"><b>الأيقونة على الموبايل — نسختين</b>
    <div>الصف الأول: النسخة أ (بالكلمة) · الصف التاني: النسخة ب (اللمبة بس) — كل واحدة على دايرة ومربع مدوّر، على شاشة فاتحة وغامقة.</div>
  </div>
  ${grid}
</body></html>`);

console.log('svg + preview written');


// maskable: everything inside the 80% safe circle (r = 205 of 512)
const ART_SCALE_M = 0.60;
const maskable = svgWrap(`<g transform="translate(102 26) scale(${ART_SCALE_M})">${bulbArt}</g>` +
  `<text x="256" y="352" text-anchor="middle" font-family="Liberation Sans, Arial, sans-serif" font-weight="700" font-size="42" letter-spacing="1"><tspan fill="${OR}">HATO</tspan><tspan fill="${IV}">SAL</tspan></text>`, 'cm');
writeFileSync('/workspace/app/icons/logo-maskable.svg', maskable);
