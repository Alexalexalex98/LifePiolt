const S1=s(8)-.12,S2=s(14)-.1,S3=s(19)-.1,S4=s(23)-.1,S5=s(28)-.1,O=s(35)-.16,Q=s(39)-.1,R=s(49)-.1,U=s(55)-.12,V=s(59)-.16;
const AG='#ff4d4d',PA='#ff7a1f',DI='#1fa95a',BA='#6b4dff',NO='#ffb800',AQ='#2f8bff';
const box=(A,css,h='')=>el(`<div class="a" style="${css}">${h}</div>`,A.q.id);
const tile=(A,c,col,z)=>box(A,`width:${z}px;height:${z}px;margin:${-z/2}px 0 0 ${-z/2}px;border-radius:${z*.25}px;background:${col};box-shadow:0 ${z*.08}px ${z*.16}px #0004,inset 0 0 0 ${z*.02}px #ffffff55`,`<img src="../kit-mano/emo/${c}.webp" style="position:absolute;left:15%;top:15%;width:70%;height:70%">`);
// il telefono, disegnato piatto
const PH=(A,f)=>{const g=box(A,'width:620px;height:1080px;margin:-540px 0 0 -310px;border-radius:100px;background:#0f1118;box-shadow:0 40px 80px #0005','<div style="position:absolute;inset:18px;border-radius:84px;background:#eef0f7"></div><div style="position:absolute;left:220px;top:42px;width:180px;height:44px;border-radius:30px;background:#0f1118"></div><div style="position:absolute;left:210px;bottom:38px;width:200px;height:10px;border-radius:9px;background:#0f1118"></div>');
 g.insertAdjacentHTML('beforeend',SL.map(([x,y])=>`<div style="position:absolute;left:${310+x-100}px;top:${540+y-100}px;width:200px;height:200px;border-radius:50px;border:6px dashed #c5c9d8"></div>`).join(''));A.fn(t=>T(g,f(t)));return g};
const SL=[[-125,-270],[125,-270],[-125,-15],[125,-15],[0,240]],AP=[['1f4c5',AG],['1f3cb-fe0f',PA],['1f957',DI],['1f4b3',BA],['1f4dd',NO]];
const OR=[...AP,['23f0',AQ],['1f6d2','#ff4f9a'],['1f4ca','#16b8c9']];
// GANCIO e finale: icone in orbita attorno al telefono ancora vuoto
function orbita(A,a0,pop){const Y=915,g=OR.map(([c,col],i)=>tile(A,c,col,178)),p=PH(A,t=>({x:540,y:Y,s:.6*(1+.02*Math.sin(t*5)),r:2.5*Math.sin(t*2.6)})),q=box(A,'width:400px;margin:-190px 0 0 -200px;text-align:center;font-weight:700;font-size:330px;line-height:380px;color:#6b4dff','?');A.fn(t=>T(q,{x:540,y:Y,s:1+.09*Math.sin(t*8),r:9*Math.sin(t*5)}));
 A.fn(t=>g.forEach((e,i)=>{const w=i/OR.length*6.283+t*1.15,f=Math.sin(w),k=pop?spr(t,a0+.04+i*.07,1.6,8):1;T(e,{x:540+385*Math.cos(w),y:Y+300*f,s:Math.max(.001,k)*(1+.16*f),r:8*Math.sin(t*4+i)});e.style.zIndex=f>0?3:0}));p.style.zIndex=1;q.style.zIndex=2}
scena(0,S1,'#000',[[0,540,900,1.0],[S1,540,900,1.06]],A=>{A.tx([[{t:-1},'Quali'],[{t:-1},'app']],540,225,185);A.tx([[{t:-1},'ti'],[{t:-1},'servono','i']],540,400,180);orbita(A,0);
 A.tx([[4,'per'],[5,'organizzare']],540,1450,120,{col:'#ffd21f'});A.tx([[6,'la'],[7,'giornata?','i']],540,1590,160,{col:'#ffd21f'})});
