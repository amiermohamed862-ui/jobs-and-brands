// Generates 50 HATOSAL icon designs + the /icons-lab/ gallery page.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';

const OUT = '/workspace/app/docs/icons-lab';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const INK = '#0D0E10', OR = '#FF4D1C', IV = '#EFE9DC';
const LAT = 'Liberation Sans, Arial, sans-serif';
const ARF = 'Noto Kufi Arabic, sans-serif';

// colour schemes: bg, word, accent1, accent2
const S = {
  A: { bg: INK, w: IV, a1: OR, a2: IV },
  B: { bg: OR, w: INK, a1: INK, a2: IV },
  C: { bg: IV, w: INK, a1: OR, a2: INK },
  D: { bg: INK, w: OR, a1: IV, a2: OR },
  E: { bg: OR, w: IV, a1: INK, a2: IV },
  F: { bg: IV, w: OR, a1: INK, a2: OR },
};

const word = (t, y, size, fill, x = 200) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="${LAT}" font-weight="700" font-size="${size}" fill="${fill}">${t}</text>`;
const arWord = (t, y, size, fill) =>
  `<text x="200" y="${y}" text-anchor="middle" font-family="${ARF}" font-weight="800" font-size="${size}" fill="${fill}">${t}</text>`;

const arrows = (cx, cy, s, c1, c2) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -262)">
    <g transform="rotate(-40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${c1}"/></g>
    <g transform="rotate(40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${c2}"/></g>
  </g>`;
const boxArrow = (cx, cy, s, c) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <path d="M110 196 L110 300 L300 300 L300 196" fill="none" stroke="${c}" stroke-width="34" stroke-linecap="square"/>
    <path d="M206 262 L206 96" stroke="${c}" stroke-width="34" stroke-linecap="square"/>
    <path d="M150 148 L206 88 L262 148" fill="none" stroke="${c}" stroke-width="34" stroke-linecap="square" stroke-linejoin="miter"/>
  </g>`;
const arch = (cx, cy, s, c) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <path d="M104 300 V190 H140 V154 H260 V190 H296 V300" fill="none" stroke="${c}" stroke-width="34" stroke-linejoin="miter"/>
  </g>`;
const gateWindow = (cx, cy, s, c, fill) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <path d="M104 300 V190 H140 V154 H260 V190 H296 V300" fill="none" stroke="${c}" stroke-width="34" stroke-linejoin="miter"/>
    <rect x="172" y="200" width="56" height="100" fill="${fill}"/>
  </g>`;
const bars = (cx, cy, s, c1, c2, c3) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <rect x="120" y="240" width="40" height="70" rx="6" fill="${c1}"/>
    <rect x="180" y="196" width="40" height="114" rx="6" fill="${c2}"/>
    <rect x="240" y="150" width="40" height="160" rx="6" fill="${c3}"/>
  </g>`;
const pathRoad = (cx, cy, s, c1, c2) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <path d="M200 340 L200 210" stroke="${c1}" stroke-width="26" stroke-linecap="round"/>
    <path d="M200 214 L140 148" stroke="${c2}" stroke-width="26" stroke-linecap="round"/>
    <path d="M200 214 L260 148" stroke="${c1}" stroke-width="26" stroke-linecap="round"/>
  </g>`;
const keyhole = (cx, cy, s, c1, c2) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <circle cx="200" cy="176" r="62" fill="${c1}"/>
    <path d="M176 216 L150 300 H250 L224 216 Z" fill="${c1}"/>
    <circle cx="200" cy="176" r="26" fill="${c2}"/>
  </g>`;
const steps = (cx, cy, s, c1, c2) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <path d="M110 300 H180 V250 H250 V200 H290 V300 H110 Z" fill="${c1}"/>
    <path d="M110 300 H180 V250 H250 V200 H290" fill="none" stroke="${c2}" stroke-width="10"/>
  </g>`;
const spark = (cx, cy, s, c) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <path d="M200 96 l22 60 l60 22 l-60 22 l-22 60 l-22 -60 l-60 -22 l60 -22 Z" fill="${c}"/>
  </g>`;
