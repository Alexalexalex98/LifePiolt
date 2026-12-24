const B=s(9)-.12,C=s(12)-.08,D=s(18)-.12,E=s(23)-.12,F=s(27)-.12,G=s(33)-.1,G2=s(39)-.12,H=s(43)-.14;
const F3=[['1f95a',0,.16],['1f95a',0,.42],['1f345',1,.2],['1f345',1,.46],['1f357',2,.2]];
const buco=(A,x,y,z,a,c,o={})=>{const g=box(A,`width:${z}px;height:${z}px;margin:${-z/2}px 0 0 ${-z/2}px`,`<div style="height:${z}px;border-radius:${z*.28}px;border:9px dashed ${o.col||RO};background:${o.col||RO}14;display:grid;place-items:center"><img src="${IM(c)}" style="width:${z*.72}px;filter:grayscale(1);opacity:.28"></div>`);A.fn(t=>{const k=spr(t,a,1.7,8);T(g,{x,y,s:Math.max(.001,k)*(1+.05*Math.sin(t*9)),o:t<a||o.out&&t>o.out?0:1})});return g};
// il foglio della dieta
const dieta=(A,w,f)=>{const h=w*1.3,k=w/600,g=box(A,`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px`,`<div style="position:absolute;inset:0;border-radius:${34*k}px;background:#fff;box-shadow:0 26px 50px #0b0d2030;padding:${44*k}px;letter-spacing:-.04em;color:#0b0b10"><div style="font-weight:800;font-size:${78*k}px;line-height:1">Dieta</div>${[['Colazione','yogurt, avena'],['Pranzo','riso, pollo'],['Cena','salmone, patate']].map(([a,b],i)=>`<div style="margin-top:${36*k}px;padding:${22*k}px ${26*k}px;border-radius:${26*k}px;background:${['#fff3c4','#dff5de','#dcecff'][i]}"><div style="font-weight:700;font-size:${46*k}px">${a}</div><div style="font-size:${42*k}px;color:#555866">${b}</div></div>`).join('')}</div>`);A.fn(t=>T(g,f(t)));return g};
// GANCIO: la dieta c'e', ma in frigo mancano i pezzi
scena(0,B,'#ff5b3d',[[0,540,900,1.0],[s(4),540,900,1.02],[B,540,900,1.05]],A=>{const m=s(3)-.05,mv=t=>ex(P(t,m,.4));
 dieta(A,640,t=>({x:L(540,-80,mv(t)),y:L(1130,1500,mv(t)),r:L(-3,-16,mv(t))+1.2*Math.sin(t*5),s:L(1.1,.8,mv(t))}));
 const X=600,Y=1170,fr=frigo(A,{w:640,items:F3,f:t=>({x:L(1700,X,mv(t)),y:Y,r:(1-mv(t))*10})});
 [[0,.8,'1f95b'],[1,.8,'1f96c'],[2,.52,'1f951'],[2,.84,'1f955']].forEach(([r,x,c],i)=>{const[a,b]=fr.pos(r,x);buco(A,X+a,Y+b,150,s(6)-.1+i*.2,c)});
 A.tx([[{t:-1},'Hai'],[{t:-1},'una'],[{t:-1},'dieta,','i']],540,225,150,{col:'#fff'});A.tx([[{t:-1},'ma'],[{t:-1},'manca'],[{t:-1},'qualcosa?','i']],540,390,101,{col:GI})});
