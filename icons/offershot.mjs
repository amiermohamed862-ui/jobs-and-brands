import { writeFileSync } from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = process.env.P || 9401;
const BASE = process.env.BASE || 'http://127.0.0.1:4173/jobs-and-brands/';
const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'ex');
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text);
});
await new Promise(r => ws.addEventListener('open', r));
const send = (m, p = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
const js = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result.value;
const shot = async name => {
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(`/workspace/app/icons/final/${name}.png`, Buffer.from(data, 'base64'));
};
const nav = async (route) => { await send('Page.navigate', { url: 'about:blank' }); await sleep(150); await send('Page.navigate', { url: BASE + route }); await sleep(1800); };
const clickText = async (sel, text) => js(`(()=>{const el=[...document.querySelectorAll('${sel}')].find(b=>(b.textContent||'').includes(${JSON.stringify(text)}));if(!el)return 'missing';el.click();return 'ok';})()`);

const out = {};
await nav('#/offer');
out.form = { title: await js('document.title'), h: await js("document.querySelector('.top .ttl')?.innerText"), fields: await js("document.querySelectorAll('.field').length") };
await shot('offer-1-form');

out.pick = await clickText('.chip', 'ويتر ٦٠٠٠');
await sleep(600);
out.verdict = await js("document.querySelector('h2')?.innerText");
await shot('offer-2-exploit');

out.chat1 = await clickText('.chip', 'أقولهم إيه؟');
await sleep(400);
out.chat2 = await clickText('.chip', 'لو زودوني ١٠٠٠');
await sleep(400);
await js("window.scrollTo(0, document.body.scrollHeight)");
await sleep(300);
await shot('offer-3-chat');

await nav('#/offer');
out.khaled = await clickText('.chip', 'كاشير ٧٠٠٠');
await sleep(600);
out.verdict2 = await js("document.querySelector('h2')?.innerText");
await shot('offer-4-negotiate');

await nav('');
await shot('offer-5-home');
await nav('#/job/waiter');
await shot('offer-6-job');
out.jobBtn = await js("[...document.querySelectorAll('button')].some(b=>(b.textContent||'').includes('قيّم العرض'))");
console.log(JSON.stringify({ out, errors }, null, 1));
process.exit(0);
