import { writeFileSync } from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = process.env.P || 9388;
const BASE = 'https://amiermohamed862-ui.github.io/jobs-and-brands/';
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
const js = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result.value;
const shot = async name => { const { data } = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`/workspace/app/icons/final/${name}.png`, Buffer.from(data, 'base64')); };
await send('Page.navigate', { url: BASE }); await sleep(3000);
const home = { title: await js('document.title'), h1: await js("document.querySelector('h1')?.innerText"), cards: await js("document.querySelectorAll('.card,.jobcard').length"), sw: await js("navigator.serviceWorker.getRegistrations().then(r=>r.length)"), apple: await js("document.querySelector('link[rel=apple-touch-icon]')?.href||null") };
await shot('pwa-home');
const man = await send('Page.getAppManifest');
let inst = null;
try { inst = await send('Page.getInstallabilityErrors'); } catch (e) { inst = 'unsupported'; }
const parsed = man.data ? JSON.parse(man.data) : null;
console.log(JSON.stringify({ home, manifestUrl: man.url, parsedIcons: parsed?.icons, start_url: parsed?.start_url, display: parsed?.display, theme: parsed?.theme_color, bg: parsed?.background_color, name: parsed?.name, short_name: parsed?.short_name, installability: inst, errors }, null, 1));
process.exit(0);
