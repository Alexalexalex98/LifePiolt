const apri=require('./app.cjs');(async()=>{const {b,p,f}=await apri('/lifefinance?sito=1');const s=n=>p.screenshot({path:`rf/s/${n}.png`});;
await f.click('[aria-label="Carica file"]');await p.waitForTimeout(1300);;
const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:8000}),f.locator('[role=button]',{hasText:'Scegli un file (CSV'}).last().click()]);await fc.setFiles('rf/estratto.csv');await p.waitForTimeout(3000);;
await f.locator('[role=button]',{hasText:'Vedi e correggi'}).last().click();await p.waitForTimeout(1200);;
await f.locator('[role=button]',{hasText:/^Sì, importa/}).last().click();await p.waitForTimeout(2500);;console.log((await f.evaluate(()=>document.body.innerText)).slice(-500));
const alto=async h=>{await p.setViewportSize({width:390,height:h});await p.evaluate(h=>document.querySelector('iframe').style.height=h+'px',h);await p.waitForTimeout(1500)};
await p.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({lp:'apri',page:'monthPlan',params:{sito:'9'}},location.origin));await alto(2500);
console.log(await f.evaluate(()=>[...document.querySelectorAll('input')].map((x,i)=>i+':'+x.value+'/'+x.placeholder).join(' | ')),await f.evaluate(()=>[...document.querySelectorAll('[aria-label]')].filter(x=>x.offsetParent).map(x=>x.getAttribute('aria-label')).join(' | ')));
for(let k=0;k<2;k++){const q=await f.evaluate(()=>{const l=[...document.querySelectorAll('input')].filter(x=>['2100','720'].includes(x.value)&&x.offsetParent);if(!l.length)return null;const r=l[0].getBoundingClientRect();return [r.right+28,r.top+r.height/2]});if(q){await p.mouse.click(...q);await p.waitForTimeout(900);const c=f.locator('[role=button]',{hasText:/^(Elimina|Rimuovi|Togli|Sì.*)$/});if(await c.count())await c.last().click();await p.waitForTimeout(900)}}
const e=await f.evaluateHandle(()=>[...document.querySelectorAll('input')].find(x=>x.value==='7400'&&x.offsetParent));await e.asElement().fill('5200');await e.asElement().press('Tab');await p.waitForTimeout(6500);await s('mese');
await b.close()})().catch(e=>{console.log('KO',e.message.slice(0,500));process.exit(1)})
