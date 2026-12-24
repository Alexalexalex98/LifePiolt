const S1=s(9)-.12,S2=s(14)-.14,S3=s(17)-.12,S4=s(31)-.12,S5=s(41)-.1,S6=s(45)-.12,S7=s(54)-.12,S8=s(58)-.12,V=s(63)-.16;
const VI='#6b4dff',GI='#ffd21f',VE='#12a84c',AR='#ff7a1f',RO='#ff4d4d';
const box=(A,css,h='')=>el(`<div class="a" style="${css}">${h}</div>`,A.q.id);
const velo=(A,css)=>box(A,'left:-200px;width:1480px;'+css);
const disco=(A,c,x,y,z,col,f)=>{const g=box(A,`width:${z}px;height:${z}px;margin:${-z/2}px 0 0 ${-z/2}px;border-radius:50%;background:${col};box-shadow:0 14px 26px #0003`,`<img src="../kit/emo/${c}.webp" style="position:absolute;left:14%;top:14%;width:72%;height:72%">`);A.fn(t=>T(g,f(t)));return g};
// sportello piatto: ruota sul cardine a sinistra. k=0 chiuso, 1 aperto
const porta=(A,x,y,w,h,col,f,inv=1)=>{const g=el(`<div class="a" style="width:${w}px;height:${h}px;transform-origin:0 50%;background:${col};border-radius:26px;box-shadow:inset 0 0 0 10px #ffffff40"><div style="position:absolute;right:${w*.06}px;top:${h*.36}px;width:${w*.035}px;height:${h*.28}px;border-radius:30px;background:#9aa3b8"></div><img src="${LOGO}" style="position:absolute;left:${w*.31}px;top:${h*.34}px;width:${w*.38}px;filter:invert(${inv})"></div>`,A.q.id);A.fn(t=>{const k=f(t);g.style.transform=`translate(${x}px,${y}px) scaleX(${Math.cos(k*1.52)}) skewY(${-k*13}deg)`;g.style.filter=`brightness(${1-.2*k})`;g.style.opacity=k>.985?0:1});return g};
const PR=[230,310,385,455,530,610,695,780,870,960,1050,1140,1228,1318,1405,1495,1585,1670,1755,1840].map(y=>y/2296);
const carta=(A,w,f)=>{const h=w*1.418+70,g=box(A,`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px;filter:drop-shadow(0 26px 30px #0004)`,`<div style="position:absolute;inset:0;background:#fff url(sc.jpg) 0 30px/${w}px auto no-repeat;clip-path:polygon(0 0,100% 0,${[...Array(25)].map((_,i)=>`${100-i*100/24}% ${i%2?100:97.8}%`).join()})"></div>`);A.fn(t=>T(g,f(t)));return g};
// GANCIO: la borsa della spesa cade sul tavolo e i prodotti saltano fuori
scena(0,S1,'#2f5bff',[[0,540,900,1.0],[s(5),540,900,1.02],[S1,540,900,1.05]],A=>{const no=s(5)-.05,Y=1330,ca=t=>-60*(1-inn(P(t,-.12,.3))),sq=t=>t<.18?0:.12*Math.sin((t-.18)*16)*Math.exp(-(t-.18)*6),sa=t=>Math.max(0,t-.18);
 velo(A,'top:1300px;height:900px;background:#2145cf');
 const it=(c,x,y,z,n)=>A.em(c,x,y,z,{mv:t=>{const a=sa(t-n*.015),b=Math.max(0,t-no-n*.03);return[0,ca(t)-90*Math.abs(Math.sin(a*7))*Math.exp(-a*3.2)-70*Math.abs(Math.sin(b*8))*Math.exp(-b*2.4),1,(n%2?1:-1)*(6+8*Math.sin(b*11)*Math.exp(-b*1.8))]}});
 [['1f96c',350,665,250],['1f35e',555,630,250],['1f95b',750,660,230],['1f357',300,800,220],['1f952',660,790,230],['1f9c0',480,800,210],['1f345',800,810,200]].forEach(([c,x,y,z],n)=>it(c,x,y,z,n));
 const sc=carta(A,190,t=>{const u=spr(t,s(7)-.05,1.4,8),v=inn(P(t,S1-.22,.24));return{x:640,y:900-210*u-1500*v,s:Math.max(.001,Math.min(1,u*2)),r:7}});
 const g=box(A,'width:640px;height:540px;margin:-540px 0 0 -320px',`<div style="position:absolute;inset:0;background:#d9a066;clip-path:polygon(${[...Array(17)].map((_,i)=>`${i*100/16}% ${i%2?0:4}%`).join()},95% 100%,5% 100%)"></div><div style="position:absolute;inset:0;background:#c48a50;clip-path:polygon(84% 3%,100% 4%,95% 100%,80% 100%)"></div><img src="${LOGO}" style="position:absolute;left:180px;top:150px;width:240px;filter:invert(1);opacity:.85">`);
 g.style.transformOrigin='50% 100%';A.fn(t=>T(g,{x:540,y:Y+ca(t)+270-270,s:1+sq(t)*.5,r:1.6*Math.sin(Math.max(0,t-no)*12)*Math.exp(-Math.max(0,t-no)*2)}));
 [['1f95a',-1,150,170],['1f345',1,945,170]].forEach(([c,d,x,z],n)=>A.em(c,x,Y-65,z,{in:.14+n*.06,mv:t=>{const u=P(t,.14+n*.06,.42),b=Math.max(0,t-.56-n*.06);return[(540-x)*(1-u),-620*Math.sin(3.14*Math.min(1,.25+.75*u))*(u<1?1:0)-40*Math.abs(Math.sin(b*10))*Math.exp(-b*5),1,d*(360*u)]}}));
 A.tx([[{t:-1},'Hai'],[{t:-1},'appena'],[{t:-1},'fatto']],540,180,126);A.tx([[{t:-1},'la'],[{t:-1},'spesa.','i']],540,345,220,{col:GI});
 A.tx([[5,'Sai'],[6,'già']],540,1445,150);A.tx([[7,'cosa'],[8,'cucinare?','i']],540,1605,142,{col:GI})});
