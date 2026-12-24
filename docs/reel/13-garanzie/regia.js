const B=s(5)-.14,C=s(9)-.14,C2=s(12)-.12,D=s(19)-.13,E=s(24)-.12,F=s(29)-.12,G=s(33)-.14,H=s(41)-.14,GI='#ffd21f',RO='#ff3b30',VE='#22c21f',AZ='#0a84ff';
const box=(A,css,h='')=>el(`<div class="a" style="${css}">${h}</div>`,A.q.id);
const IM=c=>`../kit-mano/emo/${c}.webp`;
// scontrino inventato (misure originali 760x900)
const ric=(A,w,f)=>{const h=w*900/760,g=box(A,`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px`,`<div style="position:absolute;inset:0;filter:drop-shadow(0 4px 5px #0b0d2030) drop-shadow(0 30px 34px #0b0d2038)"><div style="position:absolute;inset:0;background:#fff url(ric.jpg) 0 0/100% 100%;clip-path:polygon(${[...Array(27)].map((_,i)=>`${i*100/26}% ${i%2?0:1.6}%`).join()},${[...Array(27)].map((_,i)=>`${100-i*100/26}% ${i%2?100:98.4}%`).join()})"></div></div>`);A.fn(t=>T(g,f(t)));return g};
// GANCIO: la lavatrice balla, si blocca e perde acqua
scena(0,B,'#0b0b10',[[0,540,900,1.0],[s(2),540,900,1.03],[B,540,900,1.09]],A=>{const R=s(2)-.02,Y=1120;
 const w=el('<svg class="a" width="1" height="1" style="overflow:visible"><path fill="#1f8fff"/><path fill="#7cc4ff"/></svg>',A.q.id);A.fn(t=>{const k=ex(P(t,R+.05,.9)),r=560*k,z=78*k;w.style.transform=`translate(540px,${Y+388}px)`;w.children[0].setAttribute('d',`M${-r} 0C${-r} ${-z} ${-r*.4} ${-z*.7} 0 ${-z*.7}C${r*.5} ${-z*.7} ${r} ${-z} ${r*.96} 0C${r*.9} ${z*1.2} ${r*.3} ${z*.9} 0 ${z*1.25}C${-r*.4} ${z*1.5} ${-r} ${z} ${-r} 0Z`);w.children[1].setAttribute('d',`M${-r*.62} ${z*.3}q${r*.2} ${-z*.4} ${r*.42} 0q${-r*.2} ${z*.2} ${-r*.42} 0Z`)});
 [0,1,2,3].forEach(i=>{const g=box(A,'width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;background:#8b8fa3');A.fn(t=>{const u=(t-R-i*.16)/1.0;T(g,{x:540+(i%2?1:-1)*(70+90*u)+i*20,y:Y-300-150*u,s:u<0?0.001:.35+.9*u,o:u<=0||u>=1?0:.75*(1-u)})})});
 const m=el(`<svg class="a" width="1" height="1" style="overflow:visible"><rect x="-300" y="-350" width="600" height="700" rx="46" fill="#f3f4f8"/><path d="M-300 -230V-304A46 46 0 0 1 -254 -350H254A46 46 0 0 1 300 -304V-230Z" fill="#dfe2ec"/><rect x="-258" y="-318" width="150" height="56" rx="16" fill="#c6cad8"/><rect x="-70" y="-322" width="190" height="64" rx="16" fill="#15161c"/><text x="25" y="-276" text-anchor="middle" font-family="Inter" font-weight="700" font-size="42" fill="#35e06a">0:42</text><g><circle cx="212" cy="-290" r="38" fill="#fff"/><path d="M212 -290V-320" stroke="#15161c" stroke-width="9" stroke-linecap="round"/></g><circle cy="60" r="222" fill="#c6cad8"/><circle cy="60" r="180" fill="#15161c"/><clipPath id="obl"><circle cy="60" r="166"/></clipPath><g clip-path="url(#obl)"><circle cy="60" r="166" fill="#2b3350"/><g><rect x="-104" y="-26" width="120" height="100" rx="34" fill="${RO}"/><rect x="0" y="40" width="112" height="96" rx="34" fill="${GI}"/><rect x="-60" y="84" width="96" height="86" rx="30" fill="#8a6bff"/></g><path fill="#4db1ffcc"/></g><path d="M-120 -30A150 150 0 0 1 -20 -86" stroke="#ffffff90" stroke-width="16" stroke-linecap="round" fill="none"/></svg>`,A.q.id);
 const q=m.querySelectorAll('g'),tx=m.querySelector('text'),ac=m.querySelectorAll('path')[2];A.fn(t=>{const b=t>=R,k=Math.exp(-3.2*Math.max(0,t-R)),wob=b?k*Math.sin((t-R)*34)*34:Math.sin(t*42)*9;T(m,{x:540+wob,y:Y-(b?Math.abs(Math.sin((t-R)*11))*90*k:Math.abs(Math.sin(t*33))*10),s:1.12,r:b?-6*(1-k)+k*9*Math.sin((t-R)*26):wob*.12});tx.textContent=b?'ERR':'0:42';tx.setAttribute('fill',b?(Math.floor((t-R)*5)%2?'#5a1c1c':'#ff4d42'):'#35e06a');q[2].setAttribute('transform',`rotate(${b?300*R+60*(1-k):300*t} 0 60)`);const l=70+6*Math.sin(t*9);ac.setAttribute('d',`M-170 ${l}Q-85 ${l-24*Math.sin(t*8)} 0 ${l}T170 ${l}V240H-170Z`)});
 A.tx([[{t:-1},'Si'],[{t:-1},'è'],[{t:-1},'rotta','i']],540,290,200,{cols:{}}).children[2].style.color='#ff5247';
 A.tx([[{t:-1},'la'],[{t:-1},'lavatrice.']],540,500,165)});
