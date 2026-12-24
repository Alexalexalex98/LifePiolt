const B=s(8)-.12,C=s(11)-.08,D=s(16)-.12,E=s(21)-.12,F=s(25)-.1,G=s(33)-.12,H=s(38)-.14;
const GA=['1f355','1f436','1f3d6-fe0f','1f697','1f957','1f3ae','1f381','1f3cb-fe0f','1f373','1f334','1f32e','1f3e0','1f36a','1f3c3','2708-fe0f','1f4d6'],CO=['#ffe0d6','#d8ecff','#fff0bf','#dcf6dd','#ece0ff','#ffd9e8'];
const foglio=(A,w,f,ex_='')=>cb(A,w,w*629/1100,'',`<div style="position:absolute;inset:0;border-radius:${w*.035}px;overflow:hidden;background:#fff;box-shadow:0 30px 56px #0b0d2038">${dentro('turni.png')}${ex_}</div>`,f);
// GANCIO: la galleria scorre all'infinito e la foto non si trova
scena(0,B,'#0b0b10',[[0,540,900,1.0],[B,540,900,1.05]],A=>{const n=72,g=box(A,'width:1080px;height:100px',[...Array(n)].map((_,i)=>`<div style="position:absolute;left:${(i%4)*270+6}px;top:${Math.floor(i/4)*270+6}px;width:258px;height:258px;border-radius:30px;background:${CO[(i*5)%6]};display:grid;place-items:center"><img src="${IM(GA[(i*7)%16])}" style="width:165px"></div>`).join(''));
 A.fn(t=>{const y=t<1.45?-2300*io(P(t,-.1,1.55)):-2300+1500*io(P(t,1.45,.9));T(g,{x:0,y:330+y});g.style.filter=`blur(${t>.25&&t<1.1||t>1.65&&t<2.1?5:0}px)`});
 box(A,'left:-100px;top:-200px;width:1300px;height:800px;background:#0b0b10');
 const l=box(A,'width:430px;height:430px;margin:-215px 0 0 -215px',`<img src="${IM('1f50d')}" style="width:430px">`);A.fn(t=>T(l,{x:540+230*Math.sin(t*4.4+.6),y:1150+150*Math.cos(t*3.4),r:10*Math.sin(t*4)}));
 A.tx([[{t:-1},'Cerchi'],[{t:-1},'sempre']],540,195,135,{});A.tx([[{t:-1},'la'],[{t:-1},'foto'],[{t:-1},'dei']],540,335,135,{});A.tx([[{t:-1},'turni?','i']],540,500,215,{col:GI})});
app(B,C,8);
// li legge per te
scena(C,D,'#fff',[[C,540,900,1.0],[D,540,900,1.05]],A=>{const g=foglio(A,930,t=>({x:540,y:1050,s:Math.max(.001,spr(t,C+.02,1.5,8)),r:-2+1.2*Math.sin(t*4)}),`<div class="ba" style="position:absolute;top:0;bottom:0;width:26px;background:${VE};box-shadow:0 0 60px 30px ${VE}66"></div>`),b=g.querySelector('.ba');A.fn(t=>b.style.left=L(-30,1000,io(P(t,C+.25,D-C-.4)))+'px');
 A.tx([[11,'che'],[12,'li']],540,215,150,{});A.tx([[13,'legge'],[14,'per'],[15,'te','i']],540,400,170,{mode:'c',col:VE});A.th([[C,'open'],[s(15),'happy']],{x:540,y:1640,s:1.15,in:C+.05,lx:t=>7*Math.sin((t-C)*3)})});
