// telefono grande con schermate vere, tocchi, riquadri che escono, titoli che si adattano. SUONI = eventi per l'audio
const SUONI=[],snd=(k,t,v)=>SUONI.push([k,+t.toFixed(3),v||0]),NOTTE='#0b1030';
// titolo su una riga: si restringe da solo se non ci sta. ws=[[indice|{t},testo,'i'?],...]
function ti(A,y,fs,ws,o={}){const g=A.tx(ws,o.x||540,y,fs,{mode:o.c?'c':'b',col:o.col,out:o.out}),w=g.offsetWidth,m=o.max||960;if(w>m)g.style.fontSize=fs*m/w+'px';if(o.c&&TM(ws[0][0])>.2)snd('sw',TM(ws[0][0])-.1);return g}
// K=[[t,img,scorri,[t0,t1,scorri2]?],...] ; o.y = bordo alto
function tel(A,K,o={}){const w=o.w||820,k=w/390,X=o.x||540,Y=o.y||655,h=844*k,i=o.in??A.q.a+.03,en=o.en||'b';
 const g=box(A,`width:${w+44}px;height:${h+44}px;margin:-22px 0 0 ${-w/2-22}px;border-radius:${w*.155}px;background:#15161c;box-shadow:0 0 0 4px #434657,0 44px 80px #0b0d2055`,`<div style="position:absolute;inset:22px;border-radius:${w*.128}px;overflow:hidden;background:#05070d">${K.map(c=>`<img src="${c[1]}" style="position:absolute;left:0;top:0;width:100%">`).join('')}</div>`),im=[...g.querySelectorAll('img')];
 const sc=t=>{let c=K[0];K.forEach(x=>{if(t>=x[0])c=x});const z=c[3];return z?L(c[2]||0,z[2],io(P(t,z[0],z[1]-z[0]))):c[2]||0};
 const pos=t=>{const u=1-spr(t,i,1.25,7);return{x:X+(en=='l'?-1:en=='r'?1:0)*u*1100,y:Y+(en=='b'?1:0)*u*1200,r:(o.r||0)+(en=='l'?-1:en=='r'?1:0)*u*9+.35*Math.sin(t*1.7),o:t<i?0:1}};
 A.fn(t=>{T(g,pos(t));K.forEach((c,n)=>{im[n].style.opacity=n?cl(P(t,c[0],.14)):1;im[n].style.transform=`translateY(${-sc(Math.max(t,c[0]))*k}px)`})});
 const p=(ax,ay,t)=>[X-w/2+ax*k,Y+(ay-sc(t))*k];wshS(i);
 K.slice(1).forEach(c=>snd('sw',c[0]));
 (o.an||[]).forEach(([a,x0,y0,x1,y1,col=GI,out=99])=>{const W_=(x1-x0)*k+26,H_=(y1-y0)*k+22,e=el(`<svg class="a" width="1" height="1" style="overflow:visible"><rect x="${-W_/2}" y="${-H_/2}" width="${W_}" height="${H_}" rx="${Math.min(H_/2,54)}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/></svg>`,A.q.id),r=e.querySelector('rect');snd('sw',a);A.fn(t=>{const q=p((x0+x1)/2,(y0+y1)/2,t);r.style.strokeDashoffset=100*(1-io(P(t,a,.38)));T(e,{x:q[0],y:q[1],s:1+.015*Math.sin(t*7),o:t<a||t>out?0:1})})});
 // dito: cerchio che arriva, preme e lascia un'onda
 (o.tap||[]).forEach(([a,ax,ay])=>{const c=box(A,'width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:#ffffffd9;border:8px solid #0a84ff;box-shadow:0 12px 26px #0006'),on=box(A,'width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:10px solid #0a84ff');snd('tap',a);A.fn(t=>{const q=p(ax,ay,Math.min(t,a)),u=ex(P(t,a-.42,.36)),v=P(t,a,.42);T(c,{x:q[0]+(1-u)*240,y:q[1]+(1-u)*420,s:1-.28*Math.sin(3.14*P(t,a-.05,.2)),o:t<a-.42?0:.95*(1-P(t,a+.2,.2))});T(on,{x:q[0],y:q[1],s:1+1.9*v,o:t<a||v>=1?0:1-v})})});
 g.p=p;return g}
const wshS=t=>snd('wsh',t);
// un riquadro esce dal telefono e si ingrandisce. g=telefono, c=ritaglio in punti
function fuori(A,g,img,[x0,y0,x1,y1],y,o={}){const w=o.w||960,k=w/(x1-x0),h=(y1-y0)*k,a=o.in,e=box(A,`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px;border-radius:${Math.min(h/2,(o.r||20)*k)}px;background:url(${img}) ${-x0*k}px ${-y0*k}px/${390*k}px auto;box-shadow:0 0 0 7px ${o.col||'#ffffff'},0 40px 80px #000a`);snd('pop',a);
 A.fn(t=>{if(t<a||t>(o.out||99)){e.style.opacity=0;return}const q=g.p((x0+x1)/2,(y0+y1)/2,a),u=spr(t,a,1.15,7.5),s0=(o.k0||2.1)/k;T(e,{x:L(q[0],o.x||540,u),y:L(q[1],y,u)+4*Math.sin(t*3),s:L(s0,1,u),r:(o.rot||0)*u,o:1})});return e}
// Theia seduta sul bordo del telefono
const siede=(A,K,o={})=>A.th(K,{x:o.x||880,y:(o.y||655)-14,s:o.s||.46,in:o.in??A.q.a+.25,lx:o.lx||(()=>-3)});
const spunta=(A,x,y,a,z,c,no)=>{snd(no?'no':'ok',a);return vu(A,x,y,a,z,c,no)};
const testo=(A,w,h,css,html,f)=>cb(A,w,h,css,html,f);
