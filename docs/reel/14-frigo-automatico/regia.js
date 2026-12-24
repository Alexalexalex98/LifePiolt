const B=s(7)-.12,C=s(10)-.1,D=s(16)-.12,E=s(21)-.12,F=s(24)-.1,G=s(29)-.12,H=s(34)-.1,I=s(38)-.05,J=s(42)-.13;
const F0=[['1f95b',0,.12],['1f95a',0,.5],['1f9c0',0,.88],['1f345',1,.12],['1f357',1,.5],['1f951',1,.88],['1f955',2,.12],['1f96c',2,.5],['1f952',2,.88],['1f35d',3,.2],['1f372',3,.78]];
// GANCIO: il frigo chiuso trema, si apre: dentro solo sagome
scena(0,B,'#14151d',[[0,540,900,1.0],[s(5),540,900,1.03],[B,540,900,1.06]],A=>{const op=s(5)-.05;
 const l=box(A,'width:1500px;height:1700px;margin:-850px 0 0 -750px;background:radial-gradient(closest-side,#ffe9a8,#ffe9a800)');A.fn(t=>T(l,{x:540,y:1180,o:.55*ex(P(t,op,.5)),s:.6+.5*ex(P(t,op,.5))}));
 frigo(A,{w:640,items:F0.map(([c,r,x],i)=>[c,r,x,{css:'filter:brightness(0) opacity(.5);',f:t=>{const k=spr(t,op+.05+i*.025,1.8,7);return{s:Math.max(.01,k),r:7*Math.sin(t*6+i)}}}]),door:t=>1.0*ex(P(t,op,.45))-.0,lato:1,f:t=>({x:560,y:1190,r:t<op?2.2*Math.sin(t*38)*Math.min(1,t*4):0,s:1+.03*Math.sin(3.14*P(t,op,.3))})});
 [[300,860,190,-14],[815,1010,240,12],[520,1420,210,-8]].forEach(([x,y,z,r],i)=>A.tx([[{t:s(6)-.05+i*.12},'?']],x+20,y,z*1.2,{mode:'c',col:GI,r}));
 A.tx([[{t:-1},'Sai'],[{t:-1},'cosa'],[{t:-1},'c’è']],540,235,165,{});A.tx([[{t:-1},'nel'],[{t:-1},'tuo'],[{t:-1},'frigo?','i']],540,410,150,{col:GI})});
app(B,C,7);
// Theia tiene d'occhio il frigo
scena(C,D,'#fff',[[C,540,900,1.1],[C+.3,540,900,1.0],[D,540,900,1.05]],A=>{frigo(A,{w:560,x:330,y:1130,items:F0.map(([c,r,x],i)=>[c,r,x,{f:t=>({s:1+.16*Math.exp(-7*Math.max(0,t-C-.12-i*.09))*(t>C+.12+i*.09)})}])});
 A.th([[C,'wow'],[s(14),'happy']],{x:830,y:1420,s:1.05,in:C+.05,lx:t=>-7+4*Math.sin((t-C)*8)});
 A.tx([[11,'lo'],[12,'tiene']],540,240,150,{});A.tx([[13,'d’occhio','i']],540,420,210,{mode:'c',col:VI})});
// foto al piatto
scena(D,E,'#fff',[[D,540,900,1.0],[E,540,900,1.05]],A=>{const Y=1090,fl=s(20)+.4,g=box(A,'width:720px;height:900px;margin:-450px 0 0 -360px','<div style="height:900px;border-radius:60px;background:url(sp3.jpg) 50% 92%/125% auto;box-shadow:0 30px 60px #0b0d2045"></div>');
 A.fn(t=>{const k=spr(t,D+.02,1.4,8);T(g,{x:540,y:Y+(1-k)*900,r:L(12,0,Math.min(1,k))})});cornice(A,540,Y,840,1020,s(18)-.05,fl);
 A.tx([[16,'Fai'],[17,'una'],[18,'foto','i']],540,235,165,{mode:'c'});A.tx([[19,'al'],[20,'piatto']],540,405,160,{mode:'c',cols:{20:RO}});
 A.th([[D,'open'],[s(20),'happy']],{x:870,y:1720,s:.8,in:D+.05});lampo(A,fl)});
