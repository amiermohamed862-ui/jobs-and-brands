const OUT='/workspace/app/icons';
import { writeFileSync } from 'node:fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const tab=await (await fetch('http://127.0.0.1:9226/json/new?about:blank',{method:'PUT'})).json();
const ws=new WebSocket(tab.webSocketDebuggerUrl);
let id=0;const pending=new Map();const errors=[];
ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m.result);pending.delete(m.id);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails?.text||'ex');});
await new Promise(r=>ws.addEventListener('open',r));
const send=(method,params={})=>new Promise(res=>{const i=++id;pending.set(i,res);ws.send(JSON.stringify({id:i,method,params}));});
await send('Page.enable');await send('Runtime.enable');
const js=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result.value;
await send('Emulation.setDeviceMetricsOverride',{width:1240,height:1000,deviceScaleFactor:2,mobile:false});
for (const [file,name] of [['sheet.html','icons-contact-sheet'],['big.html','icons-large']]) {
  await send('Page.navigate',{url:'file:///workspace/app/icons/'+file});
  await sleep(1800);
  const m=await send('Page.getLayoutMetrics');
  const h=Math.ceil(m.cssContentSize.height);
  const {data}=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1240,height:h,scale:1}});
  writeFileSync(`${OUT}/${name}.png`,Buffer.from(data,'base64'));
  console.log(name, 1240, h);
  if (name==='icons-large') {
    const rects = await js(`JSON.stringify([...document.querySelectorAll('.cell .icon')].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}))`);
    const list = JSON.parse(rects);
    for (let i=0;i<list.length;i++){
      const r=list[i];
      const sh=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:r.x,y:r.y,width:r.w,height:r.h,scale:2}});
      writeFileSync(`${OUT}/icon-${i+1}.png`,Buffer.from(sh.data,'base64'));
    }
    console.log('individuals', list.length);
  }
}
console.log('errors:', JSON.stringify(errors));
