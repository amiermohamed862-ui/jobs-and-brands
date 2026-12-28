// Minimal CDP driver: opens the app at 390x844, clicks through the flows, saves screenshots, reports errors.
import { writeFileSync, mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:4173/jobs-and-brands/';
const SHOTS = '/workspace/app/shots';
mkdirSync(SHOTS, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function newTab(url) {
  const res = await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' });
  const tab = await res.json();
  return tab;
}

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener('message', ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || 'exception');
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push(msg.params.args.map(a => a.value ?? a.description ?? '').join(' '));
    }
  });
  const ready = new Promise(r => ws.addEventListener('open', r));
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  return { ws, ready, send, errors };
}

const js = async (c, expr) => {
  const r = await c.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval error');
  return r.result.value;
};

async function shot(c, name, full = true) {
  let params = { format: 'png' };
  if (full) {
    const m = await c.send('Page.getLayoutMetrics');
    const h = Math.min(Math.ceil(m.cssContentSize.height), 6000);
    params = { ...params, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 390, height: h, scale: 1 } };
  }
  const { data } = await c.send('Page.captureScreenshot', params);
  writeFileSync(`${SHOTS}/${name}.png`, Buffer.from(data, 'base64'));
  return name;
}

const clickText = t => `(() => {
  const els = [...document.querySelectorAll('button,a')];
  const el = els.find(e => (e.textContent || '').replace(/\\s+/g, ' ').trim().includes(${JSON.stringify(t)}));
  if (!el) return 'MISS:' + ${JSON.stringify(t)};
  el.click(); return 'OK';
})()`;

const setInput = (sel, value, tag = 'input') => `(() => {
  const el = document.querySelector(${JSON.stringify(sel)});
  if (!el) return 'MISS';
  const proto = ${tag === 'textarea' ? 'HTMLTextAreaElement' : 'HTMLInputElement'}.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(el, ${JSON.stringify(value)});
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return 'OK';
})()`;

const goto = async (c, path) => {
  await js(c, `location.hash = ${JSON.stringify(path)}`);
  await sleep(450);
};

