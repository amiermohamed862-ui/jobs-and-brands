import { writeFileSync } from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = process.env.P || 9380;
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

// 1) the two 512 icons, straight from the SVG files
await send('Emulation.setDeviceMetricsOverride', { width: 600, height: 600, deviceScaleFactor: 1, mobile: false });
for (const which of ['A', 'B']) {
  await send('Page.navigate', { url: `file:///workspace/app/icons/logo-${which}.svg` });
  await sleep(900);
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip: { x: 0, y: 0, width: 512, height: 512, scale: 1 } });
  writeFileSync(`/workspace/app/icons/logo-${which}-512.png`, Buffer.from(data, 'base64'));
}

// 2) the preview sheet
await send('Emulation.setDeviceMetricsOverride', { width: 1120, height: 800, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: 'file:///workspace/app/icons/logo-preview.html' });
await sleep(1400);
const m = await send('Page.getLayoutMetrics');
const h = Math.ceil(m.cssContentSize.height);
const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1120, height: h, scale: 1 } });
writeFileSync('/workspace/app/icons/logo-previews.png', Buffer.from(data, 'base64'));
console.log('done', h, JSON.stringify(errors));