// la foto va in chat
scena(D,E,AZ,[[D,540,900,1.0],[E,540,900,1.05]],A=>{const go=s(19)+.02;A.tx([[16,'Mandami'],[17,'la'],[18,'foto']],540,215,135,{mode:'c'});A.tx([[19,'in'],[20,'chat','i']],540,400,210,{mode:'c',col:GI});
 cb(A,900,820,'','<div style="height:820px;border-radius:80px;background:#fff;box-shadow:0 30px 60px #0004"></div>',t=>({x:540,y:1130+(1-spr(t,D+.02,1.4,8))*900}));
 foglio(A,820,t=>{const u=io(P(t,go,.38));return{x:L(540,610,u),y:L(1130+(1-spr(t,D+.12,1.4,8))*900,980,u),s:L(1,.72,u),r:L(-3,0,u)}});
 cb(A,560,130,'','<div style="height:130px;border-radius:60px 60px 18px 60px;background:#0a84ff;color:#fff;font-weight:600;font-size:52px;letter-spacing:-.035em;display:grid;place-items:center">Ecco i miei turni</div>',t=>su(t,go+.3,625,1270));
 cb(A,200,120,'','<div class="pu" style="height:120px;border-radius:60px 60px 60px 18px;background:#e8ebf4;display:flex;align-items:center;justify-content:center;gap:16px"><i style="width:26px;height:26px;border-radius:50%;background:#8b90a4"></i><i style="width:26px;height:26px;border-radius:50%;background:#8b90a4"></i><i style="width:26px;height:26px;border-radius:50%;background:#8b90a4"></i></div>',t=>su(t,go+.55,270,1440));A.th([[D,'open'],[go+.4,'happy']],{x:190,y:1720,s:.9,in:D+.05})});
// leggo giorni e orari: risposta vera
scena(E,F,'#fff',[[E,540,900,1.0],[F,540,900,1.05]],A=>{const c=[60,352,376,544];A.tx([[21,'leggo']],540,195,130,{});A.tx([[22,'giorni','i'],[23,'e'],[24,'orari','i']],540,370,165,{mode:'c',col:AZ});A.card('p1.png',c,540,970,920,{in:E+.03,r:18});
 anello(A,c,540,970,920,[72,368,281,388],s(22)-.05,GI);anello(A,c,540,970,920,[166,399,257,421],s(24)-.05,GI);A.th([[E,'open'],[s(24),'happy']],{x:540,y:1720,s:1.1,in:E+.05,lx:t=>-6})});
// se mi dici si', li salvo io
scena(F,G,VI,[[F,540,900,1.0],[G,540,900,1.05]],A=>{const ck=s(29)+.02,c=[60,540,376,642],k=920/316,bx=540-460+(121-60)*k,by=900-(102*k)/2+(609-540)*k;A.tx([[26,'se'],[27,'mi'],[28,'dici']],540,205,140,{});A.tx([[29,'sì,','i']],540,410,270,{mode:'c',col:GI});
 A.card('p1.png',c,540,900,920,{in:F+.03,r:18});A.cur([[F+.2,930,1500],[F+.3,bx+10,by+6,.55]],[ck],{out:ck+.6});A.card('p2.png',[62,531,318,642],540,1270,860,{in:s(30)-.02,r:20});
 A.tx([[30,'li'],[31,'salvo'],[32,'io!','i']],470,1590,150,{mode:'c'});A.th([[F,'open'],[ck,'happy']],{x:930,y:1790,s:.62,in:F+.05})});
// vedi subito quando lavori
scena(G,H,'#fff',[[G,540,900,1.0],[H,540,900,1.05]],A=>{const c=[16,108,374,436];A.tx([[33,'Così'],[34,'vedi'],[35,'subito']],540,215,130,{});A.tx([[36,'quando'],[37,'lavori','i']],540,390,155,{mode:'c',col:RO});A.card('p3.png',c,540,1010,920,{in:G+.03,r:20});
 A.th([[G,'open'],[s(37),'happy']],{x:540,y:1770,s:1,in:G+.05})});
commenti(H,[[H,540,900,1.0],[99,540,900,1.03]],{in:s(40)-.05,da:s(44)+.1,testo:'La notte, sempre',v:17,y:1290,build:A=>{A.tx([[38,'Tu'],[{t:s(38)+.2},'quando'],[{t:s(38)+.35},'lavori?','i']],540,225,114,{});
 [[41,'1f305','mattina',GI,212],[42,'1f3d9','sera','#ff8a3d',540],[44,'1f319','notte',VI,868]].forEach(([i,c,n,col,x],j)=>cb(A,300,470,'',`<div style="height:470px;border-radius:70px;background:${col};text-align:center;color:${j?'#fff':'#0b0b10'};font-weight:700;font-size:66px;letter-spacing:-.05em;padding-top:46px;box-shadow:0 22px 40px ${col}66"><img src="${IM(j==0?'2600-fe0f':j==1?'1f305':'1f319')}" style="width:220px;display:block;margin:0 auto 24px">${n}</div>`,t=>su(t,s(i)-.08,x,640,{r:(j-1)*3+2*Math.sin(t*3+j)})));A.th([[H,'open'],[s(44),'happy']],{x:220,y:1700,s:.95,in:H+.05,lx:()=>5})}});