// foto allo scontrino
const PX=540,PY=1120;
scena(S1,S2,GI,[[S1,540,900,1.08],[S1+.35,540,900,1.0],[S2,540,900,1.05]],A=>{const sc=s(11)+.12;
 carta(A,760,t=>{const k=spr(t,S1+.02,1.1,5.5);return{x:PX,y:PY-(1-k)*1500,s:1,r:2.4*Math.sin((t-S1)*5)*Math.exp(-(t-S1)*1.6)-1}});
 const c=box(A,'width:900px;height:1260px;margin:-630px 0 0 -450px','<svg width="900" height="1260" style="overflow:visible"><path d="M0 150V60Q0 0 60 0H150M750 0H840Q900 0 900 60V150M900 1110V1200Q900 1260 840 1260H750M150 1260H60Q0 1260 0 1200V1110" fill="none" stroke="#0b0b10" stroke-width="20" stroke-linecap="round"/></svg>');A.fn(t=>{const k=spr(t,S1+.2,1.8,8);T(c,{x:PX,y:PY+10,s:1.5-.5*k-.05*Math.sin(3.14*P(t,sc-.06,.22)),o:cl(P(t,S1+.2,.12))})});
 A.tx([[9,'Fai'],[10,'una'],[11,'foto','i']],540,190,165,{mode:'c',col:'#0b0b10'});A.tx([[12,'allo'],[13,'scontrino.','i']],540,365,150,{mode:'c',col:VI});
 const l=box(A,'width:1600px;height:2400px;margin:-1200px 0 0 -800px;background:#fff');A.fn(t=>T(l,{x:540,y:900,s:1,o:t<sc?0:.95*(1-P(t,sc,.3))}))});
// Theia legge: evidenziatore riga per riga
scena(S2,S3,VI,[[S2,540,900,1.0],[S3,540,900,1.05]],A=>{const w=900,Y=1130,r0=s(15)-.02,dt=.049,h=w*1.418+70;
 const g=carta(A,w,t=>({x:540,y:Y+120-90*P(t,S2,S3-S2)-(1-ex(P(t,S2,.35)))*0,s:.86+.14*ex(P(t,S2,.35)),r:-1}));
 PR.forEach((y,i)=>{const b=el(`<div class="a" style="left:${w*.09}px;top:${30+y*w*1.418-25}px;width:${w*.82}px;height:50px;border-radius:14px;background:${i%2?'#ffd21f':'#8dffbf'};mix-blend-mode:multiply;transform-origin:0 50%"></div>`,A.q.id);g.appendChild(b);A.fn(t=>{const k=ex(P(t,r0+i*dt,.2));b.style.transform=`scaleX(${k})`;b.style.opacity=k?1:0})});
 velo(A,'top:-200px;height:760px;background:linear-gradient(#6b4dff 78%,#6b4dff00)');
 A.tx([[14,'Lo'],[15,'leggo']],400,205,170,{mode:'c'});A.tx([[16,'io!','i']],400,395,250,{mode:'c',col:GI});
 A.th([[S2,'open'],[s(15),'wow'],[s(16)+.1,'happy']],{x:880,y:360,s:.78,in:S2+.02,lx:t=>5*Math.sin(t*16)});
 A.pill(540,1640,150,[[S3-.5,700,GI,'<b style="color:#0b0b10">20 prodotti letti</b>']])});
