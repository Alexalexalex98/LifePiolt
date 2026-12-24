const B=s(9)-.12,C=s(12)-.08,D=s(18)-.12,E=s(21)-.12,F=s(24)-.12,G=s(28)-.12,H=s(31)-.1,I=s(35)-.13;
const F1=[['1f95b',0,.14],['1f95b',0,.38],['1f95a',0,.66],['1f95a',0,.88],['1f9c0',1,.14],['1f345',1,.42],['1f345',1,.64],['1f951',1,.88],['1f955',2,.14],['1f955',2,.38],['1f96c',2,.64],['1f952',2,.88],['1f35d',3,.2],['1f372',3,.78]];
// GANCIO: la lista a mano che non finisce mai
scena(0,B,'#ffd21f',[[0,540,900,1.0],[s(4),540,900,1.02],[B,540,900,1.05]],A=>{const N=['latte','uova','mozzarella','pomodori','carote','avocado','cetrioli','insalata','parmigiano','yogurt','zucchine','passata','burro','limoni','pollo','spinaci'],Y0=640,st=.165;
 const g=box(A,'width:780px;height:3400px;margin:0 0 0 -390px',`<div style="position:absolute;inset:0;border-radius:26px;background:#fff;box-shadow:0 26px 50px #0003"></div><div style="position:absolute;left:96px;top:0;bottom:0;width:5px;background:#ff3b3055"></div>${N.map((w,i)=>`<div style="position:absolute;left:0;right:0;top:${90+i*150}px;height:5px;margin-top:104px;background:#0a84ff2a"></div><div class="r" style="position:absolute;left:135px;top:${90+i*150}px;font:italic 104px/1.05 'Liberation Serif',serif;letter-spacing:-.03em;white-space:nowrap;overflow:hidden">${w}</div>`).join('')}`),R=[...g.querySelectorAll('.r')];
 const M=box(A,'width:300px;height:300px;margin:-262px 0 0 -40px',`<svg width="300" height="300" viewBox="0 0 300 300"><path d="M10 262L34 190L214 10L276 72L96 252Z" fill="#ff8a1f"/><path d="M10 262L34 190L96 252Z" fill="#ffe0b8"/><path d="M10 262L18 238L34 254Z" fill="#0b0b10"/><path d="M190 34L214 10L276 72L252 96Z" fill="#ff5b7f"/></svg>`);
 A.fn(t=>{const u=(t+.25)/st,k=Math.max(0,u-4.2),sc=-150*k;T(g,{x:540,y:Y0+sc,r:-2});R.forEach((e,i)=>e.style.width=600*cl(u-i)+'px');const i=Math.min(N.length-1,Math.floor(u)),f=u-i;const w=N[i].length*47;T(M,{x:170+135+w*Math.min(1,f*1.1),y:Y0+sc+178+i*150+14*Math.sin(t*50),r:5*Math.sin(t*44)})});
 const c=box(A,'left:-200px;top:-300px;width:1500px;height:880px;background:#ffd21f');
 A.tx([[{t:-1},'Scriveresti'],[{t:-1},'a'],[{t:-1},'mano']],540,200,112,{col:'#0b0b10'});A.tx([[{t:-1},'tutto'],[{t:-1},'il'],[{t:-1},'frigo?','i']],540,370,158,{col:RO})});
