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

// 1 GANCIO: il livello scende
scena(0,N,'no',A=>{const liq=el(A.d,'abs',`left:-200px;width:1480px;height:2600px;top:0;background:${M}`),bordo=el(A.d,'abs','left:0;top:0;width:1080px;height:1920px');
 bordo.innerHTML=`<svg width=1080 height=1920><path fill="${M}"/></svg>`;liq.style.display='none';const pa=bordo.querySelector('path');
 const testi=(p,col)=>{const m=(tx,y,s,f,cc)=>{const e=el(p,'w '+f,`top:${y}px;font-size:${s}px;color:${cc||col};padding:.08em 0 .2em`,`<span>${tx}</span>`);return e.firstChild};return[m('Sai dove',300,150,'c'),m('finiscono',445,196,'g'),m('i tuoi soldi?',650,170,'c'),m('5200',1010,330,'g'),m('CHF',1330,90,'g')]};
 const sotto=testi(A.d,B),top=el(A.d,'abs','inset:0'),sopra=testi(top,N);
 A.fai(l=>{const v=Math.round(5200*(1-io(pr(l,.4,1.95)))),y0=mix(-60,1990,io(pr(l,.3,2.3)));let p=`M0 1920`;const on=(x)=>y0+Math.sin(x/170+l*5)*26*(1-pr(l,2.2,.4))+Math.sin(x/90-l*4)*9;p+=` L0 ${on(0)}`;let clip='0 100%,';const pts=[];for(let x=0;x<=1080;x+=30){p+=` L${x} ${on(x)}`;pts.push(`${x}px ${on(x)}px`)}pa.setAttribute('d',p+' L1080 1920Z');top.style.clipPath=`polygon(0 1920px,${pts.join(',')},1080px 1920px)`;
  for(const g of[sotto,sopra]){g[3].textContent=String(v).replace(/(\d)(\d{3})$/,'$1’$2');const z=[.02,.1,.2];[0,1,2].forEach(i=>{g[i].style.transform=`translateY(${(1-out(pr(l+.35,z[i],.4)))*110}%)`});g[3].style.transform=`scale(${1+.06*Math.sin(pr(l,2.35,.3)*Math.PI)})`}})});
// 2 problema
scena(2.65,K,'diag',A=>{A.p('Arriva',250,130,N,.2,{f:'c'});A.p('lo stipendio.',370,150,N,.5);
 [['Affitto','1450',1.2,-3],['Cassa malati','390',1.4,2],['Supermercato','736',1.6,-2],['Ristorante','219',1.8,3],['Abbonamenti','73',2.0,-2]].forEach(([n,v,t,r],i)=>{const e=el(A.d,'abs',`left:120px;top:${620+i*142}px;width:840px;height:128px;border-radius:34px;background:${i%2?N:B};color:${i%2?B:N};font-family:G;font-weight:600;font-size:56px;line-height:122px;padding:0 48px;letter-spacing:-.03em`,`${n}<span style="position:absolute;right:48px;font-weight:800">−${v}</span>`);suono(A.a+t,'colpo',.7);A.fai(l=>{const q=out(pr(l,t,.28)),f=io(pr(l,2.35+i*.04,.45));e.style.opacity=l<t?0:1;e.style.transform=`translate(${(i%2?-1:1)*0}px,${f*1500}px) rotate(${r+f*(i%2?18:-20)}deg) scale(${1.5-.5*q})`})});
 A.p('E a fine mese',760,120,N,2.55,{f:'c'});A.p('non sai',890,215,N,3.12);A.p('perché.',1085,215,B,3.4);suono(A.a+3.4,'colpo',1)});
// 3 l'app
scena(7.92,L,'cerchio',A=>{A.p('LifePilot',215,118,N,.2,{f:'c'});A.p('è un’app che li',325,112,N,1.08,{f:'c'});A.p('mette in ordine.',440,142,N,1.85);
 const T=A.tel([['q',null]],190,690,700,.35);T.mv=l=>`scale(${1+.02*pr(l,1,3)})`});