// tutto in frigo: frigo disegnato piatto, una mensola per prodotto, schede vere dell'app
scena(S3,S4,VE,[[S3,540,900,1.1],[S3+.35,540,900,1.0],[S4,540,900,1.03]],A=>{const X=90,Y0=560,W_=900,H=1130,ch=s(30)-.16;
 const f=box(A,`width:${W_}px;height:${H}px;margin:${-H/2}px 0 0 ${-W_/2}px;border-radius:60px;background:#eef2f8;box-shadow:0 34px 60px #0004`,`<div style="position:absolute;inset:26px;border-radius:42px;background:#cfe6f7"></div>${[0,1,2].map(i=>`<div style="position:absolute;left:26px;right:26px;top:${282+i*268}px;height:16px;background:#fff;box-shadow:0 8px 0 #a9cbe3"></div>`).join('')}`);
 const bo=t=>1+.035*Math.sin(3.14*P(t,ch+.2,.22));A.fn(t=>T(f,{x:540,y:Y0+H/2+(1-ex(P(t,S3,.4)))*900,s:bo(t)}));
 ['1f951','1f955','1f952','1fad0'].forEach((c,i)=>A.em(c,190+i*138,Y0+196,165,{mv:t=>[0,(1-ex(P(t,S3,.4)))*900,1,0]}));A.pill(805,Y0+196,84,[[S3+.3,250,'#ffe1cc','<b style="color:#c24f00">c’era già</b>']]);
 [['1f357',18,'k1'],['1f95a',22,'k2'],['1f345',24,'k3']].forEach(([c,q,k],i)=>{const a=s(q)-.12,y=Y0+440+i*268;
  A.em(c,205,y+22,195,{in:a,mv:t=>{const u=ex(P(t,a,.36)),d=Math.max(0,t-a-.3);return[0,-700*(1-u)+(-38*Math.abs(Math.sin(d*11))*Math.exp(-d*6)),1,0]}});
  A.card(k+'.png',[16,361,374,436],640,y+20,640,{in:a+.12,r:22,mv:t=>[(1-ex(P(t,a+.12,.35)))*500,0,1,0]})});
 porta(A,X,Y0,W_,H,'#eef2f8',t=>1-inn(P(t,ch,.34)));
 A.tx([[17,'Il'],[18,'petto'],[19,'di'],[20,'pollo,','i']],540,225,125,{mode:'c',out:s(21)-.1});A.tx([[21,'le'],[22,'uova,','i']],540,225,190,{mode:'c',out:s(23)-.1});A.tx([[23,'i'],[24,'pomodori:','i']],540,225,165,{mode:'c',out:s(25)-.12});
 A.tx([[25,'Tutto'],[26,'in'],[27,'frigo,','i']],540,205,150,{mode:'c'});A.tx([[28,'con'],[29,'un'],[30,'tocco!','i']],540,390,148,{mode:'c',col:GI});
 const r=box(A,'width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;border:18px solid #ffd21f');A.fn(t=>{const u=P(t,ch+.22,.5);T(r,{x:540,y:1120,s:.6+3*ex(u),o:u<=0||u>=1?0:1-u})})});
