const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'https://amiermohamed862-ui.github.io/jobs-and-brands/';
const tab = await (await fetch('http://127.0.0.1:9351/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
await new Promise(r => ws.addEventListener('open', r));
const send = (m, p = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: BASE + '#/brand/b-hara' });
await sleep(2600);
const js = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result.value;
const res = await js(`(() => {
  const out = [];
  const bs = [...document.querySelectorAll('.kv b, .card b')].filter(b => b.textContent.includes('جنيه')).slice(0, 6);
  for (const b of bs) {
    const node = b.firstChild;
    const t = node.textContent;
    const rects = [];
    for (let i = 0; i < t.length; i++) {
      const r = document.createRange();
      r.setStart(node, i); r.setEnd(node, i + 1);
      const rr = r.getBoundingClientRect();
      if (rr.width) rects.push({ ch: t[i], x: Math.round(rr.left) });
    }
    const digits = rects.filter(r => /[٠-٩]/.test(r.ch));
    out.push({ text: t, digits: digits.map(d => d.ch + '@' + d.x).join(' '), order: digits.map(d => d.ch).join('') });
  }
  return JSON.stringify(out);
})()`);
console.log(res);