app(B,C,9);
// unisce: tre cerchi che si incontrano
scena(C,D,'#fff',[[C,540,900,1.1],[C+.3,540,900,1.0],[D,540,900,1.05]],A=>{const u=t=>io(P(t,s(17)+.1,.45));A.tx([[12,'unisce'],[13,'unisce']].slice(1),540,240,190,{mode:'c'});
 [[14,'dieta','1f957',VE,250,800],[15,'frigo','1f95b',AZ,830,800],[17,'spesa','1f6d2',RO,540,1240]].forEach(([i,n,c,col,x,y],j)=>{const g=box(A,'width:430px;height:430px;margin:-215px 0 0 -215px',`<div style="height:430px;border-radius:50%;background:${col}22;border:12px solid ${col};display:grid;place-items:center;mix-blend-mode:multiply"><div style="text-align:center;font-weight:750;font-size:72px;letter-spacing:-.04em;color:${col}"><img src="${IM(c)}" style="width:170px;display:block;margin:0 auto 4px">${n}</div></div>`);
  A.fn(t=>{const k=spr(t,s(i)-.08,1.6,8),q=u(t);T(g,{x:L(x,540+(x-540)*.62,q),y:L(y,980+(y-980)*.62,q),s:Math.max(.001,k)*(1+.08*Math.sin(3.14*q)),o:t<s(i)-.08?0:1})})});
 A.th([[C,'open'],[s(17)+.3,'happy']],{x:540,y:1760,s:.85,in:C+.05,lx:t=>5*Math.sin(t*5)})});
// il piano del nutrizionista entra nell'app
scena(D,E,'#fff',[[D,540,900,1.0],[E,540,900,1.05]],A=>{const go=s(22)+.12,ph=fono(A,'p1.png',560,t=>({x:540,y:1200+(1-spr(t,D+.02,1.4,8))*900,s:1+.05*Math.exp(-7*Math.max(0,t-go-.42))*(t>go+.42)}));
 {const n=document.createElement('img');n.src='p2.png';n.style.cssText='position:absolute;left:0;top:0;width:100%';ph.querySelector('.sc').appendChild(n);A.fn(t=>n.style.opacity=P(t,go+.42,.12))}
 ric(A,'piano.png',560,1.02,t=>{const k=spr(t,s(20)-.1,1.3,8),u=io(P(t,go,.45));return{x:540,y:L(960-(1-k)*900,1150,u),r:L(L(14,-3,Math.min(1,k)),0,u),s:L(1.15,.2,u),o:u>=1||t<s(20)-.1?0:1}});
 A.tx([[18,'Dammi'],[19,'il'],[20,'piano']],540,215,132,{mode:'c'});A.tx([[21,'del'],[22,'nutrizionista','i']],540,380,134,{mode:'c',col:RO});A.th([[D,'open'],[go+.3,'happy']],{x:910,y:1790,s:.7,in:D+.05})});
// oppure lo preparo io
scena(E,F,'#5a5cff',[[E,540,900,1.0],[F,540,900,1.05]],A=>{A.tx([[23,'oppure'],[24,'lo']],540,215,150,{});A.tx([[25,'preparo'],[26,'io!','i']],540,390,180,{mode:'c',col:GI});
 A.card('p1.png',[14,106,376,330],540,860,940,{in:E+.05,r:22});const g=box(A,'width:760px;height:760px;margin:-380px 0 0 -380px;border-radius:50%;background:#ffffff26');A.fn(t=>T(g,{x:540,y:1560,s:1+.03*Math.sin(t*6)}));A.th([[E,'open'],[s(26)-.05,'happy']],{x:540,y:1800,s:1.35,in:E+.02,lx:t=>5*Math.sin(t*7)})});
// guardo cosa hai gia' in frigo
scena(F,G,'#fff',[[F,540,900,1.0],[G,540,900,1.05]],A=>{const X=540,Y=1140,fr=frigo(A,{w:610,items:F3,f:t=>({x:X,y:Y+(1-spr(t,F+.02,1.4,8))*700})});
 [[0,.16],[0,.42],[1,.2],[1,.46],[2,.2]].forEach(([r,x],i)=>{const[a,b]=fr.pos(r,x),v=el('<svg class="a" width="1" height="1" style="overflow:visible"><circle r="36" fill="#22c21f"/><path d="M-16 1L-4 13L17 -12" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',A.q.id),q=s(29)-.05+i*.13;A.fn(t=>{const k=spr(t,q,2,8);T(v,{x:X+a+46,y:Y+b-50,s:Math.max(.001,k),o:t<q?0:1})})});
 A.tx([[27,'Guardo'],[28,'cosa'],[29,'hai']],540,215,125,{});A.tx([[30,'già'],[31,'in'],[32,'frigo','i']],540,390,185,{mode:'c',col:VE});A.th([[F,'open'],[s(32),'happy']],{x:900,y:1770,s:.75,in:F+.05,lx:()=>-6})});
