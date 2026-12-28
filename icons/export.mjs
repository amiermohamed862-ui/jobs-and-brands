import { writeFileSync, mkdirSync } from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const OUT = '/workspace/app/public/icons';
mkdirSync(OUT, { recursive: true });
const PORT = process.env.P || 9390;
const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
await new Promise(r => ws.addEventListener('open', r));
const send = (m, p = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
await send('Page.enable'); await send('Runtime.enable');
const js = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result.value;

const sizes = [512, 192, 180, 167, 152, 120];
const html = `<html><body style="margin:0;background:#fff">` +
  sizes.map(s => `<img id="s${s}" src="file:///workspace/app/icons/icon-square.svg" width="${s}" height="${s}">`).join('') +
  `<img id="mask" src="file:///workspace/app/icons/icon-maskable.svg" width="512" height="512">` +
  `</body></html>`;
writeFileSync('/tmp/export.html', html);
await send('Emulation.setDeviceMetricsOverride', { width: 700, height: 700, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'file:///tmp/export.html' });
await sleep(1600);
for (const s of sizes) {
  const r = JSON.parse(await js(`(()=>{const e=document.getElementById('s${s}').getBoundingClientRect();return JSON.stringify({x:e.x,y:e.y,w:e.width,h:e.height})})()`));
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: r.x, y: r.y, width: r.w, height: r.h, scale: 1 } });
  writeFileSync(`${OUT}/icon-${s}.png`, Buffer.from(data, 'base64'));
}
const r = JSON.parse(await js(`(()=>{const e=document.getElementById('mask').getBoundingClientRect();return JSON.stringify({x:e.x,y:e.y,w:e.width,h:e.height})})()`));
const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: r.x, y: r.y, width: r.w, height: r.h, scale: 1 } });
writeFileSync(`${OUT}/icon-maskable-512.png`, Buffer.from(data, 'base64'));
console.log('exported', sizes.join(','), '+maskable');
