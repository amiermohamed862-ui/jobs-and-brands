import { writeFileSync, mkdirSync } from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const OUT = '/workspace/app/icons/final';
mkdirSync(OUT, { recursive: true });
const PORT = process.env.P || 9370;
const BASE = 'https://amiermohamed862-ui.github.io/jobs-and-brands/';
const GALLERY = BASE + 'icons-lab/';
const BEST = [1, 7, 12, 13, 16, 19, 23, 35, 37, 50];

const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.text || 'ex');
});
await new Promise(r => ws.addEventListener('open', r));
const send = (m, p = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
await send('Page.enable'); await send('Runtime.enable');
const js = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result.value;
const shot = async (name, clip) => {
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!clip, clip });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
};

// 1) the ten best, 400x400 from the committed SVG files
const html = `<html><body style="margin:0;background:#fff">` +
  BEST.map(n => `<img id="i${n}" src="file:///workspace/app/docs/icons-lab/i${String(n).padStart(2, '0')}.svg" width="400" height="400">`).join('') +
  `</body></html>`;
writeFileSync('/tmp/best.html', html);
await send('Emulation.setDeviceMetricsOverride', { width: 500, height: 500, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: 'file:///tmp/best.html' });
await sleep(1800);
for (const n of BEST) {
  const r = await js(`(()=>{const e=document.getElementById('i${n}').getBoundingClientRect();return JSON.stringify({x:e.x,y:e.y,w:e.width,h:e.height})})()`);
  const b = JSON.parse(r);
  await shot('best-' + String(BEST.indexOf(n) + 1).padStart(2, '0') + '-icon' + n, { x: b.x, y: b.y, width: b.w, height: b.h, scale: 1 });
}

// 2) live gallery + app screens
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: GALLERY });
await sleep(3000);
const gal = {
  title: await js('document.title'),
  cells: await js("document.querySelectorAll('.cell').length"),
  broken: await js("[...document.querySelectorAll('.cell img')].filter(i=>!i.complete||i.naturalWidth===0).length"),
};
await shot('live-gallery-top');
await send('Page.navigate', { url: BASE });
await sleep(3000);
const app = {
  title: await js('document.title'),
  wordmark: await js("document.querySelector('.wordmark')?.innerText.replace(/\\n/g,' / ')"),
  jobs: await js("document.querySelectorAll('.jobcard').length"),
};
await shot('live-app-home');
await send('Page.navigate', { url: BASE + '#/brand/b-hara' });
await sleep(2500);
const brand = { money: await js("[...document.querySelectorAll('b')].map(b=>b.textContent).filter(t=>t.includes('جنيه')).slice(0,2).join(' | ')") };
await shot('live-app-brand');
console.log(JSON.stringify({ gal, app, brand, errors }));