// dov'è? tanti scontrini, uno sbagliato dopo l'altro
scena(B,C,'#fff',[[B,540,900,1.06],[C,540,900,1.0]],A=>{const P0=[[210,820],[540,790],[870,830],[230,1190],[560,1160],[880,1200],[200,1560],[540,1530],[870,1570]],V=[4,2,3,7];
 P0.forEach(([x,y],i)=>A.em('1f9fe',x,y,235,{in:B-.05+hs(i)*.16,mv:t=>[0,0,1,(hs(i+9)-.5)*34]}));
 const tt=i=>B+.28+i*.3;V.forEach((v,i)=>{const[x,y]=P0[v];[['M-90 -100L90 100',0],['M90 -100L-90 100',.07]].forEach(([d,o])=>A.br(d,x,y,{in:tt(i)+.12+o,dur:.1,col:RO,w:24}))});
 const l=box(A,'width:330px;height:330px;margin:-150px 0 0 -150px',`<img src="${IM('1f50d')}" style="width:100%">`);A.fn(t=>{let x=1250,y=1700;V.forEach((v,i)=>{const k=io(P(t,tt(i)-.17,.2));x=L(x,P0[v][0],k);y=L(y,P0[v][1],k)});T(l,{x:x+45,y:y+45,s:1,r:5*Math.sin(t*9)})});
 A.tx([[5,'E'],[6,'la'],[7,'garanzia,']],540,300,160,{mode:'c'});A.tx([[8,'dov’è?','i']],540,500,230,{mode:'c',col:RO})});
// è un'app
scena(C,C2,'#fff',[[C,540,900,1.0],[C2-.12,540,900,1.05],[C2,540,900,1.3]],A=>{const g=el(`<div class="a ic" style="box-shadow:0 30px 60px #1a1f5540"><img src="${LOGO}"></div>`,A.q.id);A.ob(g,540,690,{in:C+.02});
 A.tx([[9,'LifePilot']],540,960,190,{mode:'c'});A.pill(540,1190,170,[[s(10)-.05,170,AZ,''],[s(11)-.1,560,AZ,'è un’app']]);
 A.th([[C,'open'],[s(11),'happy']],{x:540,y:1610,s:.8,in:s(10)-.1})});