// 4 estratto
scena(11.07,N,'su',A=>{passo(A,'1',M,N);A.p('Carichi',318,104,B,.8,{f:'c'});A.p('il file che scarichi dalla tua banca',562,62,B,1.9,{f:'c'});A.p('l’estratto conto',412,130,M,1.1);
 const T=A.tel([['q',null],['c1',2.1],['c2',3.15]],210,680,660,.35);const k=628/390;A.dito(T,16+53*k,16+170*k,1.85);A.dito(T,16+195*k,16+514*k,2.9);
 T.mv=l=>`translateY(${-io(pr(l,3.8,.6))*60}px)`;
 const velo=el(A.d,'abs','inset:0;background:rgba(8,11,30,.72)');A.d.append(velo);A.fai(l=>velo.style.opacity=pr(l,3.85,.35));
 const e=el(A.d,'abs',`left:70px;top:890px;width:940px;height:300px;border-radius:52px;background:${B};color:${N};text-align:center;overflow:hidden`,`<div class=g style="font-size:176px;line-height:190px;margin-top:6px"></div><div class=c style="font-size:66px;line-height:70px">movimenti letti dall’app</div>`);A.fai(l=>{e.style.transform=`scale(${back(pr(l,4.0,.45))}) rotate(-2deg)`;e.firstChild.textContent=Math.round(38*out(pr(l,4.05,.7)))});suono(A.a+4.0,'nota');
 const f=el(A.d,'abs c',`left:0;width:1080px;top:1240px;text-align:center;font-size:70px;color:${B}`,'e divisi per tipo di spesa');A.fai(l=>{f.style.opacity=pr(l,4.85,.3)})
 el(A.d,'','display:none')});
// 5 dove vanno
scena(17.23,M,'cerchio',A=>{passo(A,'2',N,M);A.p('e vedi',318,104,N,.8,{f:'c'});A.p('ogni spesa va nella sua categoria',590,62,N,4.3,{f:'c'});A.p('dove vanno',412,170,N,1.05);
 const w=740,h=w*1388/1072;const c=A.card('donut',170,700,w,h,.45);
 // copre la ciambella e la scopre in tondo; le righe arrivano una alla volta
 const k=w/400;const cop=el(c,'abs',`left:${113*k}px;top:${96*k}px;width:${174*k}px;height:${174*k}px;border-radius:50%`);A.fai(l=>{const q=io(pr(l,1.3,2.4))*360;cop.style.background=`conic-gradient(transparent ${q}deg,#111824 ${q}deg)`;cop.style.display=q>=360?'none':'block'});
 for(let i=0;i<5;i++){const r=el(c,'abs',`left:${16*k}px;top:${(278+i*44.2)*k}px;width:${370*k}px;height:${40*k}px;background:#111824`);A.fai(l=>{const q=out(pr(l,[2.05,2.72,3.28,3.7,3.95][i],.4));r.style.transform=`translateX(${q*102}%)`});suono(A.a+[2.05,2.72,3.28,3.7,3.95][i],'tic',.6)}
 const an=el(A.d,'abs',`left:${170+9*k}px;top:${700+320*k}px;width:${382*k}px;height:${45*k}px;border:7px solid ${K};border-radius:30px`);A.fai(l=>{const q=back(pr(l,4.45,.4));an.style.opacity=q;an.style.transform=`scale(${1.25-.25*q})`});suono(A.a+4.45,'nota');
 const s=el(A.d,'abs c',`left:690px;top:850px;width:310px;height:104px;border-radius:55px;background:${K};color:${N};font-size:58px;line-height:98px;text-align:center`,'736 di cibo');A.fai(l=>{s.style.transform=`scale(${back(pr(l,4.65,.4))}) rotate(-4deg)`})});
// 6 bollette
scena(23.59,K,'lato',A=>{passo(A,'3',N,K);A.p('le bollette:',318,104,N,.8,{f:'c'});A.p('in ordine di scadenza, con le date',562,62,N,2.4,{f:'c'});A.p('quanto e quando',412,130,N,1.7);
 const w=860,H=(a,b)=>w*a/b;A.card('b0',110,680,w,w*436/1072,.9,{da:'dx',r:-1});
 const s=A.card('b1',110,975,w,w*436/1072,1.75,{da:'sx',r:1});A.card('b2',110,1325,w,w*400/1072,2.4,{da:'dx',r:-1});[.9,1.75,2.4].forEach(t=>suono(A.a+t,'colpo',.55));
 const e=el(A.d,'abs c',`left:540px;top:1215px;width:470px;height:104px;border-radius:52px;background:${Y};color:${N};font-size:58px;line-height:98px;text-align:center`,'questa è in ritardo');A.fai(l=>{e.style.transform=`scale(${back(pr(l,3.5,.4))}) rotate(-3deg)`});suono(A.a+3.5,'nota');s.mv=l=>`scale(${1+.045*io(pr(l,3.3,.4))})`;s.style.zIndex=2;e.style.zIndex=3});
