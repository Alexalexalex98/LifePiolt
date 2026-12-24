const B=s(9)-.12,C=s(12)-.08,D=s(17)-.12,E=s(22)-.1,F=s(27)-.12,G=s(30)-.1,H=s(34)-.14;
const F2=[['1f95a',0,.16],['1f95a',0,.4],['1f9c0',0,.84],['1f345',1,.2],['1f951',1,.72],['1f357',2,.3],['1f96c',2,.76]];
// GANCIO: apri, chiudi, riapri: dentro è sempre uguale
scena(0,B,'#0a84ff',[[0,540,900,1.0],[s(6),540,900,1.02],[B,540,900,1.05]],A=>{const O=[[-.05,1],[.62,0],[1.02,1],[1.5,0],[s(6)+.06,1]],dr=t=>{let v=0;O.forEach(([a,k])=>{v=L(v,k,ex(P(t,a,.26)))});return v};
 frigo(A,{w:640,items:F2.map(([c,r,x],i)=>[c,r,x,{f:t=>{let q=0;O.forEach(([a,k])=>{if(k&&t>a)q=Math.exp(-6*(t-a))*Math.sin((t-a)*26)});return{r:q*12,y:-Math.abs(q)*10}}}]),door:dr,lato:1,f:t=>{let q=0;O.forEach(([a,k])=>{if(!k&&t>a+.1)q=Math.exp(-9*(t-a-.1))*Math.sin((t-a-.1)*40)});return{x:570+q*14,y:1190,r:q*1.4}}});
 A.tx([[{t:-1},'Non'],[{t:-1},'sai'],[{t:-1},'mai']],540,225,170,{col:'#fff'});A.tx([[{t:-1},'cosa'],[{t:-1},'cucinare?','i']],540,400,140,{col:GI});
 A.tx([[{t:s(7)},'?']],880,860,330,{mode:'c',col:GI,r:14});A.tx([[{t:s(7)+.14},'?']],250,1500,260,{mode:'c',col:GI,r:-12})});
app(B,C,9);
// ci pensa per te
scena(C,D,'#fff',[[C,540,900,1.1],[C+.3,540,900,1.0],[D,540,900,1.05]],A=>{A.tx([[12,'ci'],[13,'ci'],[14,'pensa']].slice(1),540,250,180,{});A.tx([[15,'per'],[16,'te.','i']],540,450,240,{mode:'c',col:VI});
 A.th([[C,'open'],[s(16),'happy']],{x:540,y:1640,s:1.5,in:C+.02,lx:t=>6*Math.sin((t-C)*7)});
 [['1f35d',200,900],['1f957',400,730],['1f372',680,730],['1f958',880,900]].forEach(([c,x,y],i)=>A.em(c,x,y+40,220,{in:s(14)-.05+i*.12,mv:t=>[0,14*Math.sin(t*4+i),1,0]}))});
// guardo cosa hai in frigo
scena(D,E,'#fff',[[D,540,900,1.0],[E,540,900,1.05]],A=>{const Z=F2.map((v,i)=>D+.2+i*.13);frigo(A,{w:600,x:540,y:1130,items:F2.map(([c,r,x],i)=>[c,r,x,{f:t=>({s:1+.3*Math.exp(-6*Math.max(0,t-Z[i]))*(t>Z[i])})}])});
 const l=box(A,'width:300px;height:300px;margin:-135px 0 0 -135px',`<img src="${IM('1f50d')}" style="width:100%">`),pt=F2.map(([c,r,x])=>[540+600*(.12+.76*x)-300,1130+972*[.265,.5,.735,.955][r]-486-60]);A.fn(t=>{let x=1200,y=700;pt.forEach((p,i)=>{const k=io(P(t,Z[i]-.12,.13));x=L(x,p[0],k);y=L(y,p[1],k)});T(l,{x:x+40,y:y+40,r:4*Math.sin(t*8)})});
 A.tx([[17,'Guardo'],[18,'cosa']],540,220,150,{mode:'c'});A.tx([[19,'hai'],[20,'in'],[21,'frigo','i']],540,395,175,{mode:'c',col:AZ});A.th([[D,'open'],[s(21),'happy']],{x:890,y:1750,s:.78,in:D+.02,lx:()=>-6})});