app(B,C,9);
// con una foto: la matita sparisce, resta la fotocamera
scena(C,D,'#fff',[[C,540,900,1.1],[C+.3,540,900,1.0],[D,540,900,1.05]],A=>{const fl=s(17)+.1;A.em('1f4dd',300,1080,440,{in:C+.02});A.br('M-190 -190L190 190',300,1080,{in:s(14)-.05,dur:.14,w:42,col:RO});A.br('M190 -190L-190 190',300,1080,{in:s(14)+.06,dur:.14,w:42,col:RO});
 A.br('M0 0C60 -60 150 -60 210 -4',420,790,{in:s(15)-.05,dur:.3,head:1,w:15,hs:44});A.em('1f4f8',790,1080,460,{in:s(16)-.06,mv:t=>[0,0,1+.12*Math.sin(3.14*P(t,fl-.05,.25)),0]});
 A.tx([[12,'lo'],[13,'fa'],[14,'fa']].slice(0,1).concat([[14,'fa'],[15,'con']]),540,260,170,{});A.tx([[16,'una'],[17,'foto.','i']],540,460,230,{mode:'c',col:AZ});lampo(A,fl)});
// foto al frigo
scena(D,E,'#fff',[[D,540,900,1.0],[E,540,900,1.05]],A=>{const fl=s(20)+.34;frigo(A,{w:600,items:F1,f:t=>{const k=spr(t,D+.02,1.4,8);return{x:540,y:1120+(1-k)*900}},door:t=>ex(P(t,D+.12,.4))});cornice(A,540,1120,800,1130,s(20)-.1,fl);
 A.tx([[18,'Fotografa']],540,220,160,{mode:'c'});A.tx([[19,'il'],[20,'frigo','i']],540,390,200,{mode:'c',col:AZ});A.th([[D,'open'],[s(20),'happy']],{x:890,y:1760,s:.72,in:D+.05});lampo(A,fl)});
// aggiungo tutto io: gli alimenti saltano dal frigo nella lista
scena(E,F,'#fff',[[E,540,900,1.05],[E+.3,540,900,1.0],[F,540,900,1.05]],A=>{const R=[['Latte','1f95b'],['Uova','1f95a'],['Formaggio','1f9c0'],['Pomodori','1f345'],['Avocado','1f951'],['Carote','1f955']];
 A.tx([[21,'Aggiungo'],[22,'tutto']],540,225,138,{mode:'c'});A.tx([[23,'io!','i']],540,410,250,{mode:'c',col:VI});
 R.forEach(([n,c],i)=>{const x=i%2?785:295,y=690+Math.floor(i/2)*250,a=E+.05+i*.16,g=box(A,'width:460px;height:210px;margin:-105px 0 0 -230px',`<div style="height:210px;border-radius:52px;background:#f3f4f8;border:4px solid #e1e4ee;display:flex;align-items:center;gap:16px;padding:0 20px;letter-spacing:-.045em"><img src="${IM(c)}" style="width:125px"><div style="font-weight:650;font-size:54px">${n}</div></div>`);
  A.fn(t=>{const k=spr(t,a,1.6,8),u=P(t,a,.4);T(g,{x:L(540,x,k),y:L(1500,y,k)-160*Math.sin(3.14*u),s:Math.max(.001,L(.3,1,k)),r:(1-Math.min(1,k))*(i%2?25:-25),o:t<a?0:1})});
  const v=el('<svg class="a" width="1" height="1" style="overflow:visible"><circle r="36" fill="#22c21f"/><path d="M-16 1L-4 13L17 -12" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',A.q.id);A.fn(t=>{const k=spr(t,a+.28,2,8);T(v,{x:x+200,y:y-88,s:Math.max(.001,k),o:t<a+.28?0:1})})});
 A.th([[E,'open'],[s(23)-.05,'happy']],{x:540,y:1720,s:1.0,in:E+.02,lx:t=>5*Math.sin(t*6)})});
