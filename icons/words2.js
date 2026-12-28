const C = { ink:'#0D0E10', orange:'#FF4D1C', ivory:'#EFE9DC' };
const LAT = '"Liberation Sans", Arial, sans-serif';
const AR = '"Noto Kufi Arabic", sans-serif';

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

const lat = (t, y, size, fill) => `<text x="200" y="${y}" text-anchor="middle" font-family='${LAT}' font-weight="700" font-size="${size}" fill="${fill}">${t}</text>`;
const arw = (t, y, size, fill) => `<text x="200" y="${y}" text-anchor="middle" font-family='${AR}' font-weight="800" font-size="${size}" fill="${fill}">${t}</text>`;

const icons = [
  {
    n:'١١', name:'هتوصل · طريقين',
    line:'فحمي، الكلمة عربي كوفي عاجي، وسهمين فوقها: واحد برتقالي وواحد عاجي.',
    svg: `<rect width="400" height="400" fill="${C.ink}"/>
      ${arrows(200, 140, 0.34, C.orange, C.ivory)}
      ${arw('هتوصل', 254, 64, C.ivory)}`
  },
  {
    n:'١٢', name:'هتوصل · خارج الصندوق',
    line:'برتقالي كامل، الكلمة فحمي، وتحتها سهم طالع من صندوق.',
    svg: `<rect width="400" height="400" fill="${C.orange}"/>
      ${arw('هتوصل', 190, 64, C.ink)}
      ${boxArrow(200, 286, 0.30, C.ink)}`
  },
  {
    n:'١٣', name:'HATWASAL · خط تحت',
    line:'فحمي، الكلمة لاتيني عاجي، وتحتها خط برتقالي. ٨ حروف، أطولهم.',
    svg: `<rect width="400" height="400" fill="${C.ink}"/>
      ${lat('HATWASAL', 222, 46, C.ivory)}
      <rect x="62" y="246" width="276" height="24" rx="4" fill="${C.orange}"/>`
  },
  {
    n:'١٤', name:'TOWASAL · برتقالي',
    line:'برتقالي كامل، الكلمة فحمي كبيرة، وتحتها سهمين. ٧ حروف.',
    svg: `<rect width="400" height="400" fill="${C.orange}"/>
      ${lat('TOWASAL', 196, 50, C.ink)}
      ${arrows(200, 300, 0.34, C.ink, C.ivory)}`
  }
];

const mask = (id, inner) => `<svg viewBox="0 0 400 400" width="100%" height="100%">
  <defs><clipPath id="${id}"><circle cx="200" cy="200" r="200"/></clipPath></defs>
  <g clip-path="url(#${id})">${inner}</g></svg>`;