// ti propongo i piatti: schermata vera
scena(E,F,'#fff',[[E,540,900,1.05],[E+.3,540,900,1.0],[F,540,900,1.05]],A=>{const g=box(A,'width:900px;height:905px;margin:-452px 0 0 -450px;border-radius:60px;overflow:hidden;background:#05070d',`<img src="d2.png" style="position:absolute;left:-14px;top:0;width:928px">`),im=g.firstElementChild;A.fn(t=>{const k=spr(t,E+.02,1.4,8);T(g,{x:540,y:1090+(1-k)*900,r:(1-Math.min(1,k))*8});im.style.top=-10+'px'});
 A.tx([[22,'e'],[23,'ti'],[24,'propongo']],540,215,140,{mode:'c'});A.tx([[25,'i'],[26,'piatti','i']],540,395,230,{mode:'c',col:RO});
 ['1f35e','1f345','1f95a','1f357','1f951','1f9c0'].forEach((c,i)=>A.em(c,890,706+i*147,132,{in:E+.3+i*.12}))});
// con la ricetta
scena(F,G,'#fff',[[F,540,900,1.12],[F+.3,540,900,1.0],[G,540,900,1.04]],A=>{A.card('e1.png',[14,188,376,656],540,1110,960,{in:F-1,r:22});A.tx([[27,'con'],[28,'la']],540,215,150,{});A.tx([[29,'ricetta','i']],540,385,225,{mode:'c',col:AZ});A.th([[F,'open'],[s(29),'happy']],{x:900,y:1840,s:.66,in:F+.05})});
// e le quantità: zoom sui grammi
scena(G,H,'#fff',[[G,540,900,1.04],[H,540,900,1.05]],A=>{A.card('e1.png',[14,188,376,656],540,1110,960,{in:G-1,r:22});const k=960/362,Y=y=>1110+(y-422)*k;
 [312,361,406,445].forEach((y,i)=>{const g=el('<svg class="a" width="1" height="1" style="overflow:visible"><ellipse rx="86" ry="46" fill="none" stroke="#ffd21f" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="1 2"/></svg>',A.q.id),p=g.firstElementChild;A.fn(t=>{const u=P(t,s(32)-.08+i*.13,.22);T(g,{x:540+(338-195)*k,y:Y(y),r:-6,o:u>0?1:0});p.setAttribute('stroke-dashoffset',1-u)})});
 A.tx([[30,'e'],[31,'le'],[32,'quantità']],540,215,145,{});A.tx([[33,'giuste!','i']],540,385,225,{mode:'c',col:VE})});
commenti(H,[[H,540,900,1.0],[s(45),540,900,1.03],[99,540,900,1.03]],{in:s(38)-.05,da:s(40),testo:'Uova, pomodori e…',v:9,y:1290,build:A=>{A.tx([[34,'Facciamo'],[35,'un']],540,250,150,{out:s(37)-.1});A.tx([[36,'gioco!','i']],540,440,240,{mode:'c',col:VI,out:s(37)-.1});
 A.tx([[37,'Scrivi'],[40,'tre'],[41,'cose']],540,220,135,{out:s(46)-.08});A.tx([[42,'che'],[43,'hai'],[44,'in'],[45,'frigo','i']],540,390,145,{mode:'c',col:AZ,out:s(46)-.08});
 A.tx([[46,'Chi'],[47,'ti'],[48,'inventa']],540,220,150,{});A.tx([[49,'il'],[50,'piatto?','i']],540,400,220,{mode:'c',col:RO});
 [['1f95a',210],['1f345',540],['?',870]].forEach(([c,x],i)=>{const a=s(40)-.1+i*.32,b=box(A,'width:270px;height:270px;margin:-135px 0 0 -135px',`<div style="height:270px;border-radius:70px;background:#f3f4f8;border:8px dashed #c4c9d8;display:grid;place-items:center;font-weight:800;font-size:190px;color:${VI}">${c=='?'?'<span>?</span>':''}</div>`);A.fn(t=>{const k=spr(t,H+.55+i*.1,1.6,8);T(b,{x,y:730,s:Math.max(.001,k)*(i==2?1+.05*Math.sin(t*7):1),o:t<H+.55+i*.1?0:1});if(i==2)b.querySelector('span').style.opacity=cl(P(t,a,.2))});if(c!='?')A.em(c,x,730,200,{in:a})});
 A.th([[H,'happy'],[s(37),'open'],[s(50),'happy']],{x:220,y:1700,s:.95,in:H+.05,lx:()=>5})}});
