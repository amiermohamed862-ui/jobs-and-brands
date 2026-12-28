import { writeFileSync } from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = process.env.P || 9340;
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
await send('Emulation.setDeviceMetricsOverride', { width: 700, height: 900, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: 'file:///workspace/app/icons/words2.html' });
await sleep(1600);
const js = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result.value;
const boxes = JSON.parse(await js(`JSON.stringify([...document.querySelectorAll('.big text')].map(t=>{const b=t.getBBox();return {word:t.textContent,w:Math.round(b.width),x:Math.round(b.x),y:Math.round(b.y),h:Math.round(b.height)}}))`));
console.log('textboxes', JSON.stringify(boxes));
const rects = JSON.parse(await js(`JSON.stringify([...document.querySelectorAll('.big')].map(e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}))`));
for (let i = 0; i < rects.length; i++) {
  const r = rects[i];
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: r.x, y: r.y, width: r.w, height: r.h, scale: 1.3 } });
  writeFileSync(`/workspace/app/icons/w2-${i + 11}.png`, Buffer.from(data, 'base64'));
}
const m = await send('Page.getLayoutMetrics');
const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 700, height: Math.ceil(m.cssContentSize.height), scale: 1 } });
writeFileSync('/workspace/app/icons/words2-sheet.png', Buffer.from(data, 'base64'));
console.log('errors', JSON.stringify(errors));
