const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('/opt/node-tools/node_modules/playwright');
const root='/tmp/claude-0/s/093223728576/scratchpad/web',out=__dirname+'/o';const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.ttf':'font/ttf','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,p);for(const c of [f,f+'.html',path.join(f,'index.html'),path.join(root,'index.html')]){if(fs.existsSync(c)&&fs.statSync(c).isFile()){r.writeHead(200,{'content-type':mime[path.extname(c)]||'application/octet-stream'});return fs.createReadStream(c).pipe(r);}}r.writeHead(404);r.end();});
srv.listen(0,async()=>{const B='http://localhost:'+srv.address().port;const b=await chromium.launch({args:['--no-sandbox']});try{
 const ctx=await b.newContext({locale:'it-IT',viewport:{width:390,height:844},deviceScaleFactor:3});const pg=await ctx.newPage();pg.setDefaultTimeout(8000);const w=ms=>pg.waitForTimeout(ms);
 await pg.addLocatorHandler(pg.getByText('Salta tutti i tutorial',{exact:true}),async l=>{await l.click();});
 const skip=async()=>{for(const t of ['Salta il tour','Salta tutti i tutorial']){const l=pg.getByText(t,{exact:true});if(await l.count()){await l.last().click({timeout:2000}).catch(()=>{});await w(300);}}};
 await pg.goto(B+'/',{waitUntil:'networkidle'});await w(700);await pg.getByText('Modalità demo (serve il codice)').click();await w(400);await pg.getByPlaceholder('Codice').fill('1');await pg.getByText('Apri la demo',{exact:true}).click();await w(2500);await skip();await pg.keyboard.press('Escape');await w(300);await skip();
 const H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 await ctx.route(/workers\.dev/,async r=>{const q=r.request();if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:H});try{const x=await fetch(q.url(),{method:q.method(),headers:{'content-type':'application/json'},body:q.postData()||undefined,signal:AbortSignal.timeout(40000)});const t=await x.text();console.log('AI vera',q.url().split('/').slice(2).join('/'),x.status,t.slice(0,300));r.fulfill({status:x.status,headers:{...H,'content-type':'application/json'},body:t})}catch(e){console.log('AI err',e.message);r.abort()}});
 pg.on('dialog',d=>{d.accept()});
 const shot=async n=>{await skip();await pg.screenshot({path:out+'/'+n+'.png'});console.log('##',n,(await pg.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(-900))};
 const tap=async(t,o={})=>{await pg.getByText(t,{exact:true}).last().click(o);await w(700)};
 const up=async(btn,file)=>{await tap(btn);const [fc]=await Promise.all([pg.waitForEvent('filechooser'),pg.getByText('Scegli dalla galleria',{exact:true}).last().click()]);await fc.setFiles(__dirname+'/'+file);};
 await pg.goto(B+'/payroll',{waitUntil:'networkidle'});await w(1200);{const l=pg.getByText('Sblocca tutte le funzioni',{exact:true});if(await l.count()){await l.last().click();await w(1200);await pg.goto(B+'/payroll',{waitUntil:'networkidle'});await w(1200);}}
 await tap('Contratto');await pg.getByPlaceholder('12,50').fill('14');await pg.getByPlaceholder('40',{exact:true}).fill('40');await tap('Pagate con maggiorazione');await pg.getByPlaceholder('25',{exact:true}).fill('25');
 const sv=pg.getByText(/^Salva/).last();console.log('salva:',await sv.innerText());await sv.click();await w(900);await tap('Mese');await pg.mouse.move(195,300);await pg.mouse.wheel(0,-4000);await w(400);
 await up('Da foto','ore.jpg');await pg.getByText(/ottobre 2026/i).first().waitFor({timeout:45000}).catch(()=>{});await w(1500);await shot('m0');
 const c=pg.getByText(/^Conferma fino a oggi/).last();if(await c.count()){await c.click();await w(5000);}await pg.mouse.wheel(0,-4000);await w(500);await shot('m1');
 await tap('Buste paga');await shot('s0');await up('Carica una busta paga','b.jpg');await w(500);await shot('s1');await pg.getByText('Nuova busta paga',{exact:true}).waitFor({timeout:45000});await w(4500);await pg.getByPlaceholder('2026-10').fill('2026-10');await w(300);await shot('s2');
 await tap('Salva');await w(5000);await shot('s3');await pg.mouse.move(195,500);await pg.mouse.wheel(0,260);await w(600);await shot('s4');for(const x of ['Ottobre 2026',/^Le tue ore confermate/,/^lordo 2464/,'Le tue buste paga']){const l=pg.getByText(x).last();console.log('BOX',String(x),JSON.stringify(await l.boundingBox()))}
}catch(e){console.log('ERR',e.message.slice(0,600))}
await b.close();srv.close();});
