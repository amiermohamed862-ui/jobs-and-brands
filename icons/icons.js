
const C = { ink:'#0D0E10', orange:'#FF4D1C', ivory:'#EFE9DC' };
const R = 0.225; // squircle radius ratio

const icons = [
  {
    n:'١', name:'طريقين', line:'سهمين طالعين من نقطة واحدة: واحد برتقالي وواحد عاجي. أبسط فكرة بتحكي «مسارين في تطبيق واحد».',
    svg: `<rect width="400" height="400" fill="${C.ink}"/>
      <g transform="rotate(-40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${C.orange}"/></g>
      <g transform="rotate(40 200 262)"><path d="M200 92 L258 158 L219 158 L219 262 L181 262 L181 158 L142 158 Z" fill="${C.ivory}"/></g>
      <circle cx="200" cy="262" r="26" fill="${C.ink}"/>`
  },
  {
    n:'٢', name:'شنطة وشرارة', line:'شنطة شغل عاجية، وفوقها شرارة برتقالي. الشغل اللي بيفتح فكرة، في شكل واحد.',
    svg: `<rect width="400" height="400" fill="${C.ink}"/>
      <path d="M168 238 v-18 a32 32 0 0 1 32 -32 a32 32 0 0 1 32 32 v18" fill="none" stroke="${C.ivory}" stroke-width="20" stroke-linecap="round"/>
      <rect x="80" y="238" width="240" height="112" rx="26" fill="${C.ivory}"/>
      <rect x="80" y="278" width="240" height="14" fill="${C.ink}"/>
      <rect x="186" y="270" width="28" height="34" rx="7" fill="${C.orange}"/>
      <path d="M306 96 l13 30 l30 13 l-30 13 l-13 30 l-13 -30 l-30 -13 l30 -13 Z" fill="${C.orange}"/>`
  },
  {
    n:'٣', name:'ستيكر', line:'ستيكر مايل على برتقالي، عاجي، وجوّاه علامة فحمي. طاقة بوستر شوارع، ومناسب للشباب.',
    svg: `<rect width="400" height="400" fill="${C.orange}"/>
      <g transform="rotate(-8 200 200)">
        <circle cx="200" cy="200" r="130" fill="${C.ivory}"/>
        <circle cx="200" cy="200" r="110" fill="none" stroke="${C.ink}" stroke-width="6" stroke-dasharray="2 13" stroke-linecap="round"/>
        <path d="M200 288 L200 208" stroke="${C.ink}" stroke-width="26" stroke-linecap="round"/>
        <path d="M200 212 L150 156" stroke="${C.ink}" stroke-width="26" stroke-linecap="round"/>
        <path d="M200 212 L250 156" stroke="${C.ink}" stroke-width="26" stroke-linecap="round"/>
      </g>`
  },
  {
    n:'٤', name:'خارج الصندوق', line:'برتقالي صريح، ومربع فحمي السهم طالع منه لفوق. فكرة «شغل أو براند بيطلع من الصندوق».',
    svg: `<rect width="400" height="400" fill="${C.orange}"/>
      <path d="M110 196 L110 300 L300 300 L300 196" fill="none" stroke="${C.ink}" stroke-width="34" stroke-linecap="square"/>
      <path d="M206 262 L206 96" stroke="${C.ink}" stroke-width="34" stroke-linecap="square"/>
      <path d="M150 148 L206 88 L262 148" fill="none" stroke="${C.ink}" stroke-width="34" stroke-linecap="square" stroke-linejoin="miter"/>`
  },
  {
    n:'٥', name:'قصّة ورق', line:'ورق مقطوع باليد: شريط برتقالي ورا، وقطعة عاجية فوقه، وعلامة فحمي. إحساس ملصق مصنوع بإيد.',
    svg: `<rect width="400" height="400" fill="${C.ink}"/>
      <path d="M44 108 L120 92 L196 116 L268 90 L344 112 L338 196 L262 214 L188 190 L112 212 L48 196 Z" fill="${C.orange}"/>
      <path d="M60 236 L124 222 L180 244 L240 220 L304 240 L348 226 L342 328 L296 342 L232 322 L168 344 L106 324 L64 334 Z" fill="${C.ivory}"/>
      <path d="M152 296 L200 274 L248 296" fill="none" stroke="${C.ink}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="318" cy="352" r="13" fill="${C.orange}"/>`
  },
  {
    n:'٦', name:'كوفي', line:'بوابة من خطوط كوفية متدرجة: عمودين وسقف بدرجة، وجوّاها برتقالي وتحتها خط. هندسة عربية من غير حرف.',
    svg: `<rect width="400" height="400" fill="${C.ink}"/>
      <path d="M104 300 V190 H140 V154 H260 V190 H296 V300" fill="none" stroke="${C.ivory}" stroke-width="34" stroke-linejoin="miter" stroke-miterlimit="10"/>
      <rect x="172" y="200" width="56" height="100" fill="${C.orange}"/>
      <rect x="86" y="318" width="228" height="26" fill="${C.orange}"/>`
  }
];

const mask = (id, inner) => `<svg viewBox="0 0 400 400" width="100%" height="100%">
  <defs><clipPath id="${id}"><rect width="400" height="400" rx="${400*R}"/></clipPath></defs>
  <g clip-path="url(#${id})">${inner}</g>
  <rect x="0.5" y="0.5" width="399" height="399" rx="${400*R}" fill="none" stroke="rgba(255,255,255,.08)"/>
</svg>`;