// i consigli: ogni app entra in grande e va al suo posto nel telefono
const PY=1215,PS=.92,pos=i=>[540+SL[i][0]*PS,PY+SL[i][1]*PS];
function cons(i,a,b,bg,l1,l2,qi,ex_){scena(a,b,bg,[[a,540,900,i?1.05:1.1],[a+.3,540,900,1.0],[b,540,900,1.04]],A=>{const fly=s(qi)+.16,full=i==4;
 const w=box(A,'width:2600px;height:2600px;margin:-1300px 0 0 -1300px;border-radius:50%;background:#fff');A.fn(t=>{const u=P(t,fly+.22,.4);T(w,{x:pos(i)[0],y:pos(i)[1],s:.05+.5*ex(u),o:u<=0||u>=1?0:.35*(1-u)})});
 const sh=t=>full&&t>fly+.25?9*Math.sin(t*52):0;PH(A,t=>({x:540+sh(t),y:PY+(i?0:(1-ex(P(t,a,.4)))*900),s:PS*(1+.03*Math.sin(3.14*P(t,fly+.24,.25))),r:sh(t)*.12}));
 for(let j=0;j<i;j++){const g=tile(A,AP[j][0],AP[j][1],200*PS);A.fn(t=>T(g,{x:pos(j)[0]+sh(t),y:pos(j)[1],s:1+.05*Math.sin(t*6+j*2),r:full?4*Math.sin(t*20+j)*(t>fly+.25?1:0):0}))}
 const g=tile(A,AP[i][0],AP[i][1],200*PS);A.fn(t=>{const k=spr(t,a+.03,1.6,7),u=io(P(t,fly,.32)),z=L(2.15,1,u),h=.16*Math.sin(3.14*P(t,fly+.3,.22));T(g,{x:L(540,pos(i)[0],u)+(u>=1?sh(t):0),y:L(760,pos(i)[1],u)-90*Math.sin(3.14*u),s:Math.max(.01,k)*z*(1+h),r:(1-Math.min(1,k))*40+(1-u)*4*Math.sin(t*5)})});
 l1.forEach((w_,n)=>A.tx(w_[0],540,n?w_[1]:w_[1],w_[2],{mode:'c'}));l2&&A.tx(l2[0],540,l2[1],l2[2],{mode:'c',in:0});ex_&&ex_(A)})}
cons(0,S1,S2,AG,[[[[8,'Per'],[9,'gli']],205,130],[[[10,'impegni,','i']],345,170]],null,12,A=>{A.tx([[13,'comodissima.','i']],540,560,150,{mode:'c',col:'#fff'})});
cons(1,S2,S3,PA,[[[[14,'Per'],[15,'allenarti,','i']],230,150],[[[16,'potresti'],[17,'usare'],[18,'questa.']],375,100]],null,18);
cons(2,S3,S4,DI,[[[[19,'Per'],[20,'mangiare']],220,140],[[[21,'meglio,','i']],370,180]],null,22);
cons(3,S4,S5,BA,[[[[23,'Per'],[24,'i'],[25,'soldi,','i']],230,170],[[[26,'ottima'],[27,'questa.']],385,120]],null,27);
cons(4,S5,O,NO,[[[[28,'E'],[29,'per'],[30,'non'],[31,'dimenticare']],215,92],[[[32,'niente,','i']],350,160],[[[33,'anche'],[34,'questa!']],505,110]],null,34);
// SVOLTA: Theia sbuca da dietro il telefono e si prende tutto
const gu=s(36)+.02;
scena(O,Q,'#fff',[[O,540,900,1.0],[s(36),540,900,1.02],[Q,540,900,1.06]],A=>{const th=A.th([[O,'open'],[s(36)-.05,'wow'],[s(38)-.05,'happy']],{x:0,y:0,s:1,in:O-1,mv:t=>{const k=spr(t,O+.12,1.3,6),u=io(P(t,gu+.02,.45));return[540+0*u,L(L(1000,735,k),1330,u),L(.95,1.45,u)*(1+.12*Math.sin(3.14*P(t,gu+.5,.35)))]}});
 const p=PH(A,t=>({x:540,y:PY+1500*inn(P(t,gu+.12,.45)),s:PS}));A.q.C.appendChild(th);th.style.zIndex=0;p.style.zIndex=1;A.fn(t=>{th.style.zIndex=t>gu?3:0});
 AP.forEach(([c,col],i)=>{const g=tile(A,c,col,200*PS);g.style.zIndex=4;A.fn(t=>{const u=inn(P(t,gu+.05+i*.06,.4)),[x,y]=pos(i),w=u*2.4,dx=(x-540)*(1-u)*(1+.8*Math.sin(3.14*u)),dy=(y-1130)*(1-u);T(g,{x:540+dx*Math.cos(w)-dy*Math.sin(w),y:1130+dx*Math.sin(w)+dy*Math.cos(w),s:1-.9*u,r:220*u,o:1-P(u,.9,.1)})})});
 A.tx([[35,'Oppure,','i']],540,250,190,{mode:'c',out:s(36)-.1});A.tx([[36,'faccio'],[37,'tutto']],540,330,170,{mode:'c'});A.tx([[38,'io!','i']],540,580,330,{mode:'c',col:BA})});
