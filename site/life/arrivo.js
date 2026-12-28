/* Arrivo a LifePilot: la casa di notte diventa giorno, la telecamera cammina sul vialetto, sale oltre il tetto e guarda la pianta dall'alto.
   La casa è ricostruita in metri dalla foto: u = 817 + FO·X/Z, v = 306 − FO·(Y−E)/Z (pixel della foto 1672×469). */
const $ = i => document.getElementById(i), sez = $('arrivo'), tela = sez.querySelector('canvas'), D = 21.9, E = .77, K = 25.15;
const FS = `precision highp float;uniform vec2 R;uniform vec3 C;uniform mat3 M;uniform float F,g,ps,pp,tt,hh,T;uniform sampler2D N,G,P,Z;uniform vec4 za,zb;uniform vec3 zk;
const float D=21.9,E=.77,FO=1400.,H=3.6,L=-8.05,Q=9.23,B=9.2;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float sp(float x){x=abs(x);return x>1.?max(0.,2.-x):x;}
vec3 cielo(float y){return mix(mix(vec3(.036,.092,.176),vec3(.018,.045,.10),y),mix(vec3(.42,.61,.85),vec3(.20,.42,.74),y),g);}
vec3 foto(vec2 q){vec2 u=vec2(sp(q.x/1672.),abs(q.y)/469.);u.y=min(u.y,.997);u.y=max(u.y,.004);if(q.y<-22.)u.y=.012;vec3 a=texture2D(N,u).rgb,b=texture2D(G,u).rgb;
  float l=dot(b,vec3(.3,.59,.11)),k=smoothstep(0.,1.,clamp(g*1.7-.7*(1.-l),0.,1.));vec3 c=mix(a,b,k);c*=mix(vec3(1.),vec3(1.22,.93,.74),sin(g*3.1416)*.55);
  if(q.y<0.){vec3 s=vec3(0.);for(int i=0;i<6;i++){float x=sp((q.x+(float(i)-2.5)*46.)/1672.);s+=mix(texture2D(N,vec2(x,.012)).rgb,texture2D(G,vec2(x,.012)).rgb,k);}
    c=mix(c,mix(s/6.,cielo(1.),smoothstep(0.,520.,-q.y)),smoothstep(0.,22.,-q.y));}return c;}
float verde(vec2 q){vec3 b=texture2D(G,vec2(sp(q.x/1672.),clamp(q.y/469.,0.,1.))).rgb;return smoothstep(-.01,.035,b.g-b.r);}
// i lampioncini del vialetto: rettangoli in piedi (sinistra, destra, cima, base nella foto)
bool palo(vec2 q){float s=abs(q.x-837.),l=abs(q.x-825.);return (q.y>346.&&s>178.&&s<208.)||(q.y>342.&&q.y<=383.&&l>118.&&l<133.)||(q.y>316.&&q.y<=362.&&l>75.&&l<88.);}
float piega(float x,float b){return x<0.?b*abs(mod(-x/b+1.,2.)-1.):x;}
vec2 px(vec3 p){return vec2(817.+FO*p.x/p.z,306.-FO*(p.y-E)/p.z);}
vec3 pianta(vec2 x){vec2 u=vec2((x.x-L)*25.15+68.,281.-(x.y-D)*25.15),d=u-za.xy;float sc=zb.z/za.z,hv=zb.w/sc;u.y=za.y+d.y*mix(1.,za.w/hv,zk.z);vec3 f=vec3(0.);float fk=0.,buio=1.;
  if(zk.x>0.){vec2 mz=vec2(za.z,mix(za.w,hv,zk.z))*.5,e=abs(d)-mz;buio=1.-zk.x*.9*smoothstep(-1.,7.,max(e.x,e.y));vec2 q=zb.xy+d*vec2(sc,mix(zb.w/za.w,sc,zk.z));vec2 b=min(q,vec2(555.,468.)-q);fk=zk.y*smoothstep(0.,34.,min(b.x,b.y));if(fk>0.)f=texture2D(Z,q/vec2(555.,468.)).rgb;}
  u/=vec2(555.,338.);u.x=piega(u.x,.10);u.y=piega(u.y,.125);u.x=1.-piega(1.-u.x,.085);u.y=1.-piega(1.-u.y,.03);return mix(texture2D(P,u).rgb*buio,f,fk);}
vec3 suolo(vec3 p){vec3 q=p;float zn=6.65;if(q.z<zn)q.z=2.*zn-q.z;q.z=max(q.z,zn);vec2 a=px(q);if(palo(a))a.x+=a.x<830.?-44.:44.;if(a.x<612.&&a.y<428.&&a.y>345.)a.x=1660.-a.x;vec3 c=foto(a);
  if(pp>0.){vec2 s=vec2(p.x-.15,p.z);float via=smoothstep(1.32,1.25,abs(s.x));vec2 l=abs(fract(s/vec2(1.3,.9)+vec2(0.,.5))-.5);float fu=smoothstep(.485,.497,max(l.x,l.y));
    vec3 pietra=vec3(.60,.575,.54)*(.86+.2*n(p.xz*7.)+.1*n(p.xz*31.))*(1.-.45*fu)*(.94+.1*h(floor(s/vec2(1.3,.9)+vec2(0.,.5))));
    vec3 prato=mix(vec3(.17,.27,.08),vec3(.34,.46,.15),n(p.xz*9.)*.6+n(p.xz*37.)*.4);vec3 r=mix(prato*.8,pietra,via);c=mix(c,r*mix(vec3(.12,.13,.2),vec3(1.),g),pp);}
  return mix(c,pianta(p.xz),max(ps,step(D+.5,p.z)*pp));}
void main(){vec2 s=(gl_FragCoord.xy-R*.5)/F;vec3 d=normalize(M*vec3(s,1.)),o=C;vec3 c;bool ok=false;
  if(d.y<0.&&o.y>hh){float t=(hh-o.y)/d.y;vec3 p=o+d*t;float z=p.z-tt;bool in_=p.x>L&&p.x<Q;
    if(in_&&z>D&&z<D+B&&tt<13.){float e=min(min(p.x-L,Q-p.x),min(z-D,D+B-z));c=vec3(.40,.385,.37)*(.88+.07*n(p.xz*2.)+.16*n(p.xz*26.));c=mix(vec3(.30,.29,.285),c,smoothstep(.34,.4,e));c*=1.-.35*smoothstep(.75,.4,e)*step(.4,e);c*=1.-.22*smoothstep(.03,.0,abs(fract((p.x-L)/4.32)-.5)*4.32);ok=true;}
    else if(in_&&p.z>D&&p.z<D+B){c=pianta(p.xz);c*=1.-.55*smoothstep(1.6,0.,D+tt-p.z)*step(.01,tt)*step(p.z,D+tt);ok=true;}}
  if(d.z>0.&&pp<1.){if(o.z<9.06){float t=(9.06-o.z)/d.z;vec3 p=o+d*t;vec2 q=px(p);if(p.y>=0.&&q.x<612.&&q.y>352.&&verde(q)>.5&&!(o.z<7.49&&palo(px(o+d*((7.49-o.z)/d.z))))){c=foto(q);ok=true;}}
    float z=o.z<7.49?7.49:o.z<14.2?14.2:19.2;for(int i=0;i<3;i++){if(ok)break;if(o.z<z){float t=(z-o.z)/d.z;vec3 p=o+d*t;vec2 q=px(p);bool vicino=z<8.;
      if(p.y>=0.&&p.y<1.2&&palo(q)&&(vicino?q.y>346.&&abs(q.x-837.)>150.:q.y<386.&&abs(q.x-825.)<140.&&((z<15.)==(abs(q.x-825.)>100.)))){c=foto(q);ok=true;break;}
      if(z>14.&&z<15.&&p.y>=0.&&q.y>296.&&abs(q.x-825.)>98.&&q.x<1460.&&verde(q)>.5){c=foto(q);ok=true;break;}}z=z<8.?14.2:19.2;}}
  if(!ok&&d.z>0.&&o.z<D){float t=(D-o.z)/d.z;vec3 p=o+d*t;if(p.y>0.&&p.y<=H+.05&&p.x>L&&p.x<Q){c=foto(px(p));ok=true;}}
  if(!ok&&d.y<0.){float t=-o.y/d.y;vec3 p=o+d*t;if(p.z<D+46.){c=suolo(p);ok=true;}}
  if(!ok){float zb=D+46.,t=(zb-o.z)/max(d.z,.001);vec3 p=o+d*t;vec2 q=px(p);
    if(q.x>302.&&q.x<1408.&&q.y>116.){float a=clamp(p.y/7.,0.,1.);c=mix(foto(vec2(1590.+75.*sp(p.x*.17),350.-a*95.)),cielo(0.),smoothstep(.62,.72,a+.16*n(vec2(p.x*1.3,2.))));}else c=foto(q);}
  vec2 w=gl_FragCoord.xy/R-.5;c*=1.-.32*dot(w,w)*2.;c+=(h(gl_FragCoord.xy+fract(T))-.5)*.014;gl_FragColor=vec4(c*smoothstep(0.,1.,T),1.);}`;