const rings = (cx, cy, s, c1, c2) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <circle cx="200" cy="200" r="120" fill="none" stroke="${c1}" stroke-width="12"/>
    <circle cx="200" cy="200" r="92" fill="none" stroke="${c2}" stroke-width="8" stroke-dasharray="2 12" stroke-linecap="round"/>
  </g>`;
const chevrons = (cx, cy, s, c) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <path d="M120 150 L180 200 L120 250" fill="none" stroke="${c}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M280 150 L220 200 L280 250" fill="none" stroke="${c}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
const brackets = (cx, cy, s, c) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <path d="M120 140 H80 V260 H120" fill="none" stroke="${c}" stroke-width="20" stroke-linecap="square"/>
    <path d="M280 140 H320 V260 H280" fill="none" stroke="${c}" stroke-width="20" stroke-linecap="square"/>
  </g>`;
const frameBox = (cx, cy, s, c, w = 16) => `
  <g transform="translate(${cx} ${cy}) scale(${s}) translate(-200 -200)">
    <rect x="60" y="140" width="280" height="130" rx="22" fill="none" stroke="${c}" stroke-width="${w}"/>
  </g>`;
const barUnder = (y, w, h, c) => `<rect x="${200 - w / 2}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`;
const barOver = (y, w, h, c) => `<rect x="${200 - w / 2}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`;
const tiltGroup = (inner, deg = -8) => `<g transform="rotate(${deg} 200 200)">${inner}</g>`;

