const N='#0f1533',L='#a9b5ff',M='#7fe3b4',K='#ff8067',B='#f6f3ec',Y='#ffd074';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pr=(t,a,d)=>cl((t-a)/d),out=x=>1-Math.pow(1-x,4),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,mix=(a,b,x)=>a+(b-a)*x;
const back=x=>{const c=1.5;return x<=0?0:x>=1?1:1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const el=(p,c='',s='',h='')=>{const e=document.createElement('div');e.className=c;e.style.cssText=s;e.innerHTML=h;p.append(e);return e};
const S=[];window.SUONI=[];const suono=(t,k,v=1)=>SUONI.push([t,k,v]);
// scena: inizio, colore, apertura
function scena(a,bg,tipo,fa){const d=el(document.body,'sc','background:'+bg);const an=[];const A={d,a,an,
 // parola che sale da dietro una linea
 p(txt,y,size,col,t,{f='g',esc=null,x=0,w=1080,al='center'}={}){const e=el(d,'w '+f,`top:${y}px;font-size:${size}px;color:${col};left:${x}px;width:${w}px;text-align:${al};padding:.08em 0 .2em`,`<span>${txt}</span>`),s=e.firstChild;let fit=1;
  an.push(l=>{const q=out(pr(l,t,.5)),u=esc==null?0:io(pr(l,esc,.35));if(!e.mis){const W=s.scrollWidth;fit=W>w-90?(w-90)/W:1;e.mis=1;e.style.fontSize=size*fit+'px'}s.style.transform=`translateY(${(1-q)*115-u*120}%)`;e.style.visibility=l<t||u>=1?'hidden':'visible'});return e},
 card(src,x,y,w,h,t,{da='giu',r=0,bg='#111824'}={}){const e=el(d,'img card',`left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${bg} url(${src}.png) 0 0/100% auto no-repeat`);e.mv=()=>'';an.push(l=>{const q=back(pr(l,t,.65));e.style.opacity=l<t?0:1;const g=da=='giu'?`translateY(${(1-q)*900}px)`:da=='sx'?`translateX(${(q-1)*1150}px)`:da=='dx'?`translateX(${(1-q)*1150}px)`:`scale(${q})`;e.style.transform=`${g} rotate(${r*q}deg) ${e.mv(l)}`});return e},
 tel(src,x,y,w,t){const h=w*2532/1170;const e=el(d,'tel',`left:${x}px;top:${y}px;width:${w}px;height:${h}px`);const i=src.map(([s,ti])=>{const m=el(e,'img',`background-image:url(${s}.png)`);m.ti=ti;return m});e.mv=()=>'';an.push(l=>{const q=out(pr(l,t,.8));e.style.transform=`translateY(${(1-q)*1500}px) ${e.mv(l)}`;i.forEach(m=>m.style.opacity=m.ti==null?1:pr(l,m.ti,.22))});return e},
 dito(p,x,y,t){const c=el(p,'abs',`left:${x-50}px;top:${y-50}px;width:100px;height:100px;border-radius:50%;background:rgba(255,255,255,.55);z-index:5`),o=el(p,'abs',`left:${x-50}px;top:${y-50}px;width:100px;height:100px;border-radius:50%;border:6px solid #fff;z-index:5`);an.push(l=>{const q=pr(l,t-.25,.25),f=pr(l,t,.45);c.style.opacity=q*(1-f);c.style.transform=`scale(${1.5-.7*q})`;o.style.opacity=l>t?1-f:0;o.style.transform=`scale(${.8+f*1.7})`});suono(a+t,'tocco')},
 fai(f){an.push(f)}};
 fa(A);S.push({a,d,an,tipo});if(a>0)suono(a-.05,'via')}
// aperture
const APRI={cerchio:q=>`circle(${q*115}% at 50% 46%)`,su:q=>`inset(${(1-q)*100}% 0 0 0)`,diag:q=>`polygon(0 ${100-q*160}%,100% ${160-q*160}%,100% 100%,0 100%)`,lato:q=>`inset(0 0 0 ${(1-q)*100}%)`,sip:q=>`inset(${(1-q)*50}% 0)`,no:()=>'none'};
const num=(e,col,bg,n)=>e; 
function passo(A,n,col,ink,t=.15){const e=el(A.d,'abs g',`left:490px;top:205px;width:100px;height:100px;border-radius:50%;background:${col};color:${ink};font-size:58px;line-height:100px;text-align:center;letter-spacing:0`,n);A.fai(l=>{e.style.transform=`scale(${back(pr(l,t,.45))})`})}


// fattura di carta disegnata: nome e importo
const carta=(A,n,v,x,y,r,w=760)=>{const e=el(A.d,'abs',`left:${x}px;top:${y}px;width:${w}px;height:290px;background:#fffdf7;color:${N};border-radius:18px;box-shadow:0 26px 60px rgba(20,10,20,.28);transform-origin:50% 50%`,`<div class=g style="position:absolute;left:44px;top:38px;font-size:30px;letter-spacing:.04em;color:#9a94a8">Fattura</div><div class=c style="position:absolute;left:44px;top:84px;font-size:76px;line-height:80px;white-space:nowrap">${n}</div><div style="position:absolute;left:44px;right:44px;top:186px;border-top:4px dashed #d9d3c6"></div><div class=g style="position:absolute;right:44px;top:200px;font-size:66px;line-height:70px">${v} CHF</div>`);e.r=r;return e};
const ritaglio=(A,imgs,x,y,w,da,h,t,opt)=>{const k=w/1074;const e=A.card(imgs[0][0],x,y,w,h*k,t,opt);e.style.backgroundPosition=`0 ${-da*k}px`;const s=imgs.slice(1).map(([n,ti])=>{const m=el(e,'abs',`inset:0;background:url(${n}.png) 0 ${-da*k}px/100% auto no-repeat`);A.fai(l=>m.style.opacity=pr(l,ti,.12));return m});e.k=k;return e};
const segno=(A,e,y,h,t,c)=>{const b=el(e,'abs',`left:${20*e.k}px;top:${y*e.k}px;width:${1034*e.k}px;height:${h*e.k}px;border:7px solid ${c};border-radius:30px`);A.fai(l=>{const q=back(pr(l,t,.4));b.style.opacity=q;b.style.transform=`scale(${1.2-.2*q})`});suono(A.a+t,'nota')};

// 1 GANCIO: il conto scende a zero e lo schermo diventa verde
scena(0,N,'no',A=>{const ver=el(A.d,'abs',`inset:0;background:${M}`);A.fai(l=>{ver.style.clipPath=`circle(${out(pr(l,1.86,.55))*125}% at 50% 62%)`});
 const m=(tx,y,s,f)=>{const e=el(A.d,'w '+f,`top:${y}px;font-size:${s}px;padding:.08em 0 .2em`,`<span>${tx}</span>`);return e};
 const T=[m('Perché a gennaio',270,140,'c'),m('sei sempre',410,166,'g'),m('al verde?',590,196,'g'),m('2400',1000,350,'g'),m('CHF sul conto',1360,88,'c')];
 A.fai(l=>{const g=pr(l,1.95,.12)>.5;T.forEach((e,i)=>{e.style.color=g?N:(i==2?M:B)});T[3].firstChild.textContent=String(Math.round(2400*(1-io(pr(l,.25,1.6))))).replace(/(\d)(\d{3})$/,'$1’$2');T[3].firstChild.style.transform=`scale(${1+.14*Math.sin(pr(l,1.86,.35)*Math.PI)})`;[0,1,2].forEach(i=>T[i].firstChild.style.transform=`translateY(${(1-out(pr(l+.4,i*.07,.38)))*110}%)`)})});
// 2 le fatture arrivano insieme
scena(2.5,K,'diag',A=>{A.p('Gennaio',300,190,N,.1,{f:'c',esc:4.15});
 [['Assicurazione auto','960',.24,-4,130,620],['Imposta di circolazione','420',1.68,3,190,930],['Canone radio e TV','300',3.36,-3,140,1240]].forEach(([n,v,t,r,x,y],i)=>{const e=carta(A,n,v,x,y,r);suono(A.a+t+.12,'colpo',.9);A.fai(l=>{const q=out(pr(l,t,.35)),j=back(pr(l,4.75+i*.07,.5));e.style.opacity=l<t?0:1;const sc=Math.sin(pr(l,6.04,.4)*Math.PI*4)*8*(1-pr(l,6.04,.4));e.style.transform=`translate(${mix(0,160-x,j)+sc}px,${mix((1-q)*-1500,[210,20,-170][i],j)}px) rotate(${mix(r,[-9,5,-2][i],j)}deg)`})});
 A.p('Arrivano',250,120,N,4.3,{f:'c'});A.p('tutte insieme',370,150,B,4.75);suono(A.a+5.0,'colpo',1);A.p('proprio dopo le feste.',1440,104,N,6.0,{f:'c'})});
// 3 ogni anno
scena(9.85,L,'cerchio',A=>{A.p('Eppure lo sai:',300,130,N,.12,{f:'c'});
 const c=el(A.d,'abs',`left:200px;top:560px;width:680px;height:640px;border-radius:60px;background:${B};overflow:hidden;box-shadow:0 30px 80px rgba(5,8,25,.3)`,`<div class=c style="height:170px;background:${K};color:${N};font-size:104px;line-height:150px;text-align:center">gennaio</div>`);A.fai(l=>c.style.transform=`scale(${back(pr(l,.2,.45))})`);
 [['2025',-1],['2026',1.15],['2027',1.75]].forEach(([a,t])=>{const e=el(c,'abs g',`left:0;top:170px;width:680px;height:470px;background:${B};color:${N};font-size:250px;line-height:440px;text-align:center`,a);A.fai(l=>e.style.transform=`translateY(${(1-out(pr(l,t,.35)))*100}%)`);if(t>0)suono(A.a+t,'colpo',.7)});
 A.p('tornano',1270,120,N,1.3,{f:'c'});A.p('ogni anno.',1385,180,N,1.75)});
// 4 l'app
scena(12.55,N,'su',A=>{A.p('LifePilot è un’app',235,122,L,.18,{f:'c'});A.p('che ti prepara',375,128,B,1.55);A.p('prima.',515,170,M,2.2);
 const T=A.tel([['feb',null]],200,760,680,.2);T.mv=l=>`scale(${1+.03*pr(l,.8,2.2)})`});
// 5 scrivi la fattura
scena(15.5,B,'diag',A=>{passo(A,'1',N,B);A.p('scrivi',318,104,N,.7,{f:'c'});A.p('la fattura',412,170,N,1.1);A.p('e quanto costa',590,76,N,1.7,{f:'c'});
 const e=ritaglio(A,[['f0'],['f1',1.35],['f2',2.95]],80,740,920,0,765,.3);
 A.dito(e,300,430,1.2);A.dito(e,300,570,2.6);
 const n=el(A.d,'abs g',`left:290px;top:1440px;width:500px;height:170px;border-radius:85px;background:${K};color:${N};font-size:100px;line-height:164px;text-align:center`,'960 CHF');A.fai(l=>n.style.transform=`scale(${back(pr(l,3.0,.45))}) rotate(-3deg)`);suono(A.a+3.0,'nota')});
// 6 in quanti mesi
scena(20.35,M,'cerchio',A=>{passo(A,'2',N,M);A.p('scegli in',318,104,N,.65,{f:'c'});A.p('quanti mesi',412,160,N,1.1);
 ritaglio(A,[['f2'],['f3',2.2]],80,680,920,772,252,.35);
 'GFMAMGLASOND'.split('').forEach((x,i)=>{const e=el(A.d,'abs g',`left:${84+(i%6)*155}px;top:${980+(i>5)*160}px;width:137px;height:137px;border-radius:34px;background:${N};color:${M};font-size:66px;line-height:134px;text-align:center`,x);A.fai(l=>e.style.transform=`scale(${back(pr(l,1.15+i*.085,.3))})`);suono(A.a+1.15+i*.085,'tic',.8)});
 A.p('12 mesi',1320,190,N,2.24);suono(A.a+2.24,'nota')});
// 7 il conto lo fa l'app
scena(23.25,Y,'lato',A=>{A.p('L’app fa il conto:',290,120,N,.12,{f:'c'});
 const n=el(A.d,'abs g',`left:0;width:1080px;top:480px;text-align:center;font-size:400px;line-height:400px;color:${N}`);A.fai(l=>{n.textContent=Math.round(mix(960,80,io(pr(l,.5,.95))));n.style.transform=`scale(${1+.12*Math.sin(pr(l,1.45,.35)*Math.PI)})`});suono(A.a+1.45,'nota');
 A.p('franchi al mese',900,130,N,1.8,{f:'c'});ritaglio(A,[['f3']],80,1130,920,1360,190,.35)});
// 8 le altre
scena(26.2,L,'su',A=>{passo(A,'3',N,L);A.p('aggiungi',318,104,N,.75,{f:'c'});A.p('le altre',412,170,N,1.2);
 const e=ritaglio(A,[['lista']],80,660,920,0,715,.25),k=e.k;[[272,155,.55],[428,150,1.15],[579,130,1.55]].forEach(([y,h,t])=>{const r=el(e,'abs',`left:${20*k}px;top:${y*k}px;width:${1034*k}px;height:${h*k}px;background:#111824`);A.fai(l=>r.style.transform=`translateX(${out(pr(l,t,.4))*105}%)`);suono(A.a+t,'tic',.8)});
 const a=el(A.d,'abs g',`left:80px;width:920px;top:1320px;height:230px;border-radius:60px;background:${N};color:${B};text-align:center;font-size:130px;line-height:222px`,'1’680 CHF'),b=el(A.d,'abs',`left:80px;width:920px;top:1320px;height:230px;border-radius:60px;background:${M};color:${N};text-align:center;white-space:nowrap`,'<span class=g style="font-size:160px;line-height:222px">140</span><span class=c style="font-size:96px"> CHF al mese</span>');
 A.fai(l=>{const q=io(pr(l,4.75,.4));a.style.transform=`scale(${back(pr(l,2.75,.4))}) scaleY(${1-q})`;a.style.opacity=q<1?1:0;b.style.transform=`scaleY(${back(pr(l,5.0,.45))})`});suono(A.a+2.8,'colpo',.7);suono(A.a+5.05,'nota')});
// 9 il piano
scena(32.7,N,'diag',A=>{passo(A,'4',M,N);A.p('ogni mese sai quanto',318,104,B,.9,{f:'c'});A.p('mettere da parte',418,130,M,1.95,{esc:3.0});A.p('ti resta da vivere',418,130,M,3.45);
 const e=ritaglio(A,[['piano']],60,660,960,0,585,.3);segno(A,e,277,78,2.3,K);segno(A,e,388,64,3.85,M);
 const f=(tx,c,t,x,r)=>{const n=el(A.d,'abs',`left:${x}px;top:1250px;width:460px;height:250px;border-radius:56px;background:${c};color:${N};text-align:center`,tx);A.fai(l=>n.style.transform=`scale(${back(pr(l,t,.45))}) rotate(${r}deg)`)};
 f('<div class=g style="font-size:130px;line-height:140px;margin-top:14px">140</div><div class=c style="font-size:60px;line-height:62px">da parte</div>',K,2.4,60,-2);f('<div class=g style="font-size:130px;line-height:140px;margin-top:14px">2’525</div><div class=c style="font-size:60px;line-height:62px">da vivere</div>',M,3.95,560,2)});
// 10 niente paura
scena(37.5,M,'cerchio',A=>{A.p('Così il prossimo gennaio',270,104,N,.12,{f:'c'});A.p('non ti fa',380,150,N,1.75);A.p('più paura.',540,170,B,2.25);
 [['Assicurazione auto','960',-1.5,140,760],['Imposta di circolazione','420',1,180,1058],['Canone radio e TV','300',-1,140,1356]].forEach(([n,v,r,x,y],i)=>{const e=carta(A,n,v,x,y,r);const t=.25+i*.12,s=1.1+i*.3;A.fai(l=>e.style.transform=`translateY(${(1-out(pr(l,t,.5)))*1300}px) rotate(${r}deg)`);const c=el(e,'abs',`left:44px;top:198px;width:80px;height:80px;border-radius:50%;background:${N}`,`<svg viewBox="0 0 100 100"><path d="M28 52l16 16 30-34" fill="none" stroke="${M}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`);A.fai(l=>c.style.transform=`scale(${back(pr(l,s,.4))})`);suono(A.a+s,'nota',.8)})});
// 9 domanda
scena(40.85,N,'sip',A=>{A.p('E tu?',245,120,L,.13,{f:'c'});A.p('Quale fattura',380,122,B,.75,{f:'c'});A.p('ti rovina',500,170,M,1.42);A.p('gennaio?',670,250,M,1.85);
 const c=el(A.d,'abs',`left:80px;top:1130px;width:920px;height:150px;border-radius:75px;background:#1c2448;border:3px solid #3b4680;color:#c9d0f5;font-family:G;font-weight:600;font-size:50px;line-height:140px;padding:0 56px`,'<span></span><i style="display:inline-block;width:5px;height:58px;background:#7fe3b4;vertical-align:-10px;margin-left:6px"></i>');const tx='Aggiungi un commento…';A.fai(l=>{c.style.transform=`translateY(${(1-out(pr(l,2.6,.5)))*900}px)`;c.firstChild.textContent=tx.slice(0,Math.floor(pr(l,3.0,.9)*tx.length));c.lastChild.style.opacity=Math.floor(l*2.4)%2?0:1});suono(A.a+2.6,'nota');
 const s=el(A.d,'abs c',`left:0;width:1080px;top:1320px;text-align:center;font-size:58px;color:${L}`,'basta una parola');A.fai(l=>{s.style.opacity=pr(l,3.9,.35)})});
window.DUR=46.4;
window.render=t=>{S.forEach((s,i)=>{const fine=S[i+1]?S[i+1].a+.6:99,on=t>=s.a&&t<fine;s.d.style.display=on?'block':'none';if(!on)return;const q=io(pr(t,s.a,.55));s.d.style.clipPath=s.tipo=='no'||q>=1?'none':APRI[s.tipo](q);s.an.forEach(f=>f(t-s.a))})};
