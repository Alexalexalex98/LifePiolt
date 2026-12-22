const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');
(async()=>{const dir=require('path').resolve(process.argv[2]),mode=process.argv[3],DUR=+process.argv[4];const b=await chromium.launch({args:['--allow-file-access-from-files']});
const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+dir+'/index.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.evaluate(()=>render(0));return p};
const s=async(p,t,o)=>{await p.evaluate(t=>render(t),t);await p.screenshot({path:o,type:'jpeg',quality:95})};
if(mode=='t'){const p=await mk();for(const t of process.argv.slice(4))await s(p,+t,`${dir}/f/t_${t}.jpg`)}
else{const N=Math.round(DUR*30);let i=0;await Promise.all([1,2,3,4].map(async()=>{const p=await mk();while(i<N){const n=i++;await s(p,n/30,`${dir}/f/${String(n).padStart(4,'0')}.jpg`)}}));console.log('frames',N)}
await b.close()})();
