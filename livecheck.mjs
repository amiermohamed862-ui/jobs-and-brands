// Live check on GitHub Pages at phone width.
const BASE = 'https://amiermohamed862-ui.github.io/jobs-and-brands/';
const OUT = '/workspace/app/live';
import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

const tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.text || 'ex');
});
await new Promise(r => ws.addEventListener('open', r));
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: BASE });
await sleep(3500);
const js = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result.value;
const shot = async name => {
  const m = await send('Page.getLayoutMetrics');
  const h = Math.min(Math.ceil(m.cssContentSize.height), 6000);
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 390, height: h, scale: 1 } });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
};
const click = async t => { const r = await js(`(() => { const el=[...document.querySelectorAll('button,a')].find(e=>(e.textContent||'').replace(/\\s+/g,' ').trim().includes(${JSON.stringify(t)})); if(!el) return 'MISS'; el.click(); return 'OK'; })()`); await sleep(600); return r; };

const log = [];
log.push('h1: ' + await js("document.querySelector('h1')?.innerText.replace(/\\n/g,' / ')"));
log.push('font: ' + await js("getComputedStyle(document.querySelector('h1')).fontFamily"));
log.push('font loaded: ' + await js("document.fonts.check('800 20px \"Noto Kufi Arabic\"')"));
log.push('bg: ' + await js("getComputedStyle(document.body).backgroundColor"));
await shot('live-01-home');

log.push('jobs: ' + await click('أدوّر على شغل'));
log.push('cards: ' + await js("document.querySelectorAll('.jobcard').length"));
await shot('live-02-jobs');

log.push('open: ' + await click('ويتر'));
log.push('job: ' + await js("document.querySelector('.ttl')?.innerText"));
await shot('live-03-job');
log.push('tick: ' + await js("(() => { const t=document.querySelector('.tick'); if(!t) return 'MISS'; t.click(); return localStorage['app.plan.waiter'] || 'clicked'; })()"));

await js("location.hash='/brand'"); await sleep(700);
log.push('brand cards: ' + await js("document.querySelectorAll('button.card').length"));
await shot('live-04-brand');

log.push('brand open: ' + await click('قهوة الحارة'));
log.push('brand name: ' + await js("document.querySelector('.ttl')?.innerText"));
await shot('live-05-brand-file');

await js("location.hash='/profile'"); await sleep(600);
await click('شوف مثال جاهز');
await shot('live-06-profile');

console.log(log.join('\n'));
console.log('errors: ' + JSON.stringify(errors));
process.exit(0);
