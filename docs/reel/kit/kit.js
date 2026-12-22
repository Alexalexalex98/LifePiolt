const $=i=>document.getElementById(i),cam=$('cam');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(t,a,d)=>cl((t-a)/d),lerp=(a,b,k)=>a+(b-a)*k;
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ex=x=>x>=1?1:1-Math.pow(2,-10*x),inn=x=>x*x*x;
const back=x=>x<=0?0:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
const el=(h,p=cam)=>{const d=document.createElement('div');d.innerHTML=h;const e=d.firstElementChild;p.appendChild(e);return e};
const T=(e,o)=>{const{x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0,o:op=1,b=0}=o;e.style.display=op<=.003?'none':'';e.style.opacity=op;e.style.filter=b>.3?`blur(${b}px)`:'';e.style.transform=`translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`};
const G='#5fe3a1',R='#ff7d7d',Y='#ffb52e',B='#8fa2ff';
// sfondo
const bl=[0,1,2].map(()=>el('<div class="blob"></div>',$('bg')));
let pal=[];
function bg(t){let i=pal.findLastIndex(p=>t>=p[0]);const c=pal[Math.max(i,0)];bl.forEach((e,j)=>{e.style.background=`radial-gradient(circle,${c[j+1]}aa,${c[j+1]}33 38%,transparent 68%)`;T(e,{x:540+430*Math.sin(t*.7+j*2.2),y:[420,1050,1650][j]+230*Math.cos(t*.6+j*1.7),s:1+.12*Math.sin(t*2+j),o:.75})})}
const rnd=i=>{const x=Math.sin(i*127.1+3)*43758.5;return x-Math.floor(x)};
let bursts=[];
function fx(t){const c=$('cv').getContext('2d');c.clearRect(0,0,1080,1920);
 for(let i=0;i<70;i++){const s=.3+rnd(i)*1.2,y=(rnd(i+99)*1920-t*60*s+9600)%1920;c.globalAlpha=.12+.3*rnd(i+7);c.fillStyle='#fff';c.beginPath();c.arc(rnd(i+33)*1080,y,1.2+2.4*s,0,7);c.fill()}
 for(const[a,x,y,col]of bursts){const k=(t-a)/.9;if(k<0||k>1)continue;const e=ex(k);c.strokeStyle=col;c.globalAlpha=(1-k)*.8;c.lineWidth=16*(1-k);c.beginPath();c.arc(x,y,120+640*e,0,7);c.stroke();
  for(let i=0;i<46;i++){const an=rnd(i)*6.283,r=(240+620*rnd(i+50))*e;c.fillStyle=i%3?col:'#fff';c.globalAlpha=1-k;c.beginPath();c.arc(x+Math.cos(an)*r,y+Math.sin(an)*r+160*k*k,11*(1-k)*(.4+rnd(i+5)),0,7);c.fill()}}c.globalAlpha=1}

const ph=n=>el(`<div class="a ph"><i style="background-image:url(${n})"></i></div>`);
const chf=(v,d=0)=>v.toLocaleString('de-CH',{minimumFractionDigits:d,maximumFractionDigits:d});
let caps=[];const mkCaps=(from,to,max=17)=>{let g=[];W.filter(w=>w.s>=from-.01&&w.s<to).forEach((w,i,A)=>{g.push(w);const l=g.map(x=>x.t).join(' ').length,nx=A[i+1];if(!nx||l+nx.t.length>max||/[.?!]$/.test(w.t)||(/[,:]$/.test(w.t)&&l>9)){caps.push(g);g=[]}})};
function cap(t,to,y=1370){const e=$('cap');const g=caps[caps.findLastIndex(g=>t>=g[0].s-.04)];if(!g||t>to||t>g.at(-1).e+.9){e.innerHTML='';return}
 T(e,{y});e.style.fontSize='92px';e.innerHTML=g.map(w=>{const k=P(t,w.s-.04,.2),on=t>=w.s-.04,cur=on&&t<w.e+.06;return `<span class="w" style="opacity:${on?1:0};transform:translateY(${(1-ex(k))*50}px) scale(${.6+.4*back(k)}) rotate(${(1-k)*-6}deg);color:${cur?'#ffe066':'#fff'};text-shadow:0 8px 34px #000,0 0 6px #000">${w.t}</span>`}).join('')}
const shake=(t,L)=>{let s=0;for(const[a,m]of L){const k=t-a;if(k>=0&&k<.45)s+=m*(1-k/.45)}T(cam,{x:s*Math.sin(t*95),y:s*Math.cos(t*83)})};
const flash=(t,L)=>{let f=0;for(const a of L){const k=t-a;if(k>=0&&k<.22)f=Math.max(f,.3*(1-k/.22))}$('flash').style.opacity=f};
const logo=el('<div class="a" style="width:360px;height:360px;margin:-180px 0 0 -180px;border-radius:96px;background:linear-gradient(145deg,#1b1f38,#05060c);border:3px solid #ffffff33;display:grid;place-items:center;box-shadow:0 0 140px #7a7dff99"><img src="../kit/img/logo.png" style="width:310px;height:310px;object-fit:contain"></div>');
const nm=el('<div class="a big" style="width:1080px;margin-left:-540px;font-size:176px">LifePilot</div>');
const cta=el('<div class="a big" style="width:820px;margin-left:-410px;font-size:70px;background:linear-gradient(90deg,#5fe3a1,#8fa2ff);color:#0b0d18;border-radius:80px;padding:40px 0">Beta · pochi posti</div>');
const bio=el('<div class="a big" style="width:1080px;margin-left:-540px;font-size:84px">Link in bio</div>');
function ending(t,a,cA,bA){const k=P(t,a,.5),q=P(t,a+.2,.45),c=P(t,cA,.45),b=P(t,bA,.4);T(logo,{x:540,y:520+10*Math.sin(t*2),s:.2+.8*back(k),ry:(1-ex(k))*180+10*Math.sin(t*1.6),o:cl(k*4)});T(nm,{x:540,y:750+(1-ex(q))*100,s:.7+.3*back(q),o:q});T(cta,{x:540,y:1040,s:(.6+.4*back(c))*(1+.02*Math.sin(t*8)),o:cl(c*3)});T(bio,{x:540,y:1240+10*Math.sin(t*8),s:.6+.4*back(b),o:cl(b*3)})}
