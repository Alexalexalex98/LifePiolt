import * as THREE from 'three';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import s2 from './s2.png';import s4 from './s4.png';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),R=Math.PI/180;
const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(1080,1920);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NoToneMapping;
const S=new THREE.Scene();S.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.5;
const C=new THREE.PerspectiveCamera(30,9/16,.1,200);
const sun=new THREE.DirectionalLight(0xfff4e4,1.35);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.radius=7;sun.shadow.blurSamples=20;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-9,near:.1,far:60});S.add(sun,sun.target);
const rim=new THREE.DirectionalLight(0x8d7bff,1.1);rim.position.set(-8,3,-4);S.add(rim);
const M=(color,o={})=>new THREE.MeshPhysicalMaterial({color,roughness:.55,metalness:0,...o});
const mesh=(g,m,p,sh=1)=>{const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=!!sh;p&&p.add(x);return x};
const grp=p=>{const g=new THREE.Group();(p||S).add(g);return g};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const box=(w,h,d,rr,m,p)=>mesh(new RoundedBoxGeometry(w,h,d,5,rr),m,p);
const rr=(w,h,q)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+q,y);s.lineTo(x+w-q,y);s.quadraticCurveTo(x+w,y,x+w,y+q);s.lineTo(x+w,y+h-q);s.quadraticCurveTo(x+w,y+h,x+w-q,y+h);s.lineTo(x+q,y+h);s.quadraticCurveTo(x,y+h,x,y+h-q);s.lineTo(x,y+q);s.quadraticCurveTo(x,y,x+q,y);return s};
// piano arrotondato con UV su una porzione [u0,v0,u1,v1] di texture (v dall'alto)
const card=(w,h,q,m,p,[u0,v0,u1,v1]=[0,0,1,1])=>{const g=new THREE.ShapeGeometry(rr(w,h,q),10),P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,u0+(P.getX(i)/w+.5)*(u1-u0),1-(v0+(.5-P.getY(i)/h)*(v1-v0)));return mesh(g,m,p,0)};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(t,a,d)=>cl((t-a)/d),L=(a,b,k)=>a+(b-a)*k,io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ex=x=>x>=1?1:1-Math.pow(2,-10*x),inn=x=>x*x*x;
const spr=(t,a,f=2.2,d=5)=>t<a?0:1-Math.exp(-d*(t-a))*Math.cos((t-a)*f*6.283);// molla
// ---- moneta-ora
const face=(bg,fg)=>cv(512,512,(c,w)=>{const g=c.createRadialGradient(180,150,20,256,256,330);g.addColorStop(0,'#fff3c4');g.addColorStop(.35,bg);g.addColorStop(1,bg);c.fillStyle=g;c.fillRect(0,0,w,w);c.translate(256,256);c.strokeStyle=fg;c.lineWidth=14;c.beginPath();c.arc(0,0,216,0,7);c.stroke();c.lineCap='round';for(let i=0;i<12;i++){c.save();c.rotate(i*30*R);c.lineWidth=i%3?12:22;c.beginPath();c.moveTo(0,-182);c.lineTo(0,i%3?-160:-144);c.stroke();c.restore()}c.lineWidth=26;c.beginPath();c.moveTo(0,-112);c.lineTo(0,0);c.lineTo(76,48);c.stroke();c.fillStyle=fg;c.beginPath();c.arc(0,0,22,0,7);c.fill()});
const gF=face('#ffc21f','#7a4300'),oF=face('#ff7a3d','#5a1500');
const coinG=new THREE.CylinderGeometry(.5,.5,.13,64);const mk=(f,col)=>{const m=new THREE.MeshPhysicalMaterial({map:f,metalness:.25,roughness:.28,clearcoat:.8,clearcoatRoughness:.2});return[new THREE.MeshPhysicalMaterial({color:col,metalness:.2,roughness:.3,emissive:col,emissiveIntensity:.12}),m,m]};
const GM=mk(gF,0xffb400),OM=mk(oF,0xff6a2b);
const coin=(p,o)=>{const g=grp(p);const x=mesh(coinG,o?OM:GM,g);x.rotation.x=Math.PI/2;g.c=x;return g};
// ---- cedolino
const PW=1000,PH=2300,rows=[['Retribuzione ordinaria','176,00','2.464,00'],0,1,['Contributi previdenziali','','- 226,44'],0,['Imposta netta','','- 359,56'],1,0,1,0,1];
const RY=740;const paperT=cv(PW,PH,c=>{c.fillStyle='#fffefb';c.fillRect(0,0,PW,PH);c.fillStyle='#16172a';c.font='800 86px Inter';c.fillText('BUSTA PAGA',70,170);c.font='600 42px Inter';c.fillStyle='#6d7090';c.fillText('Ottobre 2026',74,240);c.fillStyle='#5b48ff';c.beginPath();c.roundRect(770,96,160,150,34);c.fill();c.fillStyle='#fff';c.font='800 96px Inter';c.textAlign='center';c.fillText('€',850,206);c.textAlign='left';
 for(let i=0;i<3;i++){c.fillStyle='#e6e7f1';c.beginPath();c.roundRect(74,300+i*46,[520,680,430][i],20,10);c.fill()}
 c.fillStyle='#16172a';c.fillRect(70,490,860,5);c.font='700 36px Inter';c.fillStyle='#8a8da8';c.fillText('Voce',74,556);c.textAlign='right';c.fillText('Ore',640,556);c.fillText('Euro',926,556);c.textAlign='left';
 let y=RY-90;rows.forEach((q,i)=>{const h=q&&q!==1?150:104;if(q&&q!==1){c.fillStyle='#16172a';c.font=(i?'600':'700')+' 42px Inter';const a=q[0].split(' ');c.fillText(a[0],74,y+66);c.fillText(a.slice(1).join(' '),74,y+116);c.textAlign='right';c.font='800 '+(i?48:62)+'px Inter';c.fillText(q[1],640,y+98);c.font='700 48px Inter';c.fillText(q[2],926,y+96);c.textAlign='left'}else{c.fillStyle='#e9eaf3';c.beginPath();c.roundRect(74,y+40,300+((i*97)%190),22,11);c.roundRect(540,y+40,100,22,11);c.roundRect(770,y+40,156,22,11);c.fill()}y+=h;c.fillStyle='#e3e4ee';c.fillRect(70,y,860,3)});
 c.fillStyle='#16172a';c.beginPath();c.roundRect(70,y+70,860,190,36);c.fill();c.fillStyle='#fff';c.font='600 46px Inter';c.fillText('Netto',120,y+184);c.font='800 84px Inter';c.textAlign='right';c.fillText('1.878,00 €',884,y+194)});
