const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('/opt/node-tools/node_modules/playwright');
const root=process.argv[2],out=process.argv[3];const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.ttf':'font/ttf','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,p);for(const c of [f,f+'.html',path.join(f,'index.html'),path.join(root,'index.html')]){if(fs.existsSync(c)&&fs.statSync(c).isFile()){r.writeHead(200,{'content-type':mime[path.extname(c)]||'application/octet-stream'});return fs.createReadStream(c).pipe(r);}}r.writeHead(404);r.end();});
srv.listen(0,async()=>{const B='http://localhost:'+srv.address().port;const b=await chromium.launch({args:['--no-sandbox']});
 const ctx=await b.newContext({locale:'it-IT',viewport:{width:390,height:844},deviceScaleFactor:3});const pg=await ctx.newPage();const w=ms=>pg.waitForTimeout(ms);
 await pg.addLocatorHandler(pg.getByText('Salta tutti i tutorial',{exact:true}),async l=>{await l.click();});
 const skip=async()=>{for(const t of ['Salta il tour','Salta tutti i tutorial']){const l=pg.getByText(t,{exact:true});if(await l.count()){await l.last().click({timeout:2000}).catch(()=>{});await w(300);}}};
 const clean=()=>pg.evaluate(()=>{const e=[...document.querySelectorAll('*')].filter(x=>x.children.length==0&&/Qualcosa non ha funzionato/.test(x.textContent))[0];if(e){let p=e;while(p.parentElement&&p.parentElement.getBoundingClientRect().height<160)p=p.parentElement;p.style.visibility='hidden'}});
 await pg.goto(B+'/',{waitUntil:'networkidle'});await w(700);await pg.getByText('Modalità demo (serve il codice)').click();await w(400);await pg.getByPlaceholder('Codice').fill('1');await pg.getByText('Apri la demo',{exact:true}).click();await w(2500);await skip();await pg.keyboard.press('Escape');await w(300);await skip();
 const meta={};
 const go=async(u)=>{await pg.goto(B+u,{waitUntil:'networkidle'});await w(1500);await skip();if(await pg.getByText('Si sblocca presto').count()){await pg.getByText('Sblocca tutte le funzioni',{exact:true}).click().catch(()=>{});await w(900);await pg.goto(B+u,{waitUntil:'networkidle'});await w(1500);await skip();}};
 const snap=async(n,marks=[])=>{await clean();await w(150);await pg.screenshot({path:`${out}/${n}.png`});meta[n]={};for(const m of marks){const bs=[];for(const l of await pg.getByText(m,{exact:true}).all()){const x=await l.boundingBox();if(x&&x.y>0&&x.y<844)bs.push([x.x,x.y,x.width,x.height].map(v=>Math.round(v*3)))}meta[n][m]=bs}console.log(n,JSON.stringify(meta[n]))};
 const toY=async(txt,y)=>{for(let i=0;i<4;i++){const x=await pg.getByText(txt,{exact:true}).first().boundingBox();if(!x)break;const d=x.y-y;if(Math.abs(d)<3)break;await pg.mouse.move(195,450);await pg.mouse.wheel(0,d);await w(350)}};
 await go('/lifehealth');await toY('La tua vita in un dato',120);await snap('health',['Relazioni','33','79','Sonno']);
 await go('/lifefinance');await toY('BENESSERE FINANZIARIO',130);await snap('fin',['Entrate','Uscite','Prossime scadenze']);
 await toY('Dove vanno le spese',325);await snap('spese',['Affitto','Alimentari/Casa','Cassa malati','Abbonamenti']);
 
 await b.close();srv.close();});
