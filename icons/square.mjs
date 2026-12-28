// Square launcher icon (his composition) + maskable fallback, exported at all sizes.
import { writeFileSync } from 'node:fs';

const INK = '#0D0E10', OR = '#FF4D1C', IV = '#EFE9DC';
const OR_L = '#FFB27A', OR_M = '#FF7A3D';
const IV_D = '#C9C2B2', IV_DD = '#A9A292';

const bulb = (cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${s}) translate(-256 -256)">
  ${[[-75, 138, 186], [-50, 136, 184], [-25, 134, 180], [0, 132, 178], [25, 134, 180], [50, 136, 184], [75, 138, 186]]
    .map(([deg, r1, r2]) => {
      const a = (deg * Math.PI) / 180;
      const x1 = 256 + r1 * Math.sin(a), y1 = 196 - r1 * Math.cos(a);
      const x2 = 256 + r2 * Math.sin(a), y2 = 196 - r2 * Math.cos(a);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${OR}" stroke-width="24" stroke-linecap="round"/>`;
    }).join('')}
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

const defs = `<defs>
  <linearGradient id="glass" x1="0.1" y1="0" x2="0.5" y2="1">
    <stop offset="0" stop-color="${OR_L}"/><stop offset="0.5" stop-color="${OR_M}"/><stop offset="1" stop-color="${OR}"/>
  </linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${IV_DD}"/><stop offset="0.3" stop-color="${IV}"/>
    <stop offset="0.62" stop-color="${IV_D}"/><stop offset="1" stop-color="${IV_DD}"/>
  </linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFC46B"/><stop offset="0.45" stop-color="${OR}"/><stop offset="1" stop-color="#FFC46B"/>
  </linearGradient>
</defs>`;

const word = (size, y, ls) => `<text x="256" y="${y}" text-anchor="middle" font-family="Liberation Sans, Arial, sans-serif" font-weight="700" font-size="${size}" letter-spacing="${ls}"><tspan fill="${OR}">HATO</tspan><tspan fill="${IV}">SAL</tspan></text>`;

// --- main square icon: his composition, cleaned up ---------------------
const square = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  ${defs}
  <rect width="512" height="512" rx="112" fill="${INK}"/>
  <rect x="7" y="7" width="498" height="498" rx="106" fill="none" stroke="url(#gold)" stroke-width="11"/>
  ${bulb(256, 214, 0.66)}
  ${word(62, 400, 2)}
  <rect x="62" y="424" width="388" height="7" rx="3.5" fill="${OR}"/>
</svg>`;

// --- maskable fallback: same art, all inside the 80% safe circle -------
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  ${defs}
  <rect width="512" height="512" fill="${INK}"/>
  <g transform="translate(256 256) scale(0.78) translate(-256 -256)">
    ${bulb(256, 200, 0.62)}
    ${word(56, 396, 2)}
    <rect x="74" y="418" width="364" height="7" rx="3.5" fill="${OR}"/>
  </g>
</svg>`;

writeFileSync('/workspace/app/icons/icon-square.svg', square);
writeFileSync('/workspace/app/icons/icon-maskable.svg', maskable);
console.log('square + maskable written');