const SEG=150;function mkPaper(p,W){const H=W*PH/PW,g=new THREE.PlaneGeometry(W,H,8,SEG);const m=mesh(g,M(0xffffff,{map:paperT,side:THREE.DoubleSide,roughness:.8}),p);const x0=g.attributes.position.array.slice();
 m.roll=(u,wave=0,t=0,kz=1)=>{const A=g.attributes.position;for(let i=0;i<A.count;i++){const X=x0[i*3],s=H/2-x0[i*3+1],U=u*H;let y,z;if(s<=U){y=-s;z=wave*Math.sin(s*1.1+t*3)*.09*s/H*4}else{const q=s-U,R0=.34,th=q/R0*(1+q*.02),rad=R0*(1-q/(H*1.9));y=-U-rad*Math.sin(th);z=R0-rad*Math.cos(th)+wave*Math.sin(U*1.1+t*3)*.09*U/H*4}A.setXYZ(i,X,y,z*kz)}A.needsUpdate=true;g.computeVertexNormals()};m.H=H;return m}
// ---- busta
function mkEnv(p){const g=grp(p),W=5,H=3.35,m=M(0xfff1dc,{roughness:.62}),md=M(0xeedcc0,{roughness:.62}),li=M(0x5b48ff,{roughness:.5});
 const ext=(pts,m,d=.03)=>{const s=new THREE.Shape();pts.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));return mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.02,bevelThickness:.015,bevelSegments:3}),m,g)};
 const w=W/2,h=H/2;ext([[-w,-h],[w,-h],[w,h],[-w,h]],m).position.z=-.1;const lin=ext([[-w+.06,-h+.06],[w-.06,-h+.06],[w-.06,h-.03],[-w+.06,h-.03]],li,.005);lin.position.z=-.055;
 const sl=ext([[-w,-h],[-w,h],[0,-.15]],md);sl.position.z=.09;const sr=ext([[w,-h],[w,h],[0,-.15]],md);sr.position.z=.09;const bt=ext([[-w,-h],[w,-h],[0,-.05]],m);bt.position.z=.14;
 g.flap=grp(g);g.flap.position.set(0,h,.1);const fs=new THREE.Shape();fs.moveTo(-w,0);fs.lineTo(w,0);fs.lineTo(.25,-1.95);fs.quadraticCurveTo(0,-2.12,-.25,-1.95);const fo=mesh(new THREE.ExtrudeGeometry(fs,{depth:.03,bevelEnabled:true,bevelSize:.02,bevelThickness:.015,bevelSegments:3}),[m,m],g.flap);fo.position.z=.09;const fi=mesh(new THREE.ShapeGeometry(fs),M(0x5b48ff,{side:THREE.BackSide}),g.flap);fi.position.z=.07;fi.scale.set(.96,.96,1);
 g.seal=coin(g.flap);g.seal.scale.setScalar(1.5);g.seal.position.set(0,-1.72,.22);return g}