const gl = tela.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('senza webgl');
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = {}; for (const k of ['R', 'C', 'M', 'F', 'g', 'ps', 'pp', 'tt', 'hh', 'T', 'N', 'G', 'P', 'Z', 'za', 'zb', 'zk']) U[k] = gl.getUniformLocation(pr, k);
let pronte = 0; const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
['casa-notte', 'casa-giorno', 'casa-pianta'].forEach((f, i) => { const x = gl.createTexture(), m = new Image(); m.onload = () => { let s = m; if (m.width > max) { s = document.createElement('canvas'); s.width = max; s.height = m.height * max / m.width; s.getContext('2d').drawImage(m, 0, 0, s.width, s.height); }
  gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.uniform1i(U['NGP'[i]], i); pronte++; }; m.src = `foto/${f}.webp`; });

const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* chiavi della telecamera: avanzamento, altezza, distanza, inclinazione in gradi; passa morbida da una all'altra */
const VIA = [[0, .77, 0, 0], [.3, .8, 2.2, 0], [.44, 1.5, 9, 0], [.55, 4.4, 13.5, 13], [.67, 10.4, 18.4, 49], [.8, 18, 23.4, 76], [.94, 0, 0, 90], [1, 0, 0, 90]];
function lungo(p, c, fine) { const v = i => { i = Math.min(VIA.length - 1, Math.max(0, i)); return i >= VIA.length - 2 ? fine[c - 1] : VIA[i][c]; }; let i = 0; while (i < VIA.length - 2 && p > VIA[i + 1][0]) i++; const a = VIA[i][0], b = VIA[i + 1][0], x = Math.min(1, (p - a) / (b - a)), pend = j => j <= 0 || j >= VIA.length - 2 ? 0 : (v(j + 1) - v(j - 1)) / (VIA[j + 1][0] - VIA[j - 1][0]), x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * v(i) + (x3 - 2 * x2 + x) * (b - a) * pend(i) + (3 * x2 - 2 * x3) * v(i + 1) + (x3 - x2) * (b - a) * pend(i + 1); }
/* p: la stanza nella pianta (sinistra, alto, destra, basso); z: la stessa stanza nel primo piano; allineate sugli oggetti */
const STANZE = {
  camera: { p: [83, 62, 195, 167], z: [86, 46, 423, 420] }, bagno: { p: [201, 60, 287, 141], z: [135, 45, 430, 421] }, studio: { p: [281, 60, 392, 168], z: [118, 41, 496, 416] },
  palestra: { p: [412, 62, 496, 167], z: [136, 40, 377, 403] }, cucina: { p: [80, 181, 194, 273], z: [39, 73, 404, 385] }, soggiorno: { p: [234, 173, 372, 275], z: [81, 91, 490, 393] },
  fuori: { p: [208, 286, 388, 336], z: null, n: [262, 298] },
};
for (const s of Object.values(STANZE)) { const m = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, c - a, d - b]; s.a = m(s.p); s.b = s.z ? m(s.z) : [277, 234, s.a[2], s.a[3]]; s.h = s.b[3] * s.a[2] / s.b[2]; s.n ??= [s.a[0], s.a[1]]; }
const primi = {}; /* i primi piani si caricano quando la pianta sta per arrivare */
function carica() { for (const k in STANZE) if (STANZE[k].z && !primi[k]) { const x = primi[k] = { t: gl.createTexture(), ok: false }, m = new Image(); m.onload = () => { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); x.ok = true; }; m.src = `foto/z-${k}.webp`; } }
const mondo = ([x, y]) => [(x - 68) / K - 8.05, D + (281 - y) / K];
let W = 0, H = 0, dpr = 1, pos = 0, tuffo = 0, meta = null, prec = null, da = 0, visto = true, luce = 0, prima = 0, lento = 16, qual = 1, cam = null, chiave = '';
function misura() { W = tela.clientWidth; H = tela.clientHeight; dpr = Math.min(devicePixelRatio || 1, 1.75) * qual; tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); gl.viewport(0, 0, tela.width, tela.height); chiave = ''; }
function telecamera(p) {
  const alto = W < H, F = W / (alto ? 620 : Math.min(1130, 660 * W / H)) * 1400, fineX = alto ? .6 : .92, fineZ = alto ? D + 3.15 : D + 3.6;
  const alt = alto ? Math.max(12.9 / W, 19.8 / H) * F : Math.min(21.6 / W, 13.2 / H) * F, fine = [alt, fineZ, 90];
  let y = lungo(p, 1, fine), z = lungo(p, 2, fine), i = lungo(p, 3, fine) * Math.PI / 180, x = (alto ? .1 : .5) + (fineX - (alto ? .1 : .5)) * S(.5, .94, p), r = alto ? S(.72, .94, p) * Math.PI / 2 : 0;
  if (meta) {
    const inq = s => { const [mx, mz] = mondo([s.a[0], s.a[1]]); return [mx, mz, Math.max(s.h * 1.3 / H, s.a[2] * (alto ? 1.14 : 1.3) / W) / K * F]; }, a = prec ? inq(STANZE[prec]) : [x, z, y], b = inq(STANZE[meta]), k = S(0, .8, tuffo);
    x = a[0] + (b[0] - a[0]) * k; z = a[1] + (b[1] - a[1]) * k; y = a[2] * Math.pow(b[2] / a[2], k) * (prec ? 1 + .5 * Math.sin(k * Math.PI) : 1); r *= prec ? 0 : 1 - k;
  }
  const si = Math.sin(i), co = Math.cos(i), cr = Math.cos(r), sr = Math.sin(r), su = [0, co, si], de = [1, 0, 0], av = [0, -si, co], de2 = de.map((v, j) => v * cr + su[j] * sr), su2 = su.map((v, j) => v * cr - de[j] * sr);
  return { C: [x, y, z], de: de2, su: su2, av, F };
}
const schermo = (X, Z) => { const v = [X - cam.C[0], -cam.C[1], Z - cam.C[2]], q = a => v[0] * a[0] + v[1] * a[1] + v[2] * a[2], w = q(cam.av); return [W / 2 + q(cam.de) / w * cam.F, H / 2 - q(cam.su) / w * cam.F]; };
const pins = [...sez.querySelectorAll('.stanza')], frasi = [...sez.querySelectorAll('[data-t]')].map(e => { const [a, b] = e.dataset.t.split(',').map(Number); return { e, a, b }; });
function passo(ms) {
  requestAnimationFrame(passo); const dt = ms - prima; prima = ms; if (!visto || document.hidden || pronte < 3 || document.body.classList.contains('instanza')) return;
  if (dt < 200) { lento += (dt - lento) * .05; if (lento > 34 && qual > .55 && ms > 5000) { qual -= .15; lento = 18; misura(); } }
  const r = sez.getBoundingClientRect(), va = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); const p0 = pos; pos += (va - pos) * Math.min(1, dt * .0075); if (Math.abs(va - pos) < .0001) pos = va;
  luce = Math.min(1, luce + dt / 1900); if (meta) tuffo = Math.min(1, (ms - da) / DURA); if (p0 < .6 && pos >= .6) carica();
  const p = pos, k = [p, luce, tuffo, meta, tela.width, tela.height].join(); if (k === chiave) return; chiave = k; cam = telecamera(p);
  { const x = tuffo, prima2 = prec && x < .42, q = prima2 ? prec : meta, s = STANZE[q ?? 'camera'], t = q && primi[q]; let buio = 0, piano = 0, forma = 0;
    if (q) { if (prima2) { buio = 1 - S(.05, .42, x); piano = 1 - S(0, .3, x); forma = 1 - S(0, .4, x); } else { const i = prec ? .42 : .1; buio = S(i, .75, x); piano = S(.5, .82, x); forma = S(i, .75, x); } }
    if (t?.ok) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t.t); } gl.uniform1i(U.Z, 3); gl.uniform4fv(U.za, s.a); gl.uniform4fv(U.zb, s.b); gl.uniform3f(U.zk, buio, t?.ok ? piano : 0, forma); }
  gl.uniform2f(U.R, tela.width, tela.height); gl.uniform3fv(U.C, cam.C); gl.uniformMatrix3fv(U.M, false, [...cam.de, ...cam.su, ...cam.av]); gl.uniform1f(U.F, cam.F * dpr); gl.uniform1f(U.T, luce);
  gl.uniform1f(U.g, S(.05, .3, p)); gl.uniform1f(U.pp, S(.38, .5, p)); gl.uniform1f(U.ps, S(.55, .66, p)); gl.uniform1f(U.tt, 13.5 * S(.605, .79, p)); gl.uniform1f(U.hh, 3.6 * (1 - S(.78, .94, p))); gl.drawArrays(gl.TRIANGLES, 0, 3);
  for (const { e, a, b } of frasi) { const o = (a < 0 ? luce : S(a, a + .03, p)) * (b > 1 ? 1 : 1 - S(b - .03, b, p)) * (meta ? 0 : 1); e.style.opacity = o; e.style.visibility = o < .02 ? 'hidden' : 'visible'; e.style.transform = `translate3d(0,${((a < 0 ? 0 : 1 - S(a, a + .05, p)) * 40 - (b > 1 ? 0 : S(b - .05, b, p)) * 40).toFixed(1)}px,0)`; }
  for (const q of pins) { const [x, y] = schermo(...mondo(STANZE[q.dataset.stanza].n)); q.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } sez.classList.toggle('pronta', p > .93 && !meta);
}
/* si sceglie una stanza: la telecamera ci scende sopra e il resto si spegne; da una stanza all'altra ci si sposta restando in alto */
const DURA = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1500;
export function tuffati(s) { carica(); prec = meta; meta = s; tuffo = 0; da = performance.now(); sez.classList.remove('pronta'); return new Promise(si => setTimeout(si, DURA + 650)); }
export function risali() { meta = prec = null; tuffo = 0; chiave = ''; scrollTo(0, sez.offsetTop + sez.offsetHeight - innerHeight); pos = 1; }
new IntersectionObserver(v => { visto = v[0].isIntersecting; }).observe(sez); addEventListener('resize', misura); misura(); requestAnimationFrame(passo);
