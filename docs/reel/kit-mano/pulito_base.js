const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(t,a,d)=>cl((t-a)/d),L=(a,b,k)=>a+(b-a)*k,io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ex=x=>x>=1?1:1-Math.pow(2,-10*x),inn=x=>x*x*x,back=x=>x<=0?0:1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);
const el=(h,p='cam')=>{const d=document.createElement('div');d.innerHTML=h;const e=d.firstElementChild;$(p).appendChild(e);return e};
const T=(e,o)=>{const{x=0,y=0,s=1,r=0,o:op=1,b=0,sx=1}=o;e.style.display=op<=.004?'none':'';e.style.opacity=op;e.style.filter=b>.3?`blur(${b}px)`:'';e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${s*sx},${s})`};
const RED='#e5232b',LOGO='../kit/img/logo.png';
// parole che cadono con sfocatura; [a,b] = indici in W; it = indici in corsivo
const say=(p='ui')=>el('<div class="a t"></div>',p);
function words(e,t,a,b,o={}){const{x=540,y=1160,fs=74,col='#0c0d12',it=[],out=99,lab={},big=[]}=o,op=1-P(t,out,.14);if(t<W[a].s-.05||op<=0){T(e,{o:0});return}e.style.fontSize=fs+'px';e.style.color=col;
 e.innerHTML=W.slice(a,b+1).map((w,i)=>{const k=ex(P(t,w.s-.05,.32)),I=it.includes(a+i);return `<span class="w ${I?'it':''}" style="${I?'font-size:1.16em;':''}opacity:${k};transform:translateY(${(1-k)*46}px) rotate(${(1-k)*10}deg);filter:blur(${(1-k)*12}px)">${lab[a+i]??w.t}</span>`}).join('');T(e,{x:0,y:0});const c=e.children,wd=c[c.length-1].offsetLeft+c[c.length-1].offsetWidth-c[0].offsetLeft;if(wd>900)e.style.fontSize=fs*900/wd+'px';T(e,{x,y,o:op,s:1+(1-op)*-.06})}
const draw=(p,k)=>{p.setAttribute('pathLength',1);p.setAttribute('stroke-dasharray','1 2');p.setAttribute('stroke-dashoffset',1-cl(k));p.style.opacity=k>0?1:0};
const path=(d,c,w,p='cam')=>{const e=el(`<svg class="a" width="1" height="1"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`,p);return{e,p:e.firstElementChild}};

// screenshot alto e stretto; lift = ritaglio che si stacca e si ingrandisce
const SK=736/1170;
const shot=(n,p='cam')=>{const e=el(`<div class="a sh" style="background-image:url(../shots/${n}.png)"></div>`,p);e.n=n;return e};
const lift=(sh,[x,y,w,h],c)=>{const e=document.createElement('div');e.className='lf';e.style.cssText=`left:${x*SK}px;top:${y*SK}px;width:${w*SK}px;height:${h*SK}px;background-image:url(../shots/${sh.n}.png);background-size:${1170*SK}px auto;background-position:${-x*SK}px ${-y*SK}px;outline:5px solid ${c}`;sh.appendChild(e);return e};
const L2=(e,k,s=1.16,out=0)=>{const q=k<=0?0:back(k)*(1-out);e.style.display=k>0&&out<1?'':'none';e.style.transform=`scale(${1+(s-1)*q})`;e.style.opacity=cl(k*4)*(1-out)};
const dim=sh=>{const e=document.createElement('div');e.style.cssText='position:absolute;inset:0;border-radius:84px;background:#05060ccc;opacity:0';sh.appendChild(e);return e};
const logo=(p='ui')=>el(`<div class="a ic"><img src="${LOGO}"></div>`,p);
const cursor=()=>el('<svg class="a" width="1" height="1"><path d="M0 0 L0 74 L19 57 L32 88 L48 81 L35 51 L60 49 Z" fill="#0c0d12" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>','ui');
const E3=el(`<div class="a ic" style="box-shadow:0 0 160px #7a7dffaa;border:3px solid #ffffff30"><img src="${LOGO}"></div>`,'ui'),EN=el('<div class="a t" style="font-size:176px;color:#fff;font-weight:900">LifePilot</div>','ui'),EC=el('<div class="a t" style="font-size:118px;color:#fff">Entra nella <span class="it" style="font-size:1.12em">beta</span></div>','ui'),EB=el('<div class="a t" style="font-size:66px;color:#0b0d18"><span style="background:linear-gradient(90deg,#5fe3a1,#8fa2ff);padding:26px 60px;border-radius:60px">Link in bio</span></div>','ui');
function finale(t,a,c0,b0){const fin=t>=a-.04;$('gl').style.background=fin?`radial-gradient(48% 30% at ${50+14*Math.sin(t)}% 27%,#4b3dffb0,transparent),radial-gradient(44% 28% at ${70+10*Math.cos(t*.8)}% 62%,#00c2a88a,transparent),radial-gradient(44% 26% at 20% 88%,#a02bff70,transparent)`:'none';$('gl').style.opacity=fin?P(t,a-.04,.5):0;
 const k=P(t,a,.45),q=P(t,a+.16,.4),c=P(t,c0,.4),b=P(t,b0,.4);T(E3,{x:540,y:500+8*Math.sin(t*2),s:.3+.8*back(k),r:(1-ex(k))*-40,o:cl(k*4)});T(EN,{x:540,y:710+(1-ex(q))*70,o:ex(q),b:(1-ex(q))*14});T(EC,{x:540,y:970+(1-ex(c))*50,o:ex(c),b:(1-ex(c))*12});T(EB,{x:540,y:1200,s:(.6+.4*back(b))*(1+.012*Math.sin(t*8)),o:cl(b*3)});return fin}