// tutte in un posto: gli scontrini volano nel telefono
const fono=(A,img,x,y,w,f)=>{const k=w/390,h=844*k,g=box(A,`width:${w+36}px;height:${h+36}px;margin:${-h/2-18}px 0 0 ${-w/2-18}px;border-radius:92px;background:#15161c;box-shadow:0 40px 70px #0b0d2040`,`<div style="position:absolute;inset:18px;border-radius:76px;overflow:hidden;background:#05070d"><img src="${img}" style="position:absolute;left:0;top:0;width:100%"></div>`);A.fn(t=>T(g,f(t)));return g};
scena(C2,D,'#fff',[[C2,540,900,1.12],[C2+.35,540,900,1.0],[D,540,900,1.05]],A=>{
 fono(A,'w7.png',540,1190,560,t=>{const k=spr(t,C2,1.5,8),z=[0,1,2,3,4,5].reduce((m,i)=>m+.028*Math.exp(-9*Math.max(0,t-C2-.42-i*.14))*(t>C2+.42+i*.14),0);return{x:540,y:1190+(1-k)*500,s:1+z}});
 [[-120,620],[1210,760],[-130,1300],[1220,1420],[-100,1750],[1190,1800]].forEach(([x,y],i)=>{const g=box(A,'width:210px;height:210px;margin:-105px 0 0 -105px',`<img src="${IM('1f9fe')}" style="width:100%">`),a=C2+.02+i*.14;A.fn(t=>{const u=P(t,a,.44),v=io(u);T(g,{x:L(x,540,v),y:L(y,1130,v)-150*Math.sin(3.14*v),s:L(1.25,.3,v),r:(i%2?-1:1)*(60-60*v),o:u<=0||u>=1?0:1})})});
 A.tx([[14,'tutte'],[15,'le'],[15,'garanzie']],540,225,116,{});
 A.tx([[16,'in'],[17,'un'],[18,'posto.','i']],540,365,160,{mode:'c',cols:{18:AZ}});});
// Theia: la foto allo scontrino
scena(D,E,'#fff',[[D,540,900,1.0],[s(23)+.5,540,900,1.03],[E,540,900,1.06]],A=>{const Y=1080,fl=s(23)+.45;
 ric(A,600,t=>{const k=spr(t,D+.02,1.4,8);return{x:540,y:Y+(1-k)*900,r:L(-14,-2,Math.min(1,k)),s:1}});
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{const g=el(`<svg class="a" width="1" height="1" style="overflow:visible"><path d="M0 ${-b*120}V${-b*30}Q0 0 ${-a*30} 0H${-a*120}" fill="none" stroke="#0b0b10" stroke-width="20" stroke-linecap="round"/></svg>`,A.q.id);A.fn(t=>{const k=spr(t,s(21)-.05,1.5,8),u=.05*Math.sin(3.14*P(t,fl-.05,.2));T(g,{x:540+a*L(520,370,k)*(1-u),y:Y+b*L(620,425,k)*(1-u),o:cl(P(t,s(21)-.05,.12))})})});
 A.tx([[19,'Fai'],[20,'una'],[21,'foto','i']],540,250,165,{mode:'c'});A.tx([[22,'allo'],[23,'scontrino']],540,415,138,{mode:'c'});
 A.th([[D,'open'],[s(23),'happy']],{x:850,y:1690,s:.8,in:D+.05});
 const f=box(A,'left:-500px;top:-500px;width:2200px;height:3000px;background:#fff');A.fn(t=>{const u=(t-fl)/.3;f.style.opacity=u<0||u>1?0:1-u})});
// legge: evidenziatore e pillole
scena(E,F,'#fff',[[E,540,900,1.1],[E+.3,540,900,1.0],[F,540,900,1.05]],A=>{const W0=820,k=W0/760,X=540,Y=830,p=(x,y)=>[X+(x-380)*k,Y+(y-450)*k];
 ric(A,W0,t=>({x:X,y:Y,s:1}));
 [[25,56,392,222],[26,547,243,160],[28,56,633,292]].forEach(([i,x,y,w],n)=>{const[a,b]=p(x,y),g=box(A,`width:${w*k+24}px;height:62px;margin:-31px 0 0 -12px;border-radius:14px;background:${GI};mix-blend-mode:multiply;transform-origin:0 50%`);A.fn(t=>{const u=ex(P(t,s(i)-.1,.3));g.style.transform=`translate(${a}px,${b}px) scaleX(${u})`;g.style.opacity=u>0?1:0})});
 [[25,'Lavatrice 8 kg',AZ,1475],[26,'14 marzo 2025','#ff8a1f',1475],[28,'Scade il 14 marzo 2027',VE,1475]].forEach(([i,h,c,y],n,Z)=>A.pill(540,1440,150,[[s(i)-.06,150,c,''],[s(i)+.04,n==2?880:640,c,h]],{out:Z[n+1]?s(Z[n+1][0])-.12:0}));
 A.tx([[24,'Leggo']],540,190,120,{out:s(25)-.1});A.tx([[25,'prodotto','i']],540,190,170,{mode:'c',out:s(26)-.12});A.tx([[26,'data','i']],540,190,190,{mode:'c',out:s(27)-.08});A.tx([[27,'e'],[28,'scadenza','i']],540,190,165,{mode:'c'});
 A.th([[E,'open'],[s(28)+.3,'happy']],{x:540,y:1745,s:.62,in:E+.05,lx:t=>5*Math.sin(t*5)})});
