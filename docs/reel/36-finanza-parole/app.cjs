const { chromium } = require('/opt/node-tools/node_modules/playwright');
// apre l'app della prova in un riquadro a tutto schermo
module.exports=async(rotta,h=844)=>{const b=await chromium.launch();const c=await b.newContext({locale:'it-IT',viewport:{width:390,height:h},deviceScaleFactor:3,isMobile:true,hasTouch:true});const p=await c.newPage();await c.clock.install({time:new Date('2026-12-08T09:30:00')});
await p.route('**/w.html',r=>r.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#05070b"><iframe src="/lifepilot-app${rotta}" style="border:0;width:390px;height:${h}px;display:block"></iframe>`}));
await p.goto('http://localhost:8124/w.html');let f;for(let i=0;i<60&&!f;i++){await p.waitForTimeout(400);f=p.frames().find(x=>/lifepilot-app/.test(x.url()))}
await f.waitForFunction(()=>document.body.innerText.length>150,null,{timeout:25000});await p.waitForTimeout(2500);return{b,p,f}};