// quello che avevi + la spesa: due cerchi che diventano uno, poi escono i piatti
scena(S4,S5,'#fff',[[S4,540,900,1.0],[S5,540,900,1.05]],A=>{const m=s(36)-.05,Y=1020,u=t=>io(P(t,m,.42));
 const D=[[-1,AR,[['1f951',-60,-120],['1f955',85,-55],['1f952',-75,60],['1fad0',60,105]]],[1,VI,[['1f357',-70,-105],['1f95a',85,-65],['1f345',-60,70],['1f9c0',85,85]]]];
 const dt0=s(38)+.12;D.forEach(([d,col],j)=>{const g=box(A,`width:510px;height:510px;margin:-255px 0 0 -255px;border-radius:50%;background:${col}`),x=t=>540+d*(262*(1-u(t)));A.fn(t=>{const k=spr(t,S4+.05+j*.28,1.6,7);g.style.background=mix(col,VE,u(t));T(g,{x:x(t),y:Y,s:Math.max(.01,k)*(1+.62*u(t))*(1-inn(P(t,dt0,.28)))})})});D.forEach(([d,col,L_],j)=>{
  L_.forEach(([c,a,b],i)=>A.em(c,540,Y,165,{in:S4+.12+j*.28+i*.07,mv:t=>{const w=u(t)*(3.6+1.2*Math.max(0,t-m)),X=d*265*(1-u(t))+a*(1+.7*u(t)),Z=b*(1+.7*u(t)),v=1-inn(P(t,dt0,.28)),dx=u(t)*140*d;const px=X+dx*(v<1?v:1),py=Z;return[(px*Math.cos(w)-py*Math.sin(w))*v+0,(px*Math.sin(w)+py*Math.cos(w))*v,Math.max(.02,v),0]}}))});
 A.tx([[31,'Con'],[32,'quello'],[33,'che']],540,215,130,{mode:'c',out:m-.05});A.tx([[34,'avevi'],[35,'già,','i']],540,385,180,{mode:'c',out:m-.05,col:AR});
 A.tx([[36,'puoi'],[37,'cucinare']],540,215,150,{mode:'c'});A.tx([[38,'subito','i']],540,390,190,{mode:'c',col:VI});
 A.pill(290,1400,96,[[S4+.35,430,'#ffe1cc','<b style="color:#c24f00">già in casa</b>']],{out:m});A.pill(790,1400,96,[[S4+.6,430,'#e2dcff','<b style="color:#4a30d0">la spesa</b>']],{out:m});
 [['d1.png',361,418],['d4.png',361,418],['d6.png',361,418]].forEach(([p,a,b],i)=>A.card(p,[16,a,374,b],540,790+i*220,900,{in:dt0+.24+i*.16,r:20,mv:t=>[0,0,1,(i%2?1.2:-1.2)]}));
 A.th([[S4,'happy'],[m,'wow'],[dt0+.2,'happy']],{x:850,y:1520,s:.7,in:dt0+.3})});
// i piatti scorrono e si fermano sul punto di domanda
scena(S5,S6,'#0b0b10',[[S5,540,900,1.0],[S6,540,900,1.05]],A=>{const Y=1080,PP=['1f957','1f35d','1f373','1f372','1f96a','1f958','1f957','1f35d','1f373','1f372'],st=s(44)+.1,C=[GI,RO,'#2f8bff',VE,AR,VI];const N=7,pos=t=>N*ex(P(t,S5-.1,st-S5+.25));
 PP.forEach((c,i)=>{const g=box(A,`width:560px;height:560px;margin:-280px 0 0 -280px;border-radius:50%;background:${i==N?'#fff':C[i%6]}`,i==N?'<div style="text-align:center;font-weight:700;font-size:420px;line-height:560px;color:#6b4dff">?</div>':`<div style="position:absolute;inset:44px;border-radius:50%;background:#fff"></div><img src="../kit/emo/${c}.webp" style="position:absolute;left:125px;top:125px;width:310px">`);A.fn(t=>{const d=i-pos(t),a=Math.abs(d);g.style.zIndex=10-Math.round(a*2);T(g,{x:540+d*430,y:Y+a*a*60,s:Math.max(.2,1.15-.33*Math.min(2,a))*(i==N?1+.07*Math.sin((t-st)*9)*P(t,st,.1):1),r:d*16,o:cl(2.6-a)})})});
 A.tx([[41,'E'],[42,'stasera,','i']],540,250,190);A.tx([[43,'cosa'],[44,'mangio?','i']],540,1560,145,{col:GI})});
// obiettivo e proteine: anello con i numeri veri dell'app
const anello=(A,x,y,R_,f,o={})=>{const C=2*Math.PI*R_,g=el(`<svg class="a" width="1" height="1" style="overflow:visible"><circle r="${R_}" fill="none" stroke="${o.b||'#ffffff30'}" stroke-width="66"/><circle r="${R_}" fill="none" stroke="${o.c||GI}" stroke-width="66" stroke-linecap="round" transform="rotate(-90)" stroke-dasharray="${C}"/></svg>`,A.q.id),c=g.children[1];A.fn(t=>{const k=o.in?Math.max(.001,spr(t,o.in,1.5,7)):1;g.style.transform=`translate(${x}px,${y}px) scale(${k})`;c.setAttribute('stroke-dashoffset',C*(1-f(t)))})};
scena(S6,S7,AR,[[S6,540,900,1.1],[S6+.35,540,900,1.0],[S7,540,900,1.05]],A=>{const b=s(49)-.08,Y=1060;
 A.tx([[45,'Vuoi'],[46,'mettere']],540,215,150,{mode:'c',out:b});A.tx([[47,'su'],[48,'muscoli,','i']],540,390,185,{mode:'c',out:b});
 A.em('1f4aa',540,Y,640,{in:S6+.12,out:b,mv:t=>[0,0,1+.13*Math.sin(3.14*P(t,s(48),.3)),-6*Math.sin(3.14*P(t,s(48),.3))]});
 A.tx([[49,'e'],[50,'oggi'],[51,'ti']],540,215,150,{mode:'c'});A.tx([[52,'mancano']],540,375,165,{mode:'c'});
 anello(A,540,Y,330,t=>34/135*ex(P(t,b+.15,.5)),{in:b+.02});
 const n=box(A,'width:700px;margin:-170px 0 0 -350px;text-align:center;font-weight:700;color:#fff;font-size:230px;line-height:240px;letter-spacing:-.05em','101<span style="font-size:110px;margin-left:16px">g</span><div style="font-size:62px;line-height:80px;letter-spacing:0">di proteine</div>');A.fn(t=>T(n,{x:540,y:Y,s:Math.max(.01,spr(t,s(52)-.05,1.6,8))}));
 A.tx([[53,'proteine?','i']],540,1600,190,{mode:'c'});
 A.th([[S6,'open'],[s(48),'happy'],[b,'open'],[s(53),'wow']],{x:890,y:1420,s:.6,in:S6+.15})});