// 7 budget
scena(28.58,B,'diag',A=>{passo(A,'4',N,B);A.p('quanto puoi',318,104,N,.9,{f:'c'});A.p('ti avvisa quando superi il budget',562,62,N,2.65,{f:'c'});A.p('ancora spendere',412,130,N,1.5);
 const w=960,k=w/1072;const c=A.card('bar',60,740,w,w*370/1072,.5);const cv=el(c,'abs',`left:${56*k}px;top:${132*k}px;width:${962*k}px;height:${50*k}px;background:#111824`),tr=el(c,'abs',`left:${56*k}px;top:${133*k}px;width:${955*k}px;height:${42*k}px;border-radius:30px;background:#252c39`),ba=el(c,'abs',`left:${56*k}px;top:${133*k}px;height:${42*k}px;border-radius:30px;background:#7be0b0`);A.fai(l=>{ba.style.width=955*k*.78*io(pr(l,1.3,1.2))+'px'});
 const n=el(A.d,'abs g',`left:0;width:1080px;top:1130px;text-align:center;font-size:250px;line-height:250px;color:${N}`),u=el(A.d,'abs c',`left:0;width:1080px;top:1370px;text-align:center;font-size:72px;color:${N}`,'franchi, questo mese');A.fai(l=>{n.textContent=Math.round(mix(2683,588,io(pr(l,1.3,1.2))));n.style.opacity=pr(l,1.1,.2);u.style.opacity=pr(l,2.3,.3)});suono(A.a+2.45,'nota')});
// 8 piano
scena(33.45,L,'su',A=>{passo(A,'5',N,L);A.p('e a conti fatti,',318,104,N,.25,{f:'c'});A.p('tolte le spese fisse e i soldi da parte',562,62,N,1.0,{f:'c'});A.p('cosa ti resta',412,150,N,.4);
 const w=960,h=w*486/1072,k=w/392;const c=A.card('mese',60,740,w,h,.4);
 [[54,25,.75],[79,23,1.35],[102,33,2.3]].forEach(([y,hh,t])=>{const r=el(c,'abs',`left:${14*k}px;top:${y*k}px;width:${372*k}px;height:${hh*k}px;background:#111824`);A.fai(l=>{r.style.transform=`translateX(${out(pr(l,t,.4))*105}%)`});suono(A.a+t,'tic',.7)});
 el(c,'abs',`left:${14*k}px;top:${168.5*k}px;width:${372*k}px;height:40px;background:#111824`);const g=el(c,'abs',`left:${14*k}px;top:${135*k}px;width:${372*k}px;height:${40*k}px;background:#111824`);A.fai(l=>{g.style.opacity=1-pr(l,3.4,.25)});suono(A.a+3.4,'nota');
 const n=el(A.d,'abs',`left:60px;top:1225px;width:960px;height:210px;border-radius:60px;background:${M};color:${N};text-align:center;font-size:150px;line-height:200px`,'<span class=g>3126 CHF</span>');n.className='abs';A.fai(l=>{n.style.transform=`scale(${back(pr(l,4.05,.45))}) rotate(-1.5deg)`})});
// 9 domanda
scena(38.77,N,'sip',A=>{A.p('E tu?',245,120,L,.2,{f:'c'});A.p('Qual è la spesa',380,122,B,.88,{f:'c'});A.p('che ti pesa',500,170,M,1.6);A.p('di più?',670,250,M,2.1);
 const c=el(A.d,'abs',`left:80px;top:1130px;width:920px;height:150px;border-radius:75px;background:#1c2448;border:3px solid #3b4680;color:#c9d0f5;font-family:G;font-weight:600;font-size:50px;line-height:140px;padding:0 56px`,'<span></span><i style="display:inline-block;width:5px;height:58px;background:#7fe3b4;vertical-align:-10px;margin-left:6px"></i>');const tx='Aggiungi un commento…';A.fai(l=>{c.style.transform=`translateY(${(1-out(pr(l,2.6,.5)))*900}px)`;c.firstChild.textContent=tx.slice(0,Math.floor(pr(l,3.0,.9)*tx.length));c.lastChild.style.opacity=Math.floor(l*2.4)%2?0:1});suono(A.a+2.6,'nota');
 const s=el(A.d,'abs c',`left:0;width:1080px;top:1320px;text-align:center;font-size:58px;color:${L}`,'basta una parola');A.fai(l=>{s.style.opacity=pr(l,3.9,.35)})});
window.DUR=44.4;
window.render=t=>{S.forEach((s,i)=>{const fine=S[i+1]?S[i+1].a+.6:99,on=t>=s.a&&t<fine;s.d.style.display=on?'block':'none';if(!on)return;const q=io(pr(t,s.a,.55));s.d.style.clipPath=s.tipo=='no'||q>=1?'none':APRI[s.tipo](q);s.an.forEach(f=>f(t-s.a))})};