// hai fatto la spesa? il carrello entra di corsa
scena(F,G,'#22c21f',[[F,540,900,1.0],[G,540,900,1.05]],A=>{const go=t=>1500*(1-ex(P(t,F,.55)));
 const g=box(A,'width:700px;height:700px;margin:-350px 0 0 -350px',`<img src="${IM('1f6d2')}" style="width:100%;transform:scaleX(-1)">`);A.fn(t=>T(g,{x:540+go(t),y:1240+8*Math.abs(Math.sin(t*16)),r:-10*(1-ex(P(t,F+.1,.6)))}));
 [['1f35e',380],['1f955',520],['1f95b',655],['1f34d',0]].slice(0,3).forEach(([c,x],i)=>A.em(c,x,960,230,{in:s(25)+i*.13,mv:t=>[go(t),-420*(1-ex(P(t,s(25)+i*.13,.35))),1,i*9-9]}));
 A.tx([[24,'Hai'],[25,'fatto']],540,260,175,{mode:'c',col:'#fff'});A.tx([[26,'la'],[27,'spesa?','i']],540,470,235,{mode:'c',col:'#fff'})});
// foto allo scontrino
scena(G,H,'#fff',[[G,540,900,1.0],[H,540,900,1.05]],A=>{const fl=s(30)+.4;ric(A,'ric.jpg',620,1.13,t=>{const k=spr(t,G+.02,1.3,8);return{x:540,y:1090-(1-k)*1100,r:L(16,-2,Math.min(1,k))}});cornice(A,540,1090,780,880,s(29)-.05,fl);
 A.tx([[28,'Fotografa']],540,220,160,{mode:'c'});A.tx([[29,'lo'],[30,'scontrino','i']],540,390,165,{mode:'c',col:RO});A.th([[G,'open'],[s(30),'happy']],{x:190,y:1740,s:.75,in:G+.05});lampo(A,fl)});
// schermata vera: tutto in frigo
scena(H,I,'#fff',[[H,540,900,1.15],[H+.3,540,900,1.0],[I,540,900,1.05]],A=>{A.tx([[31,'e'],[32,'aggiungo']],540,220,150,{mode:'c'});A.tx([[33,'anche'],[34,'quella!','i']],540,395,148,{mode:'c',col:VE});
 A.card('b5.png',[8,44,382,468],540,1080,930,{in:H+.02,r:22});[0,1,2,3,4].forEach(i=>A.br('M-20 0L-4 16L26 -20',690,680+i*211,{in:H+.3+i*.13,dur:.14,w:15,col:VE}));A.th([[H,'open'],[s(34),'happy']],{x:540,y:1810,s:.62,in:H+.1})});
commenti(I,[[I,540,900,1.0],[s(43),540,900,1.03],[99,540,900,1.03]],{in:s(36)-.05,da:s(43),testo:'Nel mio c’è…',v:9,y:1290,build:A=>{A.tx([[35,'Scrivilo'],[36,'nei']],540,250,140,{out:s(38)-.1});A.tx([[37,'commenti:','i']],540,425,190,{mode:'c',col:AZ,out:s(38)-.1});
 A.tx([[38,'Qual'],[39,'è'],[40,'la'],[41,'cosa']],540,215,135,{});A.tx([[42,'più'],[43,'vecchia','i']],540,390,175,{mode:'c',col:RO});A.tx([[44,'nel'],[45,'tuo'],[46,'frigo?']],540,565,140,{});
 A.em('1f9c0',430,810,280,{in:s(43)-.05,mv:t=>[0,0,1,5*Math.sin(t*7)]});const m=box(A,'width:260px;height:260px;margin:-130px 0 0 -130px','<svg width="260" height="260" viewBox="-130 -130 260 260"><g fill="none" stroke="#7fae3f" stroke-width="13" stroke-linecap="round"><path d="M-70 90C-100 50 -40 20 -70 -30"/><path d="M0 90C-30 50 30 20 0 -30"/><path d="M70 90C40 50 100 20 70 -30"/></g></svg>');A.fn(t=>{const u=((t-s(43))*.9)%1;T(m,{x:430,y:690-40*u,s:.8,o:t<s(43)+.2?0:.9*(1-u)})});
 A.th([[I,'open'],[s(43)-.05,'wow'],[s(46)+.3,'happy']],{x:220,y:1700,s:.95,in:I+.05,lx:()=>5})}});
