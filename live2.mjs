import { writeFileSync, mkdirSync } from 'node:fs';
const OUT = '/workspace/app/live2';
mkdirSync(OUT, { recursive: true });
const BASE = 'https://amiermohamed862-ui.github.io/jobs-and-brands/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const routes = [
  ['/', '01-home'],
  ['/jobs', '02-jobs'],
  ['/job/waiter', '03-job'],
  ['/plan', '04-plan'],
  ['/profile', '05-profile'],
  ['/ask', '06-ask'],
  ['/buddy', '07-buddy'],
  ['/account', '08-account'],
  ['/about', '09-about'],
  ['/brand', '10-brandhome'],
  ['/brand/b-hara', '11-brandfile'],
  ['/brand/mine', '12-brandmine'],
  ['/investor', '13-investor'],
];
const tab = await (await fetch('http://127.0.0.1:9350/json/new?about:blank', { method: 'PUT' })).json();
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
const shot = async name => { const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64')); };

await send('Page.navigate', { url: BASE });
await sleep(2500);
const meta = {
  title: await js('document.title'),
  h1: await js("document.querySelector('h1')?.innerText.replace(/\\n/g,' / ')"),
  wordmark: await js("document.querySelector('.wordmark')?.innerText.replace(/\\n/g,' / ')"),
  fontOk: await js("document.fonts.check('800 20px \"Noto Kufi Arabic\"')"),
  manifest: await js("fetch('manifest.webmanifest').then(r=>r.json()).then(j=>j.short_name+'|'+j.name).catch(e=>'ERR '+e)"),
};
console.log('meta', JSON.stringify(meta));

const out = [];
for (const [route, name] of routes) {
  await send('Page.navigate', { url: 'about:blank' }); await sleep(150);
  await send('Page.navigate', { url: BASE + '#' + route });
  await sleep(1500);
  await shot('v-' + name + '-top');
  await js("window.scrollTo(0, document.body.scrollHeight); 'ok'");
  await sleep(500);
  const geo = await js(`(() => {
    const bar=document.querySelector('.tabbar .in');
    const barRect=bar?bar.getBoundingClientRect():null;
    const app=document.querySelector('.app');
    const kids=[...app.children].filter(el=>!el.classList.contains('tabbar'));
    const last=kids[kids.length-1];
    const lr=last?last.getBoundingClientRect():null;
    const clipped=[...document.querySelectorAll('*')].filter(el=>el.children.length===0&&el.textContent.trim()&&(el.scrollWidth-el.clientWidth>1)).map(el=>el.textContent.trim().slice(0,30)).slice(0,4);
    const money=[...document.querySelectorAll('b')].map(b=>b.textContent).filter(t=>t.includes('جنيه')).slice(0,2);
    return {gap:(barRect&&lr)?Math.round(barRect.top-lr.bottom):null, hOverflow:document.documentElement.scrollWidth-390, clipped, money,
      jobs:document.querySelectorAll('.jobcard').length, shortcuts:document.querySelectorAll('.shortcut').length,
      stat:(document.querySelector('.stat b')||{}).textContent||''};
  })()`);
  await shot('v-' + name + '-bottom');
  out.push({ route, ...geo });
}
writeFileSync(`${OUT}/report.json`, JSON.stringify({ meta, out, errors }, null, 1));
console.log(JSON.stringify({ meta, out, errors }));
