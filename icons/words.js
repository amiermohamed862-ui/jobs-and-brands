const C = { ink:'#0D0E10', orange:'#FF4D1C', ivory:'#EFE9DC' };
const FONT = '"Liberation Sans", Arial, sans-serif';

const arrows = (x, y, s, c1, c2) => `
  <g transform="translate(${x} ${y}) scale(${s}) translate(-200 -262)">
    <g transform="rotate(-40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${c1}"/></g>
    <g transform="rotate(40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${c2}"/></g>
  </g>`;

const boxArrow = (x, y, s, c) => `
  <g transform="translate(${x} ${y}) scale(${s}) translate(-200 -200)">
    <path d="M110 196 L110 300 L300 300 L300 196" fill="none" stroke="${c}" stroke-width="34" stroke-linecap="square"/>
    <path d="M206 262 L206 96" stroke="${c}" stroke-width="34" stroke-linecap="square"/>
    <path d="M150 148 L206 88 L262 148" fill="none" stroke="${c}" stroke-width="34" stroke-linecap="square" stroke-linejoin="miter"/>
  </g>`;

const word = (t, y, size, fill) => `<text x="200" y="${y}" text-anchor="middle" font-family='${FONT}' font-weight="700" font-size="${size}" fill="${fill}">${t}</text>`;

const icons = [
  {
    n:'٧', name:'FURSA · طريقين',
    line:'فحمي، الكلمة عاجي، وسهمين صغيرين فوقها: واحد برتقالي وواحد عاجي.',
    svg: `<rect width="400" height="400" fill="${C.ink}"/>
      ${arrows(200, 126, 0.34, C.orange, C.ivory)}
      ${word('FURSA', 250, 82, C.ivory)}`
  },
  {
    n:'٨', name:'JOBS · خارج الصندوق',
    line:'برتقالي كامل، الكلمة فحمي، وتحتها سهم طالع من صندوق.',
    svg: `<rect width="400" height="400" fill="${C.orange}"/>
      ${word('JOBS', 190, 96, C.ink)}
      ${boxArrow(200, 272, 0.34, C.ink)}`
  },
  {
    n:'٩', name:'START · خط تحت',
    line:'فحمي، الكلمة عاجي، وتحتها خط برتقالي تقيل. أبسط وأوضح واحد فيهم.',
    svg: `<rect width="400" height="400" fill="${C.ink}"/>
      ${word('START', 226, 78, C.ivory)}
      <rect x="78" y="252" width="244" height="26" rx="4" fill="${C.orange}"/>`
  },
  {
    n:'١٠', name:'WORK · عاجي',
    line:'عاجي كامل، الكلمة فحمي، وتحتها سهمين برتقالي وفحمي.',
    svg: `<rect width="400" height="400" fill="${C.ivory}"/>
      ${word('WORK', 196, 96, C.ink)}
      ${arrows(200, 300, 0.30, C.orange, C.ink)}`
  }
];

const mask = (id, inner) => `<svg viewBox="0 0 400 400" width="100%" height="100%">
  <defs><clipPath id="${id}"><circle cx="200" cy="200" r="200"/></clipPath></defs>
  <g clip-path="url(#${id})">${inner}</g></svg>`;