// riconosce gli ingredienti
scena(E,F,'#fff',[[E,540,900,1.12],[E+.3,540,900,1.0],[F,540,900,1.05]],A=>{const g=box(A,'width:1080px;height:1130px;margin:-565px 0 0 -540px','<div style="height:1130px;border-radius:70px;background:url(sp3.jpg) 50% 88%/118% auto"></div>');A.fn(t=>T(g,{x:540,y:1120}));
 A.tx([[21,'Riconosco']],540,225,150,{mode:'c'});A.tx([[22,'gli'],[23,'ingredienti','i']],540,400,150,{mode:'c'});
 [['Spaghetti 160 g',330,1380,'#e39b00',640],['Passata 120 g',640,900,RO,600],['Parmigiano 10 g',560,1130,'#0b0b10',650]].forEach(([h,x,y,c,w],i)=>A.pill(i==1?690:i?600:380,y,124,[[E+.18+i*.24,124,c,''],[E+.27+i*.24,w,c,h]]))});
// li toglie dal frigo
scena(F,G,'#fff',[[F,540,900,1.05],[F+.3,540,900,1.0],[G,540,900,1.05]],A=>{const lv=t=>io(P(t,s(26),.55));
 A.tx([[24,'e'],[25,'li'],[26,'tolgo']],540,220,155,{mode:'c'});A.tx([[27,'dal'],[28,'frigo!','i']],540,400,200,{mode:'c',col:AZ});
 const R=[['Spaghetti','1f35d',500,160,'g'],['Passata','1f345',130,120,'g'],['Parmigiano','1f9c0',200,10,'g']];
 R.forEach(([n,c,q,m],i)=>{const g=box(A,'width:940px;height:230px;margin:-115px 0 0 -470px',`<div style="height:230px;border-radius:54px;background:#f3f4f8;border:4px solid #e1e4ee;display:flex;align-items:center;gap:34px;padding:0 44px;letter-spacing:-.04em"><img src="${IM(c)}" style="width:140px"><div style="flex:1;font-weight:650;font-size:68px">${n}</div><div class="q" style="font-weight:750;font-size:84px"></div></div>`),q_=g.querySelector('.q');
  A.fn(t=>{const k=spr(t,F+.03+i*.09,1.5,8),x=s(26)+i*.17,u=t>=x;T(g,{x:540+(1-k)*(i%2?-900:900),y:710+i*270,s:1+.05*Math.exp(-7*Math.max(0,t-x))*u});q_.textContent=`${u?q-m:q} g`;q_.style.color=u&&q-m<20?RO:'#0b0b10'});
  A.tx([[{t:s(26)+i*.17},`−${m} g`]],730,600+i*270,72,{mode:'c',col:RO,out:s(28)+.4})});
 A.th([[F,'open'],[s(28),'happy']],{x:540,y:1760,s:.72,in:F+.1})});
// sta finendo: la passata scende
scena(G,H,'#fff',[[G,540,900,1.0],[H,540,900,1.08]],A=>{const m=el(`<svg class="a" width="1" height="1" style="overflow:visible"><clipPath id="vv"><path d="M-190 -250Q-190 -330 -130 -370H130Q190 -330 190 -250V330Q190 400 120 400H-120Q-190 400 -190 330Z"/></clipPath><g clip-path="url(#vv)"><rect x="-200" y="-400" width="400" height="820" fill="#e6ecfa"/><path fill="${RO}"/><rect x="-190" y="-10" width="380" height="210" fill="#fff"/></g><path d="M-190 -250Q-190 -330 -130 -370H130Q190 -330 190 -250V330Q190 400 120 400H-120Q-190 400 -190 330Z" fill="none" stroke="#b9c6e4" stroke-width="18"/><rect x="-160" y="-470" width="320" height="110" rx="26" fill="#0b0b10"/><text y="118" text-anchor="middle" font-family="Inter" font-weight="750" font-size="82" letter-spacing="-4" fill="#0b0b10">Passata</text></svg>`,A.q.id),w=m.querySelectorAll('path')[1];
 A.fn(t=>{const k=spr(t,G+.02,1.5,8),l=L(-300,352,io(P(t,s(31)-.1,.75))),z=14*Math.exp(-2*Math.max(0,t-s(33)));T(m,{x:540,y:1130+(1-k)*700,s:1.12,r:2*Math.sin(t*5)});w.setAttribute('d',`M-220 ${l+z*Math.sin(t*9)}Q-110 ${l-z*2*Math.sin(t*9)} 0 ${l}T220 ${l}V440H-220Z`)});
 A.tx([[30,'Quando'],[31,'qualcosa']],540,235,116,{});A.tx([[32,'sta'],[33,'finendo…','i']],540,400,152,{mode:'c',col:RO})});