// salvo tutto io
scena(F,G,'#fff',[[F,540,900,1.12],[s(31),540,900,1.0],[G,540,900,1.05]],A=>{
 A.card('w6.png',[14,353,376,697],540,1010,920,{in:F+.02,r:20});
 A.tx([[29,'e'],[30,'salvo'],[31,'tutto']],540,310,150,{mode:'c'});A.tx([[32,'io!','i']],470,470,190,{mode:'c',col:'#5a5cff'});
 A.th([[F,'open'],[s(32)-.05,'happy']],{x:745,y:560,s:.62,in:s(31)-.05});
 A.pill(540,1590,150,[[F+.12,560,'#0b0b10','Salva la garanzia'],[s(32)+.1,440,VE,'Salvata']]);A.cur([[F+.15,900,1850],[F+.35,690,1610,.35]],[s(32)+.08])});
// un mese prima: dal calendario arriva l'avviso
scena(G,H,'#17181c',[[G,540,900,1.05],[s(39)-.1,540,900,1.0],[s(39)+.12,540,900,1.03],[H,540,900,1.04]],A=>{
 const rows=[['Gen',760],['Feb',980],['Mar',1200],['Apr',1420]];rows.forEach(([m,y])=>box(A,`left:-40px;top:${y-110}px;width:1160px;height:220px;border-top:2px solid #34353d;color:#8d8f9c;font-weight:600;font-size:62px;letter-spacing:-.03em;padding:70px 0 0 105px`,m));
 A.pill(590,1200,126,[[s(36)-.1,126,RO,''],[s(36)+.02,580,RO,'14 marzo: scade']]);
 A.br('M0 0C120 -30 130 -170 20 -196',905,1190,{in:s(37)-.05,dur:.34,head:1,col:GI,w:13});
 A.pill(590,980,126,[[s(38)-.02,126,VE,''],[s(38)+.1,580,VE,'12 febbraio']]);
 A.tx([[33,'Un'],[35,'mese'],[36,'prima']],540,265,138,{mode:'c'});A.tx([[37,'che'],[38,'scada,','i']],540,435,170,{mode:'c',out:s(39)-.12,col:'#fff'});A.tx([[39,'ti'],[40,'avvisa.','i']],540,440,195,{mode:'c',col:GI});
 const n=box(A,'width:920px;height:230px;margin:-115px 0 0 -460px;',`<div style="height:230px;border-radius:56px;background:#fff;display:flex;align-items:center;gap:34px;padding:0 40px;box-shadow:0 34px 60px #0009;color:#0b0b10;letter-spacing:-.035em"><div style="width:150px;height:150px;border-radius:38px;background:linear-gradient(150deg,#23263a,#05060c);display:grid;place-items:center;flex:none"><img src="${LOGO}" style="width:130px"></div><div><div style="font-weight:700;font-size:58px;line-height:70px;white-space:nowrap">Garanzia in scadenza</div><div style="font-size:50px;line-height:62px;color:#6a6c78">Lavatrice 8 kg</div></div></div>`);A.fn(t=>{const k=spr(t,s(39)-.04,1.5,7);T(n,{x:540,y:L(2150,1540,k),s:1,r:3*Math.sin((t-s(40))*30)*Math.exp(-6*Math.max(0,t-s(40)))*(t>s(40))})});
 A.em('1f514',935,1395,165,{in:s(40)-.04,mv:t=>[0,0,1,22*Math.sin((t-s(40))*22)*Math.exp(-3*Math.max(0,t-s(40)))]})});
// domanda finale
scena(H,99,'#fff',[[H,540,860,1.0],[s(47),540,900,1.04],[FINE,540,900,1.07]],A=>{
 A.th([[H,'open'],[s(47)+.25,'happy']],{x:540,y:730,s:1.05,lx:t=>7*Math.sin((t-H)*4)});
 A.tx([[41,'Tu'],[42,'sai'],[43,'dove'],[44,'sono']],540,915,114);A.tx([[45,'le'],[46,'tue'],[47,'garanzie?','i']],540,1065,134,{mode:'c'});
 A.pill(540,1310,160,[[s(43),160,RO,''],[s(43)+.14,620,RO,'In un cassetto…'],[s(47)+.42,560,VE,'Su LifePilot']]);A.cur([[s(45),900,1700],[s(47),700,1345,.4]],[s(47)+.4])});