// le schermate vere si impilano nel telefono
scena(Q,R,'#e9ebff',[[Q,540,900,1.1],[Q+.35,540,900,1.0],[R,540,900,1.05]],A=>{const g=box(A,'width:760px;height:1400px;margin:-700px 0 0 -380px;border-radius:112px;background:#0f1118;box-shadow:0 40px 80px #0b0d2040','<div style="position:absolute;inset:20px;border-radius:94px;background:#07090f"></div><div style="position:absolute;left:290px;top:46px;width:180px;height:44px;border-radius:30px;background:#1b1e29"></div>');A.fn(t=>T(g,{x:540,y:1230+(1-ex(P(t,Q,.4)))*800,s:1}));
 A.card('p1.png',[34,33,356,243],540,870,660,{in:s(42)-.1,r:10,mv:t=>[0,0,1,0]});A.card('h1.png',[16,169,374,332],540,1255,660,{in:s(45)-.1,r:22});A.card('h1.png',[26,458,364,522],540,1485,660,{in:s(48)-.1,r:12});
 const dm=(a,o,w,w2,col)=>{A.tx(w,540,230,124,{mode:'c',out:o,col:'#0b0b10'});A.tx(w2,540,385,180,{mode:'c',out:o,col})};dm(0,s(44)-.14,[[39,'I'],[40,'tuoi'],[41,'impegni?']],[[42,'In','i'],[43,'ordine.','i']],AG);dm(0,s(46)-.14,[[44,'L’allenamento?']],[[45,'Pronto.','i']],PA);dm(0,99,[[46,'Il'],[47,'pranzo?']],[[48,'Segnato.','i']],DI);
 A.th([[Q,'happy'],[s(44)-.1,'open'],[s(45),'happy'],[s(46)-.1,'open'],[s(48),'happy']],{x:890,y:640,s:.52,in:Q+.25})});
// il cartellino con la cifra
scena(R,U,'#12a84c',[[R,540,900,1.1],[R+.35,540,900,1.0],[U,540,900,1.05]],A=>{A.tx([[49,'E'],[50,'oggi']],540,215,130,{mode:'c'});A.tx([[51,'puoi'],[52,'spendere','i']],540,355,140,{mode:'c'});A.card('q3.png',[16,171,374,368],540,1390,880,{in:R+.1,r:22});
 const g=el('<div class="a" style="transform-origin:0 0"><svg class="a" width="1" height="1" style="overflow:visible"><path d="M0 0L0 175" stroke="#fff" stroke-width="9"/><circle r="17" fill="#0b0b10"/></svg><div class="a" style="left:-360px;top:120px;width:720px;height:400px;background:#fff;clip-path:polygon(50% 0,64% 17%,100% 17%,100% 100%,0 100%,0 17%,36% 17%);border-radius:0 0 60px 60px"></div><div class="a" style="left:-17px;top:146px;width:34px;height:34px;border-radius:50%;background:#12a84c"></div><div class="a" style="left:-360px;top:196px;width:720px;text-align:center;font-weight:700;font-size:290px;line-height:310px;letter-spacing:-.06em;color:#0b0b10;white-space:nowrap">32<span style="font-size:115px;letter-spacing:-.03em;margin-left:26px;color:#12a84c">CHF</span></div></div>',A.q.id);A.fn(t=>{const a=s(53)-.14,k=ex(P(t,a,.3)),u=Math.max(0,t-a);g.style.display=t<a?'none':'';g.style.transform=`translate(540px,${505-(1-k)*900}px) rotate(${16*Math.exp(-2.1*u)*Math.sin(u*7.5)}deg)`})});
// ne basta una
scena(U,V,'#fff',[[U,540,900,1.0],[V,540,900,1.05]],A=>{const Y=1190;const p=PH(A,t=>({x:540,y:Y,s:PS}));[...p.children].slice(3).forEach(e=>e.style.opacity=0);
 [[AG,0],['#8f9bff',.1],['#5fe3a1',.2]].forEach(([c,d])=>{const r=box(A,`width:500px;height:500px;margin:-250px 0 0 -250px;border-radius:50%;border:16px solid ${c}`);A.fn(t=>{const u=P(t,s(58)-.02+d,.65);T(r,{x:540,y:Y,s:.7+1.7*ex(u),o:u<=0||u>=1?0:1-u})})});
 const g=box(A,'width:380px;height:380px;margin:-190px 0 0 -190px;border-radius:94px;background:linear-gradient(150deg,#23263a,#05060c);box-shadow:0 34px 60px #0b0d2050',`<img src="${LOGO}" style="position:absolute;left:23px;top:23px;width:334px">`);A.fn(t=>{const k=spr(t,U+.08,1.5,7),b=.12*Math.sin(3.14*P(t,s(58)-.03,.3));T(g,{x:540,y:Y,s:Math.max(.01,k)*(1+b),r:(1-Math.min(1,k))*-50})});
 A.tx([[55,'Te'],[56,'ne'],[57,'basta']],540,225,150,{mode:'c'});A.tx([[58,'una.','i']],540,455,330,{mode:'c',col:BA})});
scena(V,99,'#000',[[V,540,900,1.05],[V+.4,540,900,1.0],[FINE,540,900,1.05]],A=>{A.tx([[59,'E'],[60,'tu,','i']],540,240,220);orbita(A,V,1);A.tx([[61,'quante'],[62,'ne'],[63,'usi']],540,1435,140,{});A.tx([[64,'ancora?','i']],540,1595,200,{col:'#ffd21f'})});
