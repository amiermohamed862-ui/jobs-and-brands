const OUT='/workspace/app/verify';
import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync(OUT,{recursive:true});
const BASE='http://127.0.0.1:8099/jobs-and-brands/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const routes=[
  ['/','v-01-home'],
  ['/jobs','v-02-jobs'],
  ['/job/waiter','v-03-job'],
  ['/plan','v-04-plan'],
  ['/profile','v-05-profile'],
  ['/ask','v-06-ask'],
  ['/buddy','v-07-buddy'],
  ['/account','v-08-account'],
  ['/about','v-09-about'],
  ['/brand','v-10-brandhome'],
  ['/brand/b-hara','v-11-brandfile'],
  ['/brand/mine','v-12-brandmine'],
  ['/investor','v-13-investor'],
];
const tab=await (await fetch('http://127.0.0.1:9222/json/new?about:blank',{method:'PUT'})).json();
const ws=new WebSocket(tab.webSocketDebuggerUrl);
let id=0;const pending=new Map();const errors=[];
ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m.result);pending.delete(m.id);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails?.text||'ex');});
await new Promise(r=>ws.addEventListener('open',r));
const send=(method,params={})=>new Promise(res=>{const i=++id;pending.set(i,res);ws.send(JSON.stringify({id:i,method,params}));});
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
const js=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result.value;
const out=[];
for (const [route,name] of routes) {
  await send('Page.navigate',{url:BASE+'#'+route});
  await sleep(1400);
  // scroll to bottom
  await js("window.scrollTo(0, document.body.scrollHeight); 'ok'");
  await sleep(700);
  const geo = await js(`(() => {
    const bar=document.querySelector('.tabbar .in');
    const barRect=bar?bar.getBoundingClientRect():null;
    const app=document.querySelector('.app');
    const kids=[...app.children].filter(el=>!el.classList.contains('tabbar'));
    const last=kids[kids.length-1];
    const lr=last?last.getBoundingClientRect():null;
    const clipped=[...document.querySelectorAll('*')].filter(el=>el.children.length===0 && el.textContent.trim() && (el.scrollWidth-el.clientWidth>1) && getComputedStyle(el).overflow!=='visible').map(el=>el.textContent.trim().slice(0,40)).slice(0,5);
    return {
      barTop: barRect?Math.round(barRect.top):null,
      lastBottom: lr?Math.round(lr.bottom):null,
      lastText: last?last.textContent.replace(/\\s+/g,' ').trim().slice(-40):'',
      gap: (barRect&&lr)?Math.round(barRect.top-lr.bottom):null,
      hOverflow: document.documentElement.scrollWidth-390,
      clipped,
      jobs: document.querySelectorAll('.jobcard').length,
      scrolledToBottom: Math.round(window.scrollY+window.innerHeight) >= Math.round(document.body.scrollHeight)-2,
    };
  })()`);
  const {data}=await send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:390,height:844,scale:1}});
  writeFileSync(`${OUT}/${name}.png`,Buffer.from(data,'base64'));
  out.push({route,name,...geo});
}
console.log(JSON.stringify(out,null,1));
console.log('errors',JSON.stringify(errors));