// avviso vero + un tocco
scena(H,I,'#17181c',[[H,540,900,1.0],[s(36),540,900,1.03],[I-.1,540,900,1.06],[I,540,900,1.2]],A=>{const tc=s(37)+.12;
 A.tx([[34,'ti'],[35,'avvisa.','i']],540,330,230,{mode:'c',col:GI,out:s(36)-.12});A.tx([[36,'Un'],[37,'tocco…','i']],540,330,190,{mode:'c',col:'#fff'});
 const n=box(A,'width:960px;height:480px;margin:-240px 0 0 -480px',`<div style="height:480px;border-radius:64px;background:#fff;padding:44px;box-shadow:0 34px 60px #0009;color:#0b0b10;letter-spacing:-.035em"><div style="display:flex;gap:34px;align-items:center"><div style="width:150px;height:150px;border-radius:38px;background:linear-gradient(150deg,#23263a,#05060c);display:grid;place-items:center;flex:none"><img src="${LOGO}" style="width:130px"></div><div><div style="font-weight:750;font-size:68px;line-height:80px">passata: sta finendo</div><div style="font-size:54px;line-height:68px;color:#6a6c78">In frigo ne restano 10 g</div></div></div><div class="bt" style="margin-top:46px;height:170px;border-radius:44px;background:#eceef5;display:grid;place-items:center;font-weight:700;font-size:66px">Metti in lista</div></div>`),bt=n.querySelector('.bt');
 A.fn(t=>{const k=spr(t,s(35)-.1,1.5,7);T(n,{x:540,y:L(2300,1060,k),r:2.5*Math.sin((t-s(35))*30)*Math.exp(-6*Math.max(0,t-s(35)))*(t>s(35))});const u=P(t,tc,.18);bt.style.background=mix('#eceef5','#0a84ff',u);bt.style.color=mix('#0b0b10','#ffffff',u);bt.style.transform=`scale(${1-.05*Math.sin(3.14*P(t,tc-.06,.26))})`});
 A.em('1f514',935,800,190,{in:s(35)-.04,mv:t=>[0,0,1,24*Math.sin((t-s(35))*22)*Math.exp(-3*Math.max(0,t-s(35)))]});A.cur([[s(36)-.2,980,1800],[s(36)-.05,600,1190,.5]],[tc])});
// nella lista
scena(I,J,'#fff',[[I,540,900,1.12],[I+.3,540,900,1.0],[J,540,900,1.05]],A=>{A.tx([[38,'ed'],[39,'è'],[40,'nella']],540,225,150,{});A.tx([[41,'lista.','i']],540,420,250,{mode:'c',col:VE});
 A.card('a6.png',[8,104,382,277],540,1000,940,{in:I+.02,r:18});A.br('M-150 0L-40 110L190 -150',560,1480,{in:s(41)+.12,dur:.28,w:46,col:VE});
 A.th([[I,'open'],[s(41),'happy']],{x:880,y:1700,s:.75,in:I+.1})});
commenti(J,[[J,540,900,1.0],[s(47),540,900,1.03],[99,540,900,1.03]],{in:s(43)-.05,da:s(47),testo:'Il mio è…',v:9,y:1290,build:A=>{A.tx([[42,'Scrivilo'],[43,'nei']],540,250,140,{out:s(45)-.1});A.tx([[44,'commenti:','i']],540,425,190,{mode:'c',col:AZ,out:s(45)-.1});
 A.tx([[45,'Cosa'],[46,'ricompri']],540,225,150,{});A.tx([[47,'sempre,','i']],540,400,210,{mode:'c',col:RO});A.tx([[48,'anche'],[49,'se'],[50,'ce'],[51,'l’hai'],[52,'già?']],540,570,95,{});
 [['1f95b',170],['1f35d',355],['1f9c0',540],['1f345',725],['1f95a',910]].forEach(([c,x],i)=>A.em(c,x,790,170,{in:s(45)+i*.1,mv:t=>[0,-24*Math.abs(Math.sin((t-s(45))*3.2+i*.7)),1,0]}));A.th([[J,'open'],[s(52),'happy']],{x:220,y:1700,s:.95,in:J+.05,lx:()=>5})}});