const env=mkEnv();const paper=mkPaper(S,3.9);
// nomi delle 14 ore che volano
const fly=[...Array(22)].map((_,i)=>coin(S,i%5==2));
// ---- lente
const lens=grp();{const ri=mesh(new THREE.TorusGeometry(1.32,.13,24,90),M(0x2a2160,{metalness:.7,roughness:.22,clearcoat:1}),lens);const ha=mesh(new THREE.CapsuleGeometry(.17,1.5,10,24),M(0xff7a3d,{roughness:.3,clearcoat:1}),lens);ha.position.set(1.62,-1.62,0);ha.rotation.z=45*R;}
const lg=new THREE.CircleGeometry(1.3,80),lm=new THREE.MeshBasicMaterial({map:paperT});const glass=mesh(lg,lm,lens,0);glass.position.z=-.02;
const shT=cv(256,256,c=>{const g=c.createLinearGradient(40,20,200,240);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.28,'rgba(255,255,255,.05)');g.addColorStop(.8,'rgba(120,100,255,0)');g.addColorStop(1,'rgba(120,100,255,.3)');c.fillStyle=g;c.fillRect(0,0,256,256)});const shine=mesh(new THREE.CircleGeometry(1.3,80),new THREE.MeshBasicMaterial({map:shT,transparent:true}),lens,0);shine.position.z=.03;
const hiM=new THREE.MeshBasicMaterial({color:0xffd21f,transparent:true,opacity:.95,blending:THREE.MultiplyBlending,premultipliedAlpha:true});const hi=mesh(new THREE.PlaneGeometry(1,1),hiM,S,0);
// ---- calendario
const cal=grp();const base=box(7.1,.4,6.1,.18,M(0xffffff,{roughness:.4}),cal);base.position.y=-.2;
const days=[];const LONG=[8,14,23];const top=(n,col,bg)=>cv(128,128,c=>{c.fillStyle=bg;c.fillRect(0,0,128,128);c.fillStyle=col;c.font='800 62px Inter';c.textAlign='center';c.fillText(n,64,87)});
for(let d=1;d<=31;d++){const w=(d+2)%7,k=Math.floor((d+2)/7),we=w>4,lo=LONG.includes(d);const g=grp(cal);g.position.set((w-3)*.95,0,(k-2)*1.12);const mat=M(we?0xe4e5f2:0x6a58ff,{roughness:.35,clearcoat:.5}),b=box(.8,1,.9,.1,mat,g);const lab=mesh(new THREE.PlaneGeometry(.58,.58),new THREE.MeshBasicMaterial({map:top(d,we?'#a9abc4':'#fff',we?'#e9eaf5':'#7261ff'),transparent:true}),g,0);lab.rotation.x=-Math.PI/2;const x=lo?box(.8,1,.9,.1,M(0xff7a3d,{roughness:.3,clearcoat:.7}),g):null;days.push({d,g,b,lab,x,we,lo,w,k})}
const labX=LONG.map(d=>{const m=mesh(new THREE.PlaneGeometry(.66,.66),new THREE.MeshBasicMaterial({map:top('+2','#fff','#ff7a3d')}),S,0);m.rotation.x=-Math.PI/2;return m});
// ---- bilancia
const bil=grp();const met=M(0x2a2160,{metalness:.65,roughness:.25,clearcoat:1}),gold=M(0xffb71f,{metalness:.25,roughness:.3,clearcoat:.8,emissive:0x6a3a00,emissiveIntensity:.35});
{const b=mesh(new THREE.CylinderGeometry(1.25,1.45,.3,80),met,bil);b.position.y=-3.05;const p=mesh(new THREE.CylinderGeometry(.13,.2,5.2,40),met,bil);p.position.y=-.4;const k=mesh(new THREE.SphereGeometry(.3,40,30),gold,bil);k.position.y=2.25}
const beam=grp(bil);beam.position.y=2.15;{const b=mesh(new THREE.CapsuleGeometry(.1,4.3,10,24),gold,beam);b.rotation.z=Math.PI/2}
const pans=[-1,1].map(sd=>{const g=grp(bil);const pl=mesh(new THREE.CylinderGeometry(1.12,.8,.2,80),gold,g);pl.position.y=-2.75;for(let i=0;i<3;i++){const a=(i*120+30)*R,x=Math.cos(a)*1.02,z=Math.sin(a)*1.02,l=Math.hypot(1.02,2.65),c=mesh(new THREE.CylinderGeometry(.018,.018,l,8),met,g);c.position.set(x/2,-1.33,z/2);c.quaternion.setFromUnitVectors(V(0,1,0),V(x,-2.65,z).normalize())}g.sd=sd;return g});
const envS=mkEnv(pans[0]);envS.scale.setScalar(.36);envS.position.set(0,-2.05,.1);
const stk=[...Array(15)].map((_,i)=>{const c=coin(pans[1]);c.rotation.x=-Math.PI/2;c.scale.setScalar(.8);const col=i%3,h=Math.floor(i/3);c.position.set([-.46,.46,0][col],-2.59+h*.108,[.2,.2,-.5][col]);return c});
const drop=[...Array(6)].map((_,i)=>{const c=coin(S,1);c.scale.setScalar(.8);return c});
// ---- telefono
const ph=grp();box(3.5,7.42,.34,.17,M(0x15141f,{metalness:.8,roughness:.25,clearcoat:1}),ph);const tex=u=>{const t=new THREE.TextureLoader().load(u);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};const T2=tex(s2),T4=tex(s4);
const scr=[T2,T4].map((t,i)=>{const m=card(3.3,7.14,.36,new THREE.MeshBasicMaterial({map:t,transparent:true}),ph);m.position.z=.175+i*.004;return m});
const cr=(x0,y0,x1,y1,w,t,col,br)=>{const h=w*(y1-y0)/(x1-x0),g=grp(ph);const bk=card(w+.1,h+.1,.17,new THREE.MeshBasicMaterial({color:col}),g);bk.castShadow=true;const f=card(w,h,.13,new THREE.MeshBasicMaterial({map:t}),g,[x0/390,y0/844,x1/390,y1/844]);f.material.color.setScalar(br||1);f.position.z=.01;return g};
const li2=cr(16,350,340,440,3.5,T2,0x5fe3a1),li2b=cr(16,448,340,524,3.5,T2,0xffc21f),li4=cr(20,456,292,518,4.9,T4,0xff7a3d,1.75);
// pavimento e parete che ricevono solo le ombre
const flo=mesh(new THREE.PlaneGeometry(80,80),new THREE.ShadowMaterial({color:0x1a1060,opacity:.2}),S);flo.castShadow=false;
// ---- anello finale
const ring=[...Array(12)].map((_,i)=>coin(S,0));
const W_=window.W||W;const s=i=>W_[i].s,e=i=>W_[i].e;
export const K={B:s(6)-.12,C:s(7)-.25,D:s(14)-.2,E:s(20)-.25,F:s(27)-.3,G:s(39)-.25,H:s(45)-.3,Z:s(51)-.2};window.K=K;
const H=hash=>{const x=Math.sin(hash*127.1)*43758.5453;return x-Math.floor(x)};
const look=(p,q,f=30)=>{C.position.copy(p);C.fov=f;C.updateProjectionMatrix();C.lookAt(q)};
const light=(x,y,z,q=V())=>{sun.position.set(x,y,z).add(q);sun.target.position.copy(q);sun.target.updateMatrixWorld()};
function wall(z){flo.rotation.set(0,0,0);flo.position.set(0,0,z);flo.visible=true}function ground(y){flo.rotation.set(-Math.PI/2,0,0);flo.position.set(0,y,0);flo.visible=true}
const shake=(t,a,k)=>t<a?0:Math.exp(-9*(t-a))*Math.sin((t-a)*70)*k;
function pose(t){for(const o of [env,paper,lens,hi,cal,bil,ph,...fly,...drop,...ring,...labX])o.visible=false;flo.visible=false;
 if(t<K.D){ // A, B, C: busta, foglio, lente
  const kB=P(t,K.B,.45),kC=P(t,K.C,.6);wall(-1.6);light(4,7,10);
  const HIT=.3,q=P(t,0,HIT),sh=shake(t,HIT,.16);
  env.visible=t<K.C+.6;const dn=io(kB);
  env.position.set(sh*.6,L(-1.5,-3.6,dn)-inn(P(t,K.C-.1,.5))*7+Math.sin(t*2)*.06,L(8.5,0,1-(1-q)*(1-q)));env.rotation.set(L(-.9,-.12,q)+shake(t,HIT,.3)+.05*Math.sin(t*1.7),L(.9,.16,q)*(1-dn)+.05*Math.sin(t*1.3),L(-.55,-.07,q)+shake(t,HIT,.18));env.scale.setScalar(L(1.02,.94,dn));
  const op=io(P(t,K.B-.2,.32));env.flap.rotation.x=-op*172*R;env.seal.visible=op<.5;
  // le ore schizzano via dall'impatto
  fly.forEach((c,i)=>{const u=t-HIT;c.visible=u>0&&t<K.B+.7;const a=i/22*6.283+H(i)*.5,v=3.2+H(i+9)*3.4,z=1.5+H(i+3)*7;const g=u*.62;c.position.set(Math.cos(a)*v*(1-Math.exp(-3.4*g))*1.0,-1.5+Math.sin(a)*v*(Math.sin(a)>0?.42:1.25)*(1-Math.exp(-3.4*g))-1.1*g*g*(1+4*P(t,K.B,.6)*4),z*(1-Math.exp(-3*g))*.6-.6);c.rotation.set(u*(2+H(i)*2),u*(2.4+H(i+5)*2),H(i)*6);c.scale.setScalar(.62+.4*H(i+2))});
  // foglio: esce dalla busta e si srotola
  const up=ex(P(t,K.B+.1,.75)),un=io(P(t,K.B+.3,Math.max(.7,K.C-K.B-.35)));paper.visible=t>K.B+.08;const py=L(-.45,2.35,up);paper.roll(L(.12,1,un),1-.7*kC,t,L(.04,1,io(P(py-1.45-(env.position.y+1.7),0,.7))));
  paper.position.set(0,py+.25*Math.sin(t*1.2)*(1-kC),L(-.03,.02,up));paper.rotation.set(-.05,L(.0,.1,un)*(1-kC)+.03*Math.sin(t),0);paper.scale.setScalar(1);{const kk=io(P(py-1.45-(env.position.y+1.7),-.5,.9));if(kk<1){const a=V(0,py-env.position.y,0).applyQuaternion(env.quaternion).add(env.position);paper.position.lerp(a,1-kk);paper.quaternion.slerp(env.quaternion,1-kk)}}
  // lente
  const S1=P(t,K.C+.05,.75),S2=io(P(t,s(9)-.15,s(12)-s(9)+.1)),rowY=py-(RY+0)/PW*3.9;
  const X=L(L(6,-.6,ex(S1)),.22,S2),Y=L(L(2,1.2,ex(S1)),rowY,S2)+.12*Math.sin(t*2.2)*(1-S2);lens.visible=t>K.C;lens.position.set(X,Y,1.7);lens.rotation.set(0,-.12*(1-S2),L(-.6,.06,ex(S1)));const pul=1+.16*spr(t,s(12),2,6);lens.scale.setScalar(pul);
  const zoom=2.15,U=lg.attributes.uv,A=lg.attributes.position;for(let i=0;i<U.count;i++){const wx=(X+.02+A.getX(i)/zoom),wy=(Y+A.getY(i)/zoom);U.setXY(i,(wx/3.9)+.5,1-(py-wy)/paper.H)}U.needsUpdate=true;
  const hk=io(P(t,s(12)-.05,.45));hi.visible=hk>0;hi.position.set(-1.72+3.44*hk/2,rowY+.02,.22);hi.scale.set(3.44*hk+.001,.62,1);
  const push=io(kC),pz=L(20,17.2,push)-1.5*P(t,s(12),1.2);look(V(L(0,.25,push)+sh*.4,sh*.3,pz),V(L(0,.1,push),L(0,.25,push),0));
  if(t>K.D-.3)C.position.z-=inn(P(t,K.D-.3,.3))*9}
 else if(t<K.E){const u=t-K.D;cal.visible=true;ground(-.42);light(-6,13,7);const D0=K.D;
  days.forEach(o=>{const a=D0+.02+(o.w+o.k)*.035,k=spr(t,a,1.6,7);o.g.position.y=0;let h=o.we?.16:L(.05,1.6,k);if(o.we)h=.16*Math.max(.02,k);o.b.scale.y=h;o.b.position.y=h/2;let y=h;const ix=LONG.indexOf(o.d);if(o.x){const b=s(18)-.05+ix*.17,kk=spr(t,b,2,5.5);const hh=Math.max(.001,1.5*kk);o.x.visible=kk>.01;const lf=inn(P(t,K.E-.32,.32));o.x.scale.y=hh;o.x.position.y=h+hh/2+lf*9;y=h+hh+lf*9;const l=labX[ix];l.visible=kk>.05;l.position.copy(o.g.position);l.position.y=y+.012;o.lab.visible=kk<=.05}
   o.lab.position.y=y+.012});
  cal.rotation.y=0;const a=L(-.62,-.38,io(P(t,D0,2.6))),d=L(27,21.5,ex(P(t,D0,.9)))-1.2*P(t,s(19)-.1,1.2);look(V(Math.sin(a)*d*.66,d*.78+0,Math.cos(a)*d*.66),V(.45,2.75,0),30)}
 else if(t<K.F){bil.visible=true;ground(-3.25);light(5,12,9);const n0=K.E+.22;let th=.012*Math.sin(t*2.4);drop.forEach((c,i)=>{const a=n0+i*.13,k=P(t,a,.34);th-=.043*spr(t,a+.34,1.1,2.6);c.visible=k>0});
  const kin=ex(P(t,K.E-.02,.5));bil.position.y=(1-kin)*-6;beam.rotation.z=th;pans.forEach(g=>{g.position.set(g.sd*2.1*Math.cos(th),2.15+g.sd*2.1*Math.sin(th),0);g.rotation.z=.25*th*Math.sin(t*3)});
  envS.rotation.set(-.12,.14*Math.sin(t*1.5),0);envS.flap.rotation.x=0;
  drop.forEach((c,i)=>{const a=n0+i*.13,k=P(t,a,.34);const p=pans[1].position;const ty=-2.59+5*.108+Math.floor(i/3)*.108,q=[-.46,.46,0][i%3],z=[.2,.2,-.5][i%3];c.position.set(p.x+q,L(9,p.y+ty,k*k)+bil.position.y,z);c.rotation.set(-Math.PI/2+(1-k)*5,(1-k)*3,0)});
  const o=K.E,a=L(-.42,.12,io(P(t,o,2.4)));const d=L(24,20.5,ex(P(t,o,1)))-1.1*io(P(t,s(24)-.1,.7));look(V(Math.sin(a)*d,1.9,Math.cos(a)*d),V(0,.55,0),32)}
 else if(t<K.G){const FL=s(28)+.12;wall(-2.4);light(5,7,11);const k1=P(t,FL,.55),z=io(k1);// il foglio entra nel telefono
  paper.visible=k1<1;paper.roll(1,.3,t);const sc=L(.78,.03,z);paper.scale.setScalar(sc);paper.position.set(L(0,0,z),L(3.0+(1-ex(P(t,K.F,.4)))*8,.1,z),L(0,2.2,ex(k1)));paper.rotation.set(-.05,.1*Math.sin(t*2),L(-.05,.3,z));
  ph.visible=t>FL-.02;const pk=spr(t,FL+.02,.8,7.5),sw=io(P(t,s(34)-.12,.5));ph.position.set(0,-1.45+(1-pk)*-7,0);ph.rotation.set(L(.5,.02,cl(pk)),L(-.95,.2,cl(pk))-sw*6.283+.1*Math.sin(t*1.1),L(.2,-.02,cl(pk)));ph.scale.setScalar(.93);
  const two=sw>.5;scr[0].visible=!two;scr[1].visible=two;scr[0].material.opacity=1;
  const u1=spr(t,FL+.55,1.5,6)*(1-io(P(t,s(34)-.3,.2))),u2=spr(t,FL+.72,1.5,6)*(1-io(P(t,s(34)-.3,.2)));li2.visible=u1>.02;li2.position.set(0,3.57-(388/844)*7.14,.2+.95*u1);li2.scale.setScalar(L(.85,1,u1));li2b.visible=u2>.02;li2b.position.set(0,3.57-(500/844)*7.14,.2+.95*u2);li2b.scale.setScalar(L(.85,1,u2));
  const u4=spr(t,s(35)-.02,1.6,5);li4.visible=t>s(35)-.02;li4.position.set(0,3.57-(488/844)*7.14+.1*u4,.2+1.35*u4);li4.scale.setScalar(L(.6,1.0,u4));
  look(V(L(-.8,.5,P(t,K.F,3.4)),.2,L(21,19,P(t,K.F,3.4))),V(0,-.1,0),30)}
 else if(t>=K.H&&t<K.Z+.5){const n=t-K.H;wall(-2.5);light(4,7,10);ring.forEach((c,i)=>{const k=spr(t,K.H+.03*i,1.5,6),a=(90-i*30)*R+(1-ex(P(t,K.H,.9)))*2.2,rd=2.25*k+inn(P(t,K.Z-.05,.4))*9,miss=i==2,f=miss?inn(P(t,s(48)-.05,.5)):0;c.visible=k>.02;c.position.set(Math.cos(a)*rd+f*1.5,-1.95+Math.sin(a)*rd-f*9,f*4);c.scale.setScalar(.93*Math.max(.01,k));c.rotation.set(f*7,.35*Math.sin(t*2.2+i*.5)+(1-k)*4,f*3)});look(V(0,0,20),V(0,0,0))}
}
const out=document.getElementById('gl3').getContext('2d');out.globalCompositeOperation='source-over';
window.render3=(t,sub=4)=>{out.clearRect(0,0,1080,1920);out.globalCompositeOperation='lighter';out.globalAlpha=1/sub;for(let i=0;i<sub;i++){pose(t+i/sub/60);r.shadowMap.autoUpdate=i==0;r.render(S,C);out.drawImage(r.domElement,0,0)}};
window.proj=(x,y,z)=>{const v=V(x,y,z).project(C);return[(v.x+1)*540,(1-v.y)*960]};window.pans=pans;