scena(S7,S8,VI,[[S7,540,900,1.0],[s(57),540,900,1.03],[S8,540,900,1.07]],A=>{const c=s(57)-.1;
 A.tx([[54,'Allora,','i']],540,300,230,{mode:'c',out:s(55)-.1});A.tx([[55,'ti'],[56,'consiglio']],540,215,160,{mode:'c'});A.tx([[57,'questo!','i']],540,390,220,{mode:'c',col:GI});
 A.th([[S7,'open'],[s(56),'happy']],{x:540,y:0,s:1,in:S7+.02,mv:t=>{const u=io(P(t,s(56),.35));return[350*u,L(950,1590,u),L(1.5,.72,u)]}});
 A.em('1f957',540,920,470,{in:c,mv:t=>[0,(1-ex(P(t,c,.3)))*-500,1,0]});
 [...Array(10)].forEach((_,i)=>{const a=i/10*6.283,r=box(A,`width:16px;height:90px;margin:-45px 0 0 -8px;border-radius:9px;background:${GI}`);A.fn(t=>{const u=P(t,c+.1,.45),k=ex(u);T(r,{x:540+Math.cos(a)*(250+130*k),y:920+Math.sin(a)*(250+130*k),r:a*57.3+90,s:1-.7*u,o:u<=0||u>=1?0:1})})});
 A.card('c1.png',[27,270,364,341],540,1300,980,{in:c+.12,r:12})});
scena(S8,V,'#eafff2',[[S8,540,900,1.05],[S8+.3,540,900,1.0],[V,540,900,1.05]],A=>{A.tx([[58,'Hai'],[59,'già'],[60,'tutto','i']],540,235,165,{mode:'c',col:'#0b0b10'});A.tx([[61,'in'],[62,'casa.','i']],540,430,220,{mode:'c',col:VE});
 A.card('s8.png',[28,276,362,473],540,1040,940,{in:S8+.05,r:18});
 [303,350,397,443].forEach((y,i)=>{const g=box(A,`width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;background:${VE};box-shadow:0 10px 18px #0004`,'<svg width="104" height="104"><path d="M29 54L46 71L77 36" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>');A.fn(t=>T(g,{x:90,y:1040+(y-374.5)*940/334,s:Math.max(.001,spr(t,s(59)+i*.12,1.8,8))}))});
 A.th([[S8,'happy']],{x:540,y:1590,s:.8,in:S8+.1})});
scena(V,99,'#2f5bff',[[V,540,900,1.08],[V+.4,540,900,1.0],[FINE,540,900,1.06]],A=>{
 const PI=[['1f357',GI],['1f957',RO],['1f373',VI],['1f35d',VE],['1f951',AR],['1f345',VI]];PI.forEach(([c,col],i)=>disco(A,c,0,0,250,'#fff',t=>{const w=i/6*6.283+t*.9;return{x:540+330*Math.cos(w),y:960+330*Math.sin(w),s:Math.max(.001,spr(t,V+.06+i*.06,1.6,8)),r:8*Math.sin(t*4+i)}}));
 A.th([[V,'open'],[s(67),'happy']],{x:540,y:960,s:.82,in:V+.05});
 A.tx([[63,'E'],[64,'tu,','i']],540,260,240);A.tx([[65,'cosa'],[66,'cucini']],540,1470,150);A.tx([[67,'stasera?','i']],540,1625,210,{col:GI})});