const run = async () => {
  const tab = await newTab('about:blank');
  const c = connect(tab.webSocketDebuggerUrl);
  await c.ready;
  await c.send('Page.enable');
  await c.send('Runtime.enable');
  await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await c.send('Page.navigate', { url: BASE });
  await sleep(1400);

  const log = [];
  const note = (k, v) => log.push(`${k}: ${v}`);

  note('title', await js(c, 'document.title'));
  note('home h1', await js(c, "document.querySelector('h1')?.innerText"));
  await shot(c, '01-home');

  note('click jobs', await js(c, clickText('أدوّر على شغل')));
  await sleep(500);
  note('jobs cards', await js(c, "document.querySelectorAll('.jobcard').length"));
  await shot(c, '02-jobs');

  note('open waiter', await js(c, `(() => { const b=[...document.querySelectorAll('button')].find(e=>e.textContent.includes('ويتر')); if(!b) return 'MISS'; b.click(); return 'OK'; })()`));
  await sleep(500);
  note('job title', await js(c, "document.querySelector('h1')?.innerText"));
  note('sections', await js(c, "[...document.querySelectorAll('.sec h2')].map(e=>e.innerText).join(' | ')"));
  await shot(c, '03-job');

  note('tick step', await js(c, "(() => { const t=document.querySelector('.tick'); if(!t) return 'MISS'; t.click(); return 'OK'; })()"));
  await sleep(250);
  note('plan saved', await js(c, "JSON.stringify(Object.keys(localStorage).filter(k=>k.includes('plan')).map(k=>[k,localStorage[k]]))"));

  await goto(c, '/profile');
  note('sample', await js(c, clickText('شوف مثال جاهز')));
  await sleep(600);
  note('match cards', await js(c, "document.querySelectorAll('.pill.o').length"));
  await shot(c, '04-profile');

  await goto(c, '/ask');
  note('ask', await js(c, clickText('إيه مهام الويتر كلها؟')));
  await sleep(400);
  note('answer', await js(c, "document.querySelector('.bubble.them')?.innerText.slice(0,90)"));
  await shot(c, '05-ask');

  await goto(c, '/buddy');
  await js(c, setInput('textarea', 'مسكت ٤ طاولات، وواحد زبون اتأخر عليه الأكل', 'textarea'));
  await js(c, setInput('input[placeholder*="عميل"]', 'عميل زعلان لأن الأكل اتأخر'));
  await sleep(200);
  note('buddy submit', await js(c, clickText('احكيلي عن يومي')));
  await sleep(400);
  note('buddy reply', await js(c, "document.querySelector('.card.ivory')?.innerText.slice(0,80)"));
  await shot(c, '06-buddy');

  await goto(c, '/brand');
  note('brand cards', await js(c, "document.querySelectorAll('.card button, button.card').length"));
  await shot(c, '07-brand');

  note('open brand', await js(c, clickText('قهوة الحارة')));
  await sleep(500);
  note('brand file', await js(c, "document.querySelector('h2')?.innerText"));
  await shot(c, '08-brand-file');

  note('req partnership', await js(c, clickText('طلب شراكة')));
  await sleep(300);
  note('confirm', await js(c, clickText('أيوة، ابعت الطلب')));
  await sleep(400);
  note('toast', await js(c, "document.querySelector('.toast')?.innerText || 'none'"));

  await goto(c, '/brand/new');
  await js(c, setInput('input[placeholder*="قهوة الحارة"]', 'قهوة الحارة'));
  await sleep(200);
  note('check conflict', await js(c, clickText('افحص الاسم')));
  await sleep(400);
  note('conflict text', await js(c, "document.body.innerText.includes('محجوز')"));
  await shot(c, '09-brand-check');

  await js(c, setInput('input[placeholder*="قهوة الحارة"]', 'دكان التوت'));
  await sleep(150);
  await js(c, clickText('افحص الاسم'));
  await sleep(350);
  note('available', await js(c, "document.body.innerText.includes('متاح')"));
  note('register', await js(c, clickText('سجّل البراند')));
  await sleep(500);
  note('cert', await js(c, "document.querySelector('.card.ivory')?.innerText.slice(0,80)"));
  await shot(c, '10-cert');

  note('go mine', await js(c, `(() => { location.hash='/brand/mine'; return 'OK'; })()`));
  await sleep(500);
  note('mine text', await js(c, "document.body.innerText.slice(0,120)"));
  await shot(c, '11-mine');

  // demo request from my brand page
  const myId = await js(c, "JSON.parse(localStorage.getItem('app.brands.mine')||'[]')[0]?.id || ''");
  note('myId', myId);
  await goto(c, `/brand/${myId}`);
  note('demo req', await js(c, clickText('جرّب كأنك مستثمر')));
  await sleep(400);
  await goto(c, '/brand/mine');
  note('approve', await js(c, clickText('موافقة وافتح الملف')));
  await sleep(400);
  note('approved?', await js(c, "document.body.innerText.includes('اتقبل')"));
  await shot(c, '12-requests');

  note('chat', await js(c, clickText('افتح الشات')));
  await sleep(500);
  await js(c, setInput('input[placeholder*="رسالة"]', 'أهلاً، عايز نشوف المكان'));
  await sleep(150);
  note('send', await js(c, "(() => { const b=[...document.querySelectorAll('button')].find(e=>e.getAttribute('aria-label')==='ابعت'); if(!b) return 'MISS'; b.click(); return 'OK'; })()"));
  await sleep(1400);
  note('msgs', await js(c, "document.querySelectorAll('.bubble').length"));
  await shot(c, '13-chat');

  note('errors', JSON.stringify(c.errors));
  console.log(log.join('\n'));
  c.ws.close();
  process.exit(0);
};

run().catch(e => { console.error('FAIL', e); process.exit(1); });
