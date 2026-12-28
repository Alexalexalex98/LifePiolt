const apri=require('./app.cjs');(async()=>{const {b,p,f}=await apri('/lifefinance?sito=1');const s=n=>p.screenshot({path:`rf/s/${n}.png`});await s('c0');
await f.click('[aria-label="Carica file"]');await p.waitForTimeout(1300);await s('c1');
const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:8000}),f.locator('[role=button]',{hasText:'Scegli un file (CSV'}).last().click()]);await fc.setFiles('rf/estratto.csv');await p.waitForTimeout(3000);await s('c2');
await f.locator('[role=button]',{hasText:'Vedi e correggi'}).last().click();await p.waitForTimeout(1200);await s('c3');
await f.locator('[role=button]',{hasText:/^Sì, importa/}).last().click();await p.waitForTimeout(2500);await s('c4');console.log((await f.evaluate(()=>document.body.innerText)).slice(-500));
const alto=async h=>{await p.setViewportSize({width:390,height:h});await p.evaluate(h=>document.querySelector('iframe').style.height=h+'px',h);await p.waitForTimeout(1500)};
await alto(2500);await p.clock.runFor?.(0).catch(()=>{});await p.waitForTimeout(6500);await s('quadro');
await f.click('[aria-label="Budget"]');await p.waitForTimeout(1000);await s('Budget0');await f.locator('[role=button]',{hasText:'Usa come budget'}).last().click();await p.waitForTimeout(1200);console.log((await f.evaluate(()=>document.body.innerText)).slice(-200));await p.waitForTimeout(5000);await s('Budget');
await f.click('[aria-label="Bollette"]');await p.waitForTimeout(1200);await s('Bollette');await f.click('[aria-label="Quadro"]');await p.waitForTimeout(1200);await s('quadro2');
await p.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({lp:'apri',page:'monthPlan',params:{sito:'9'}},location.origin));await p.waitForTimeout(2500);await s('mese');console.log(f.url());
await b.close()})().catch(e=>{console.log('KO',e.message.slice(0,500));process.exit(1)})
