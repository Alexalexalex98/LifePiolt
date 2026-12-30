const {chromium}=require('/opt/node-tools/node_modules/playwright');const U='http://127.0.0.1:8123';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,locale:'it-IT'});const g=await c.newPage();await c.clock.install({time:new Date('2027-01-08T09:00:00')});
const w=t=>g.waitForTimeout(t);const tap=async t=>{await g.getByText(t,{exact:true}).last().click({timeout:5000});await w(900)};
await g.addInitScript(()=>{const s=(k,st)=>{if(!localStorage[k])localStorage[k]=JSON.stringify({state:st,version:1})};if(localStorage['lp2-app']){const j=JSON.parse(localStorage['lp2-app']);j.state.moodAskedDay=new Date().toISOString().slice(0,10);localStorage['lp2-app']=JSON.stringify(j)}else localStorage['lp2-app']=JSON.stringify({state:{moodAskedDay:'2027-01-08',onboarded:true,demo:false,account:{name:'Luca',email:''},language:'it',currency:'CHF',appearance:'Scuro'},version:0});s('lp2-tour',{mode:'open',startedAt:1,unlockedAt:{},baseline:{},level:9,allUnlocked:true,seen:['welcome'],pending:null,tutOff:true});s('lp2-monthPlan',{income:{mode:'fixed',amount:4600},extraFixed:[{id:'a',name:'Affitto',amount:1450},{id:'b',name:'Cassa malati',amount:390},{id:'c',name:'Internet e telefono',amount:95}],goals:[],plans:[],savingsAccount:'',answers:{}})});
const go=async p=>{await g.goto(U+p);await w(4000)};

const shot=n=>g.screenshot({path:'s/'+n+'.png'});
try{await go('/monthPlan');await g.getByText('Distribuisci una fattura').last().scrollIntoViewIfNeeded();await w(700);
let k=0;for(const [n,t] of [['Assicurazione auto','960'],['Imposta di circolazione','420'],['Canone radio e TV','300']]){await tap('Distribuisci una fattura');if(!k)await shot('f0');
await g.getByPlaceholder('Che fattura è (es. Imposte, Assicurazione)').fill(n);if(!k)await shot('f1');await g.getByPlaceholder('Importo totale').fill(t);await w(300);if(!k)await shot('f2');
for(const x of await g.locator('input').filter({visible:true}).all())if(await x.inputValue()==='6')await x.fill('12');await w(500);if(!k)await shot('f3');k++;await tap('Crea il piano');await w(3000)}
const alto=async h=>{await g.setViewportSize({width:390,height:h});await w(1200)};await alto(2200);
const card=async(re,n)=>{const h=await g.evaluateHandle(re=>{const e=[...document.querySelectorAll('div')].filter(x=>x.offsetParent&&re.split('|').every(r=>x.innerText&&x.innerText.includes(r))&&getComputedStyle(x).borderTopWidth!='0px').sort((a,b)=>a.innerText.length-b.innerText.length);return e[0]},re);await h.asElement().screenshot({path:'s/'+n+'.png'});console.log(n,await h.asElement().boundingBox())};
await card('Da mettere da parte|Canone radio e TV','lista');
await c.clock.setSystemTime(new Date('2027-02-01T09:00:00'));await alto(844);await go('/monthPlan');const X=g.getByLabel('Chiudi',{exact:true});if(await g.getByText('Come ti senti?').count())await X.last().click().catch(async()=>{await g.keyboard.press('Escape')});await w(1500);await shot('feb');await alto(2200);await card('Piano di febbraio|Ti restano da vivere','piano');
}catch(e){console.log(e.message.slice(0,500));await g.screenshot({path:'gerr.png'})}await b.close()})()