// quello che manca…
scena(G,G2,'#fff',[[G,540,900,1.0],[G2,540,900,1.05]],A=>{const X=540,Y=1140,fr=frigo(A,{w:610,items:F3,x:X,y:Y});A.tx([[34,'quello'],[35,'che']],540,215,150,{});A.tx([[36,'manca…','i']],540,400,225,{mode:'c',col:RO});
 [[0,.8,'1f95b'],[1,.8,'1f96c'],[2,.52,'1f951'],[2,.84,'1f955']].forEach(([r,x,c],i)=>{const[a,b]=fr.pos(r,x);buco(A,X+a,Y+b,145,s(36)-.12+i*.1,c)})});
// …nella lista della spesa: schermata vera
scena(G2,H,'#fff',[[G2,540,900,1.12],[G2+.3,540,900,1.0],[H,540,900,1.05]],A=>{A.tx([[39,'nella'],[40,'lista']],540,215,150,{mode:'c'});A.tx([[41,'della'],[42,'spesa!','i']],540,395,180,{mode:'c',col:AZ});
 const g=box(A,'width:900px;height:1010px;margin:-505px 0 0 -450px;border-radius:60px;overflow:hidden;background:#05070d','<img src="p5.png" style="position:absolute;left:-14px;width:928px">'),im=g.firstElementChild;A.fn(t=>{const k=spr(t,G2+.02,1.4,8);T(g,{x:540,y:1060+(1-k)*900});im.style.top=-515-110*io(P(t,s(41)-.1,1.1))+'px'});
 A.em('1f6d2',890,1560,270,{in:s(42)-.1});A.th([[G2,'open'],[s(42),'happy']],{x:230,y:1770,s:.8,in:G2+.05})});
commenti(H,[[H,540,900,1.0],[s(52),540,900,1.03],[99,540,900,1.03]],{in:s(47)-.05,da:s(52),testo:'… giorni',v:8,y:1290,build:A=>{A.tx([[43,'Scrivi'],[44,'solo']],540,235,150,{out:s(49)-.1});A.tx([[45,'il'],[46,'numero!','i']],540,425,205,{mode:'c',col:AZ,out:s(49)-.1});
 A.tx([[49,'Quanti'],[50,'giorni']],540,215,150,{});A.tx([[51,'è'],[52,'durata','i']],540,390,205,{mode:'c',col:RO});A.tx([[53,'la'],[54,'tua'],[55,'ultima'],[56,'dieta?']],540,565,112,{});
 const c=box(A,'width:320px;height:340px;margin:-170px 0 0 -160px','<div style="height:340px;border-radius:56px;background:#fff;border:7px solid #e1e4ee;overflow:hidden;text-align:center;box-shadow:0 20px 40px #0b0d2022"><div style="height:88px;background:#ff3b30;color:#fff;font-weight:700;font-size:52px;line-height:88px;letter-spacing:-.03em">giorno</div><div style="font-weight:800;font-size:190px;line-height:235px;color:#0b0b10">?</div></div>');A.fn(t=>{const k=spr(t,s(46)-.1,1.6,8);T(c,{x:400,y:810,s:Math.max(.001,k),r:4*Math.sin(t*5),o:t<s(46)-.1?0:1})});
 A.th([[H,'open'],[s(56)-.05,'happy']],{x:220,y:1700,s:.95,in:H+.05,lx:()=>5})}});