const mask = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
<defs><clipPath id="c"><circle cx="200" cy="200" r="200"/></clipPath></defs>
<g clip-path="url(#c)">${inner}</g></svg>`;

// ---- 50 designs -------------------------------------------------------
const list = [];
const add = (name, svg, note) => list.push({ n: list.length + 1, name, svg, note });
const bgOf = s => `<rect width="400" height="400" fill="${s.bg}"/>`;

// 1-6 wordmark alone / with rules
add('الكلمة لوحدها', bgOf(S.A) + word('HATOSAL', 224, 50, S.A.w), 'أنضف شكل: الكلمة بس');
add('الكلمة لوحدها · برتقالي', bgOf(S.B) + word('HATOSAL', 224, 50, S.B.w), 'نفس الشكل على برتقالي');
add('الكلمة لوحدها · عاجي', bgOf(S.C) + word('HATOSAL', 224, 50, S.C.w), 'نفس الشكل على عاجي');
add('الكلمة · برتقالي فاتح', bgOf(S.D) + word('HATOSAL', 224, 50, S.D.w), 'الكلمة نفسها برتقالي على فحمي');
add('الكلمة + خط تحتها', bgOf(S.A) + word('HATOSAL', 214, 48, S.A.w) + barUnder(240, 240, 22, S.A.a1), 'خط تقيل تحت الكلمة');
add('الكلمة + خط فوقها', bgOf(S.C) + barOver(150, 240, 22, S.C.a1) + word('HATOSAL', 232, 48, S.C.w), 'الخط فوق بدل تحت');

// 7-10 arrows
add('سهمين فوق', bgOf(S.A) + arrows(200, 130, 0.34, S.A.a1, S.A.a2) + word('HATOSAL', 252, 46, S.A.w), 'سهمين فوق الكلمة');
add('سهمين فوق · برتقالي', bgOf(S.B) + arrows(200, 130, 0.34, S.B.a1, S.B.a2) + word('HATOSAL', 252, 46, S.B.w), 'نفس التركيب على برتقالي');
add('سهمين تحت', bgOf(S.C) + word('HATOSAL', 196, 46, S.C.w) + arrows(200, 296, 0.32, S.C.a1, S.C.a2), 'الكلمة فوق والسهمين تحت');
add('سهمين تحت · فحمي/برتقالي', bgOf(S.D) + word('HATOSAL', 196, 46, S.D.w) + arrows(200, 296, 0.32, S.D.a1, S.D.a2), 'الكلمة برتقالي والسهمين عاجي/برتقالي');

// 11-13 box arrow
add('سهم من صندوق فوق', bgOf(S.A) + boxArrow(200, 128, 0.30, S.A.a1) + word('HATOSAL', 254, 46, S.A.w), 'سهم طالع من صندوق فوق الكلمة');
add('سهم من صندوق تحت · برتقالي', bgOf(S.B) + word('HATOSAL', 192, 46, S.B.w) + boxArrow(200, 292, 0.30, S.B.a1), 'الكلمة فوق والسهم تحت');
add('سهم من صندوق تحت · عاجي', bgOf(S.C) + word('HATOSAL', 192, 46, S.C.w) + boxArrow(200, 292, 0.30, S.C.a1), 'نفس التركيب على عاجي');

// 14-18 frames / arch / gate
add('الكلمة جوه برواز', bgOf(S.A) + frameBox(200, 200, 1, S.A.a1) + word('HATOSAL', 218, 42, S.A.w), 'الكلمة محبوسة في برواز برتقالي');
add('الكلمة جوه برواز · عاجي', bgOf(S.C) + frameBox(200, 200, 1, S.C.a1) + word('HATOSAL', 218, 42, S.C.w), 'برواز برتقالي على عاجي');
add('الكلمة تحت قوس', bgOf(S.A) + arch(200, 150, 0.52, S.A.a1) + word('HATOSAL', 268, 44, S.A.w), 'قوس كوفي فوق الكلمة');
add('الكلمة تحت قوس · برتقالي', bgOf(S.B) + arch(200, 150, 0.52, S.B.a1) + word('HATOSAL', 268, 44, S.B.w), 'قوس فحمي على برتقالي');
add('الكلمة في بوابة', bgOf(S.A) + gateWindow(200, 152, 0.58, S.A.a2, S.A.a1) + word('HATOSAL', 276, 42, S.A.w), 'بوابة بفتحة برتقالي');

// 19-22 monograms
add('H كبير + الكلمة', bgOf(S.A) + word('H', 186, 132, S.A.a1) + word('HATOSAL', 258, 34, S.A.w), 'حرف H برتقالي كبير فوق الكلمة');
add('H كبير + الكلمة · برتقالي', bgOf(S.B) + word('H', 186, 132, S.B.a1) + word('HATOSAL', 258, 34, S.B.w), 'حرف H فحمي كبير');
add('عربي + لاتيني', bgOf(S.C) + arWord('هتوصل', 172, 46, S.C.a1) + word('HATOSAL', 250, 40, S.C.w), 'الاسم بالعربي فوق واللاتيني تحت');
add('عربي + لاتيني · فحمي', bgOf(S.A) + arWord('هتوصل', 172, 46, S.A.a1) + word('HATOSAL', 250, 40, S.A.w), 'نفس الفكرة على فحمي');

// 23-24 sticker tilt
add('ستيكر مايل · برتقالي', bgOf(S.B) + tiltGroup(`<rect x="58" y="150" width="284" height="112" rx="18" fill="${IV}"/>` + word('HATOSAL', 224, 42, INK)) , 'لوحة عاجية مايلة على برتقالي');
add('ستيكر مايل · فحمي', bgOf(S.A) + tiltGroup(`<rect x="58" y="150" width="284" height="112" rx="18" fill="${OR}"/>` + word('HATOSAL', 224, 42, INK)), 'لوحة برتقالية مايلة على فحمي');

// 25-26 badge rings
add('باج · دايرة كاملة', bgOf(S.A) + `<circle cx="200" cy="200" r="132" fill="none" stroke="${S.A.a1}" stroke-width="16"/>` + word('HATOSAL', 216, 40, S.A.w), 'دايرة برتقالي حوالين الكلمة');
add('باج · دايرة منقّطة', bgOf(S.C) + `<circle cx="200" cy="200" r="132" fill="none" stroke="${S.C.a1}" stroke-width="12"/>` + `<circle cx="200" cy="200" r="110" fill="none" stroke="${S.C.a1}" stroke-width="6" stroke-dasharray="2 13" stroke-linecap="round"/>` + word('HATOSAL', 216, 38, S.C.w), 'دايرتين، واحدة منقّطة');

// 27-28 rising bars
add('أعمدة صاعدة تحت', bgOf(S.A) + word('HATOSAL', 186, 44, S.A.w) + bars(200, 268, 0.46, S.A.a1, S.A.a2, S.A.a1), 'أعمدة صاعدة تحت الكلمة');
add('أعمدة صاعدة · برتقالي', bgOf(S.B) + word('HATOSAL', 186, 44, S.B.w) + bars(200, 268, 0.46, S.B.a1, S.B.a2, S.B.a1), 'نفس التركيب على برتقالي');

// 29-30 road
add('طريق متفرّع ورا الكلمة', bgOf(S.A) + pathRoad(200, 246, 0.66, S.A.a1, S.A.a2) + word('HATOSAL', 176, 44, S.A.w), 'طريق متفرّع تحت الكلمة');
add('طريق متفرّع · عاجي', bgOf(S.C) + pathRoad(200, 246, 0.66, S.C.a1, S.C.a2) + word('HATOSAL', 176, 44, S.C.w), 'نفس التركيب على عاجي');

// 31-32 keyhole
add('خرم مفتاح فوق', bgOf(S.A) + keyhole(200, 148, 0.40, S.A.a1, S.A.bg) + word('HATOSAL', 268, 44, S.A.w), 'خرم مفتاح فوق الكلمة');
add('خرم مفتاح · برتقالي', bgOf(S.B) + keyhole(200, 148, 0.40, S.B.a1, S.B.bg) + word('HATOSAL', 268, 44, S.B.w), 'خرم مفتاح فحمي');

// 33-34 steps
add('سلّم صاعد تحت', bgOf(S.A) + word('HATOSAL', 178, 44, S.A.w) + steps(200, 272, 0.52, S.A.a1, S.A.a2), 'سلّم صاعد تحت الكلمة');
add('سلّم صاعد · عاجي', bgOf(S.C) + word('HATOSAL', 178, 44, S.C.w) + steps(200, 272, 0.52, S.C.a1, S.C.a2), 'سلّم برتقالي على عاجي');

// 35-36 spark
add('شرارة فوق', bgOf(S.B) + spark(200, 122, 0.30, S.B.a2) + word('HATOSAL', 256, 46, S.B.w), 'شرارة عاجي على برتقالي');
add('شرارة فوق · فحمي', bgOf(S.A) + spark(200, 122, 0.30, S.A.a1) + word('HATOSAL', 256, 46, S.A.w), 'شرارة برتقالي على فحمي');

// 37-39 stacked
add('سطرين', bgOf(S.A) + word('HATO', 190, 76, S.A.w) + word('SAL', 264, 76, S.A.a1), 'الكلمة على سطرين، التاني برتقالي');
add('سطرين · برتقالي', bgOf(S.B) + word('HATO', 190, 76, S.B.w) + word('SAL', 264, 76, S.B.a2), 'سطرين على برتقالي');
add('سطرين + خط', bgOf(S.C) + word('HATO', 182, 70, S.C.w) + barUnder(204, 200, 14, S.C.a1) + word('SAL', 272, 70, S.C.w), 'سطرين بينهم خط برتقالي');

// 40-41 brackets
add('أقواس حوالين الكلمة', bgOf(S.A) + brackets(200, 200, 1.05, S.A.a1) + word('HATOSAL', 216, 40, S.A.w), 'أقواس برتقالي على الجانبين');
add('أقواس · عاجي', bgOf(S.C) + brackets(200, 200, 1.05, S.C.a1) + word('HATOSAL', 216, 40, S.C.w), 'أقواس برتقالي على عاجي');

// 42-43 chevrons
add('الكلمة فوق سهم كبير', bgOf(S.B) + word('HATOSAL', 186, 44, S.B.w) +
  `<path d="M200 300 L138 236 L262 236 Z" fill="${S.B.a1}"/>`, 'الكلمة فوق سهم مثلث كبير');
add('الكلمة جوه دايرة مليانة', bgOf(S.A) +
  `<circle cx="200" cy="200" r="132" fill="${S.A.a1}"/>` + word('HATOSAL', 216, 38, INK), 'دايرة برتقالي مليانة والكلمة فحمي جوّاها');

// 44-45 split
add('شريط برتقالي فوق', `<rect width="400" height="400" fill="${INK}"/><rect width="400" height="104" fill="${OR}"/>` + word('HATOSAL', 244, 46, IV) + `<rect x="60" y="272" width="280" height="16" rx="4" fill="${OR}"/>`, 'شريط برتقالي فوق والكلمة تحته');
add('لوحة عاجية في النص', `<rect width="400" height="400" fill="${INK}"/><rect x="46" y="146" width="308" height="108" rx="26" fill="${IV}"/>` + word('HATOSAL', 218, 42, INK) + `<circle cx="330" cy="96" r="18" fill="${OR}"/>`, 'لوحة عاجية والكلمة فحمي جوّاها');

// 46-47 rings
add('دايرات ورا الكلمة', bgOf(S.A) + rings(200, 200, 1.0, S.A.a1, S.A.a2) +
  `<rect x="52" y="182" width="296" height="76" rx="38" fill="${S.A.bg}"/>` + word('HATOSAL', 230, 40, S.A.w), 'دايرات ورا الكلمة بشريط فحمي يفصلها');
add('دايرات · عاجي', bgOf(S.C) + rings(200, 200, 1.0, S.C.a1, S.C.a2) +
  `<rect x="52" y="182" width="296" height="76" rx="38" fill="${S.C.bg}"/>` + word('HATOSAL', 230, 40, S.C.w), 'نفس الفكرة على عاجي');

// 48 arrows in corners
add('سهمين في الأركان', bgOf(S.C) +
  `<g transform="translate(96 108) scale(0.22) translate(-200 -262)"><g transform="rotate(-40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${OR}"/></g><g transform="rotate(40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${INK}"/></g></g>` +
  `<g transform="translate(304 296) scale(0.22) translate(-200 -262)"><g transform="rotate(-40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${OR}"/></g><g transform="rotate(40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${INK}"/></g></g>` +
  word('HATOSAL', 216, 40, INK), 'سهمين صغيرين في الأركان والكلمة في النص');

// 49 tilted word
add('كلمة مايلة', bgOf(S.A) + tiltGroup(word('HATOSAL', 224, 48, S.A.w), -7), 'الكلمة مايلة ٧ درجات');

// 50 hero composition
add('التركيبة الكاملة', bgOf(S.A) + arrows(200, 118, 0.30, S.A.a1, S.A.a2) + word('HATOSAL', 226, 44, S.A.w) + barUnder(248, 210, 18, S.A.a1), 'سهمين فوق، الكلمة، وخط تحت');

// ---- write files ------------------------------------------------------
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/\d/g, d => AR_DIGITS[+d]);

list.forEach(ic => {
  const file = `i${String(ic.n).padStart(2, '0')}.svg`;
  writeFileSync(`${OUT}/${file}`, mask(ic.svg));
  ic.file = file;
});

const cells = list.map(ic => `
  <a class="cell" href="${ic.file}" target="_blank" rel="noopener">
    <img src="${ic.file}" alt="${ic.name}" width="150" height="150">
    <span class="num">${ar(ic.n)}</span>
  </a>`).join('');

writeFileSync(`${OUT}/index.html`, `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0D0E10">
<title>مختبر الأيقونات — ٥٠ شكل</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0D0E10;color:#EFE9DC;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;
    background-image:radial-gradient(rgba(255,255,255,.12) 1px, transparent 1.1px);background-size:26px 26px}
  .wrap{max-width:560px;margin:0 auto;padding:22px 16px 60px}
  h1{font-size:22px;font-weight:800;letter-spacing:-.5px}
  .sub{color:#9C9C96;font-size:12.5px;margin-top:6px;line-height:1.8}
  .pal{display:flex;gap:14px;align-items:center;font-size:11px;color:#9C9C96;margin-top:12px}
  .sw{width:14px;height:14px;border-radius:50%;display:inline-block;vertical-align:-3px;margin-left:5px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px}
  .cell{display:flex;flex-direction:column;align-items:center;gap:8px;background:#141519;border:1px solid #22242A;
    border-radius:20px;padding:14px 8px;text-decoration:none;color:inherit}
  .cell img{width:100%;height:auto;max-width:150px;display:block}
  .num{font-size:13px;font-weight:700;color:#FF4D1C}
  .foot{margin-top:26px;font-size:11.5px;color:#7C7C76;line-height:1.9;border-top:1px solid #22242A;padding-top:16px}
  @media(min-width:520px){.grid{grid-template-columns:1fr 1fr 1fr}}
</style></head>
<body><div class="wrap">
  <h1>مختبر الأيقونات — ٥٠ شكل</h1>
  <div class="sub">كلهم مكتوب عليهم HATOSAL، بنفس ألوان التطبيق، وعلى الماسك الدائري. دوس على أي شكل يفتح بحجمه الكامل.</div>
  <div class="pal">
    <span>فحمي <span class="sw" style="background:#0D0E10;border:1px solid #3A3C42"></span></span>
    <span>برتقالي <span class="sw" style="background:#FF4D1C"></span></span>
    <span>عاجي <span class="sw" style="background:#EFE9DC"></span></span>
  </div>
  <div class="grid">${cells}</div>
  <div class="foot">الصفحة دي مش جزء من التطبيق ومش بتغيّر فيه حاجة. اختار رقم وأنا أركب الأيقونة على التطبيق.</div>
</div></body></html>`);

writeFileSync('/workspace/app/icons/lab.json', JSON.stringify(list.map(i => ({ n: i.n, name: i.name, note: i.note, file: i.file })), null, 1));
console.log('wrote', list.length, 'icons');
