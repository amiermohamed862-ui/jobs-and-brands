import { writeFileSync } from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = process.env.P || 9371;
const GALLERY = 'https://amiermohamed862-ui.github.io/jobs-and-brands/icons-lab/';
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
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: GALLERY });
await sleep(3500);
const js = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result.value;
const info = {
  title: await js('document.title'),
  cells: await js("document.querySelectorAll('.cell').length"),
  broken: await js("[...document.querySelectorAll('.cell img')].filter(i=>!i.complete||i.naturalWidth===0).length"),
  firstNum: await js("document.querySelector('.cell .num')?.textContent"),
};
const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
writeFileSync('/workspace/app/icons/final/live-gallery-top.png', Buffer.from(data, 'base64'));
// full page too
const m = await send('Page.getLayoutMetrics');
const h = Math.min(Math.ceil(m.cssContentSize.height), 5800);
const full = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 390, height: h, scale: 1 } });
writeFileSync('/workspace/app/icons/final/live-gallery-full.png', Buffer.from(full.data, 'base64'));
console.log(JSON.stringify({ info, errors }));
