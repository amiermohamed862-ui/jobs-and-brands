const sleep = ms => new Promise(r => setTimeout(r, ms));
const tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
await new Promise(r => ws.addEventListener('open', r));
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: 'http://127.0.0.1:4173/jobs-and-brands/#/job/waiter' });
await sleep(1400);
const r = await send('Runtime.evaluate', { expression: `(() => {
  const kv = document.querySelector('.kv');
  const cs = getComputedStyle(kv);
  const kids = [...kv.children].map(k => { const b = k.getBoundingClientRect(); return [k.tagName, k.textContent.slice(0,12), Math.round(b.x), Math.round(b.width)]; });
  return JSON.stringify({dir: cs.direction, display: cs.display, w: Math.round(kv.getBoundingClientRect().width), kids});
})()`, returnByValue: true });
console.log(r.result.value);
process.exit(0);
