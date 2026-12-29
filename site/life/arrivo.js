/* La casa di LifePilot. Si parte dalla facciata, di notte: la luna è in alto, gira attorno alla casa e dall'altra parte sorge il sole.
   Poi la telecamera sale, il sole esce dall'alto con il cielo, e la casa, senza tetto, si vede dall'alto. Scegliendo una stanza ci si avvicina: è sempre la stessa immagine, quindi non c'è nessuno stacco.
   Facciata ricostruita in metri dalla foto (1672×469): u = 817 + 1400·X/Z, v = 306 − 1400·(Y−.77)/Z. Pianta in pixel (555×338). */
const $ = i => document.getElementById(i), sez = $('arrivo'), tela = sez.querySelector('canvas');
const COMUNE = `float ombra(vec2 p,vec2 l,float lun){vec2 a=vec2(66.,47.),b=vec2(500.,278.),d=normalize(l-p),e=vec2(abs(d.x)<.001?.001:d.x,abs(d.y)<.001?.001:d.y);if(p.x>a.x&&p.x<b.x&&p.y>a.y&&p.y<b.y)return 0.;
  vec2 q=(a-p)/e,w=(b-p)/e,m=min(q,w),n=max(q,w);float i=max(m.x,m.y),f=min(n.x,n.y);if(i<0.||i>f)return 0.;return (1.-smoothstep(lun*.55,lun,i))*smoothstep(0.,7.,f-i);}
float tri(float x){return 1.-abs(1.-mod(x,2.));}
// oltre il bordo il giardino continua, ripetendo solo le strisce di bosco dove la casa non c'è
vec2 piega(vec2 u){if(u.x<0.)u.x=.24*tri(-u.x/.24);else if(u.x>1.)u.x=1.-.23*tri((u.x-1.)/.23);if(u.y<0.)u.y=.24*tri(-u.y/.24);else if(u.y>1.)u.y=1.-.16*tri((u.y-1.)/.16);return u;}
vec3 dallalto(vec2 p){vec3 d=texture2D(P,clamp(p/vec2(555.,338.),0.,1.)).rgb;vec2 o=min(p,vec2(555.,338.)-p);float gi=1.-smoothstep(2.,13.,min(o.x,o.y));if(gi>0.)d=mix(d,texture2D(A,piega((p+vec2(200.,110.))/vec2(955.,558.))).rgb,gi);
  return d*vec3(1.04,1.01,.96)*(1.-.34*ombra(p,sole2,26.));}
vec3 sole(vec3 c,vec2 q,float o){vec2 m=(q-so.xy)/so.z;float l=length(m),x=max(l-1.,0.),a=atan(m.y,m.x),rg=.86+.14*sin(a*7.+1.)*sin(a*11.);vec3 al=vec3(1.,.80,.50)*(.95*exp(-x*1.9)+.34*exp(-x*.48)*rg+.13*exp(-x*.13));
  c=1.-(1.-min(c,1.))*(1.-min(al*o,1.));return mix(c,mix(vec3(1.,.985,.93),vec3(1.,.90,.62),smoothstep(.55,1.,l)),smoothstep(1.05,.93,l)*o);}
`;
const DAVANTI = `precision highp float;uniform vec2 R;uniform vec3 C;uniform mat3 M;uniform vec2 c0,sole2;uniform vec3 so,mo;uniform float dpr,F,g,ps,pp,hh,T,su1,bb;uniform sampler2D N,G,P,A,L;
const float D=21.9,E=.77,FO=1400.,H=3.6,L0=-8.05,Q=9.23,B=9.2;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
${COMUNE}float sp(float x){x=abs(x);return x>1.?max(0.,2.-x):x;}
vec3 cielo(vec2 q){float y=clamp(1.-q.y/(R.y/dpr)*1.25,0.,1.),b=1.-y;                       // q: punto dello schermo
  vec3 no=mix(vec3(.050,.085,.165),vec3(.010,.020,.055),y);vec2 i=floor(q/6.),f=q/6.-i;float s=h(i+3.);if(s>.955){vec2 c=.25+.5*vec2(h(i+7.),h(i+13.));no+=vec3(.8,.88,1.)*(s-.955)*22.*exp(-pow(length(f-c)*6.,2.)*1.6)*smoothstep(.1,.5,y);}
  vec3 gi=mix(vec3(.62,.79,.95),vec3(.17,.42,.80),pow(y,.8));float nu=n(q*vec2(.006,.016)+vec2(T,2.))*.55+n(q*vec2(.015,.04))*.3+n(q*vec2(.04,.09))*.15;gi=mix(gi,vec3(1.),smoothstep(.56,.80,nu)*.62);
  vec3 c=mix(no,gi,smoothstep(.12,.92,g));float al=sin(clamp(g*1.15,0.,1.)*3.1416);c=mix(c,vec3(1.,.55,.28),al*(.62*pow(b,2.2)+.35*exp(-length((q-so.xy)/vec2(R.x/dpr*.55,R.y/dpr*.3)))));
  return c;}
vec3 astri(vec3 c,vec2 q){vec2 m=(q-mo.xy)/mo.z;float l=length(m);c+=vec3(.42,.52,.72)*(.30*exp(-max(l-1.,0.)*1.5)+.10*exp(-l*.32))*step(1.,l)*(1.-g);c=mix(c,texture2D(L,m*.492+.5).rgb*vec3(1.05,1.03,.98)*1.4,smoothstep(1.02,.98,l));return sole(c,q,1.);}
vec3 foto(vec2 q){vec2 u=vec2(sp(q.x/1672.),abs(q.y)/469.);u.y=clamp(u.y,.004,.997);vec3 a=texture2D(N,u).rgb,b=texture2D(G,u).rgb;
  float l=dot(b,vec3(.3,.59,.11)),k=smoothstep(0.,1.,clamp(g*1.7-.7*(1.-l),0.,1.));vec3 c=mix(a,b,k);return c*mix(vec3(1.),vec3(1.22,.93,.74),sin(g*3.1416)*.55);}
float pieno(vec2 q){return texture2D(G,vec2(sp(q.x/1672.),clamp(q.y/469.,.004,.997))).a*smoothstep(2.,34.,q.y);}
float verde(vec2 q){vec3 b=texture2D(G,vec2(sp(q.x/1672.),clamp(q.y/469.,0.,1.))).rgb;return smoothstep(-.01,.035,b.g-b.r);}
// i lampioncini del vialetto: rettangoli in piedi (sinistra, destra, cima, base nella foto)
bool palo(vec2 q){float s=abs(q.x-837.),l=abs(q.x-825.);return (q.y>346.&&s>178.&&s<208.)||(q.y>342.&&q.y<=383.&&l>118.&&l<133.)||(q.y>316.&&q.y<=362.&&l>75.&&l<88.);}
vec2 px(vec3 p){return vec2(817.+FO*p.x/p.z,306.-FO*(p.y-E)/p.z);}
vec3 pianta(vec2 x){return dallalto(vec2((x.x-L0)*25.15+68.,281.-(x.y-D)*25.15));}
vec3 suolo(vec3 p){vec3 q=p;float zn=6.65;if(q.z<zn)q.z=2.*zn-q.z;q.z=max(q.z,zn);vec2 a=px(q);if(palo(a))a.x+=a.x<830.?-44.:44.;if(a.x<612.&&a.y<428.&&a.y>345.)a.x=1660.-a.x;vec3 c=foto(a);
  float w=max(pp,smoothstep(zn+.5,zn-.5,p.z));if(w>0.){vec2 s=vec2(p.x-.15,p.z);float via=smoothstep(1.32,1.25,abs(s.x));vec2 l=abs(fract(s/vec2(1.3,.9)+vec2(0.,.5))-.5);float fu=smoothstep(.485,.497,max(l.x,l.y));
    vec3 pietra=vec3(.60,.575,.54)*(.86+.2*n(p.xz*7.)+.1*n(p.xz*31.))*(1.-.45*fu)*(.94+.1*h(floor(s/vec2(1.3,.9)+vec2(0.,.5))));
    vec3 prato=mix(vec3(.17,.27,.08),vec3(.34,.46,.15),n(p.xz*9.)*.6+n(p.xz*37.)*.4);vec3 r=mix(prato*.8,pietra,via);c=mix(c,r*mix(mix(vec3(.10,.11,.13),vec3(.42,.36,.31),via),vec3(1.),g),w);}
  vec3 z=pianta(p.xz);z=mix(z,vec3(.46,.52,.42),.75*smoothstep(D+14.,D+46.,p.z));return mix(c,z,max(ps,smoothstep(D-1.5,D+4.,p.z)*pp));}
// gli alberi in fondo, dietro la casa
vec4 bosco(vec2 q){float cima=150.-34.*n(vec2(q.x*.021,3.))-16.*n(vec2(q.x*.07,9.))-7.*n(q*.22);vec3 c=texture2D(A,vec2(.24*tri(q.x*.0079),tri(q.y*.0032))).rgb*vec3(.62,.74,.60)*(.55+.45*smoothstep(260.,130.,q.y));c=mix(c,vec3(.46,.52,.42),.35);return vec4(c*mix(.10,1.,g),smoothstep(-4.,5.,q.y-cima));}
void main(){vec2 qs=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/dpr,s=(qs-c0)*vec2(1.,-1.)/F;vec3 d=normalize(M*vec3(s,1.)),o=C;vec3 c,ov=vec3(0.);bool ok=false,su=false;
  if(d.y<0.&&o.y>hh){float t=(hh-o.y)/d.y;vec3 p=o+d*t;if(p.x>L0&&p.x<Q&&p.z>D&&p.z<D+B){c=pianta(p.xz);ok=true;}}
  if(!ok&&d.z>0.&&bb>0.){if(o.z<9.06){float t=(9.06-o.z)/d.z;vec3 p=o+d*t;vec2 q=px(p);if(p.y>=0.&&q.x<612.&&q.y>352.&&verde(q)>.5&&pieno(q)>.6&&!(o.z<7.49&&palo(px(o+d*((7.49-o.z)/d.z))))){ov=foto(q);su=true;}}
    float z=o.z<7.49?7.49:o.z<14.2?14.2:19.2;for(int i=0;i<3;i++){if(su)break;if(o.z<z){float t=(z-o.z)/d.z;vec3 p=o+d*t;vec2 q=px(p);bool vicino=z<8.;
      if(p.y>=0.&&p.y<1.2&&palo(q)&&(vicino?q.y>346.&&abs(q.x-837.)>150.:q.y<386.&&abs(q.x-825.)<140.&&((z<15.)==(abs(q.x-825.)>100.)))){ov=foto(q);su=true;break;}
      if(z>14.&&z<15.&&p.y>=0.&&q.y>296.&&abs(q.x-825.)>98.&&q.x<1460.&&verde(q)>.5&&pieno(q)>.6){ov=foto(q);su=true;break;}}z=z<8.?14.2:19.2;}}
  if(!ok&&d.z>0.&&o.z<D){float t=(D-o.z)/d.z;vec3 p=o+d*t;if(p.y>0.&&p.y<=H+.05&&p.x>L0&&p.x<Q){c=foto(px(p));ok=true;}}
  if(!ok&&d.y<0.){float t=-o.y/d.y;vec3 p=o+d*t;if(p.z<D+46.){c=suolo(p);ok=true;}}
  if(!ok){vec3 ci=astri(cielo(qs+vec2(0.,su1)),qs);float zb=D+46.,t=(zb-o.z)/max(d.z,.001);vec2 q=px(o+d*t);vec4 al=bosco(q);float me=max(pp,step(306.,q.x)*step(q.x,1404.)*step(118.,q.y));c=mix(mix(ci,foto(q),pieno(q)),mix(ci,al.rgb,al.a),me);}
  if(su)c=mix(c,ov,bb);
  vec2 w=gl_FragCoord.xy/R-.5;c*=1.-.5*dot(w,w);c+=vec3(1.,.8,.5)*.16*exp(-length(qs-so.xy)/so.z*.28)*g;c+=(h(gl_FragCoord.xy+fract(T))-.5)*.014;gl_FragColor=vec4(c*smoothstep(0.,1.,T),1.);}`;
const SOPRA = `precision highp float;uniform vec2 R,c0,cen,sole2;uniform vec3 so;uniform vec4 za,zb;uniform float dpr,sc,roll,T,buio,zk,zz,g,alfa;uniform sampler2D P,A,Z;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
${COMUNE}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/dpr,s=(q-c0)/sc;float a=cos(roll),b=sin(roll);vec2 d=vec2(s.x*a+s.y*b,s.y*a-s.x*b),p=cen+d;vec3 c=dallalto(p);
  if(buio>0.){vec2 e=p-za.xy;float k=zb.z/za.z,hv=zb.w/k,ay=mix(za.w,hv,zz);vec2 f=abs(e)-vec2(za.z,ay)*.5;p=za.xy+vec2(e.x,e.y*za.w/ay);c=dallalto(p);c*=1.-buio*.9*smoothstep(-1.,9.,max(f.x,f.y));
    if(zk>0.){vec2 z=zb.xy+e*vec2(k,zb.w/ay),m=min(z,vec2(555.,468.)-z);float v=zk*smoothstep(0.,30.,min(m.x,m.y))*mix(1.-smoothstep(-2.,0.,max(f.x,f.y)),1.,smoothstep(.15,.6,buio));if(v>0.)c=mix(c,texture2D(Z,z/vec2(555.,468.)).rgb,v);}}
  vec2 w=q*dpr/R-.5;c*=1.-.5*dot(w,w);c+=(h(gl_FragCoord.xy+fract(T))-.5)*.014;gl_FragColor=vec4(c*smoothstep(0.,1.,T),alfa);}`;
const gl = tela.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('senza webgl');
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const TEX = { N: 0, G: 1, P: 2, A: 3, L: 4, Z: 5 };
const programma = f => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const loc = {}, U = k => loc[k] ??= gl.getUniformLocation(p, k); gl.useProgram(p); for (const k in TEX) gl.uniform1i(U(k), TEX[k]); return { usa: () => gl.useProgram(p), f: (k, ...v) => gl[`uniform${v.length}f`](U(k), ...v), m: (k, v) => gl.uniformMatrix3fv(U(k), false, v) }; };
const PD = programma(DAVANTI), PS = programma(SOPRA), fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, max = gl.getParameter(gl.MAX_TEXTURE_SIZE), T = {};
const lega = (k, f) => { if (T[f]?.x) { gl.activeTexture(gl.TEXTURE0 + TEX[k]); gl.bindTexture(gl.TEXTURE_2D, T[f].x); } };
/* le immagini arrivano già decodificate, così il movimento non inciampa */
const prendi = f => T[f] ? T[f].p : (T[f] = {}, T[f].p = (async () => { const m = new Image(); m.src = `foto/${f}.webp`; await (m.decode ? m.decode() : new Promise((s, n) => { m.onload = s; m.onerror = n; })); let s = m; if (m.width > max) { s = document.createElement('canvas'); s.width = max; s.height = m.height * max / m.width; s.getContext('2d').drawImage(m, 0, 0, s.width, s.height); }
  const x = gl.createTexture(), a = f.startsWith('davanti') ? gl.RGBA : gl.RGB; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, a, a, gl.UNSIGNED_BYTE, s); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); T[f].x = x; })());
const BASE = ['davanti-notte', 'davanti-giorno', 'casa-pianta', 'giardino', 'luna'];

const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x;
/* p: la stanza nella pianta (sinistra, alto, destra, basso); z: la stessa stanza nel primo piano. Sono la stessa immagine: la pianta è costruita con i primi piani */
const STANZE = {
  camera: { p: [79, 58, 196, 167], z: [76, 46, 428, 420] }, bagno: { p: [201, 58, 284, 140], z: [136, 45, 425, 421] }, studio: { p: [287, 58, 394, 167], z: [118, 41, 497, 416] }, palestra: { p: [405, 58, 492, 167], z: [136, 40, 378, 403] },
  cucina: { p: [78, 173, 195, 268], z: [38, 73, 405, 385] }, soggiorno: { p: [232, 173, 397, 269], z: [82, 90, 489, 393], n: [290, 222] }, lavanderia: { p: [398, 165, 507, 280], z: null, zoom: .88 }, fuori: { p: [178, 279, 412, 336], z: null, n: [345, 308] },
};
for (const s of Object.values(STANZE)) { const m = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, c - a, d - b]; s.a = m(s.p); s.b = s.z ? m(s.z) : [277, 234, s.a[2], s.a[3]]; s.k = s.b[2] / s.a[2]; s.hv = s.b[3] / s.k; s.n ??= [s.a[0], s.a[1]]; }
let W = 0, H = 0, dpr = 1, alto = false, V = null, giro = 0, sale = 0, luce = 0, volo = null, visto = true, prima = 0, lento = 16, qual = 1, chiave = '', dentro = null, riquadro = () => ({ x: 0, y: 80, w: W, h: H * .55 }), alVolo = () => {};
export const collega = (f, g) => { riquadro = f; alVolo = g; };
function misura() {
  const w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return; W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2) * qual; tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); gl.viewport(0, 0, tela.width, tela.height); chiave = ''; alto = W < H;
  const su = 104, giu = (alto ? 128 : 66) + h - tela.parentElement.clientHeight, hh = H - su - giu, sc = alto ? Math.min(hh / 440, (W - 44) / 296) : Math.min(hh / 296, W * .86 / 440);
  V = { sc, x: 281, y: 192, cx: W / 2, cy: su + hh / 2, roll: alto ? Math.PI / 2 : 0, r: Math.max(27, Math.min(W, H) * .052), F: 1400 * W / (alto ? 1165 : Math.max(1240, 760 * W / H)) };
  V.oriz = alto ? H * .62 : Math.max(H * .64, H - 178 * V.F / 1400); /* dove sta l'orizzonte nella facciata */
}
/* luna e sole girano attorno alla casa, sempre uno di fronte all'altro; sotto l'orizzonte li coprono la casa e gli alberi */
const orbita = a => { const p = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e), cima = Math.max(V.r + 16, alto ? 118 : 74), c = Math.cos(a); return [W / 2 + (W / 2 - (alto ? 34 : 90)) * p(Math.sin(a), .85), V.oriz - (V.oriz - cima) * p(c, .85)]; };
const soleSopra = () => [W / 2, 62];
const inPianta = ([X, Y]) => { const a = (X - V.cx) / V.sc, b = (Y - V.cy) / V.sc; return V.roll ? [V.x + b, V.y - a] : [V.x + a, V.y + b]; };
const sullo = ([x, y]) => { const a = (x - V.x) * V.sc, b = (y - V.y) * V.sc; return V.roll ? [V.cx - b, V.cy + a] : [V.cx + a, V.cy + b]; };
function davanti() {
  const e = S(0, 1, giro), an = Math.PI * e, g = S(.44, .98, e), u = sale, k = S(0, 1, u), ph = Math.PI / 2 * k, F = V.F, zc = 21.9 + (281 - V.y) / 25.15, xc = (V.x - 68) / 25.15 - 8.05, alt = F / (V.sc * 25.15);
  /* la telecamera fa un arco attorno alla casa: dal vialetto a sopra il tetto che non c'è */
  const r = Math.exp(mix(Math.log(zc), Math.log(alt), k)), ty = .77 * (1 - k), C = [xc * k, ty + r * Math.sin(ph), zc - r * Math.cos(ph)], c = Math.cos(ph), s = Math.sin(ph), ro = V.roll * S(.3, 1, u), cr = Math.cos(ro), sr = Math.sin(ro), de = [1, 0, 0], su = [0, c, s], av = [0, -s, c];
  /* alzando la visuale il cielo e il sole escono dall'alto: guardando il pavimento il sole non si può vedere, resta la sua luce */
  const so = orbita(an + Math.PI), su1 = F * (Math.tan(Math.min(1.5, Math.atan((V.oriz - so[1]) / F) + ph)) - (V.oriz - so[1]) / F), q = soleSopra(), mo = orbita(an), P = PD; P.usa(); lega('N', 'davanti-notte'); lega('G', 'davanti-giorno'); lega('P', 'casa-pianta'); lega('A', 'giardino'); lega('L', 'luna');
  P.f('R', tela.width, tela.height); P.f('dpr', dpr); P.f('T', luce); P.f('F', F); P.f('c0', mix(W / 2 - 38 * F / 1400, V.cx, k), mix(V.oriz, V.cy, k)); P.f('C', ...C); P.m('M', [...de.map((v, i) => v * cr + su[i] * sr), ...su.map((v, i) => v * cr - de[i] * sr), ...av]);
  P.f('g', g); P.f('pp', S(0, .2, u)); P.f('bb', 1 - S(.02, .2, u)); P.f('ps', S(.35, .8, u)); P.f('hh', 3.6 * (1 - S(.45, 1, u))); P.f('su1', su1); P.f('so', so[0], so[1] - su1, V.r * mix(1.2, 1, e)); P.f('mo', ...mo, V.r * 1.05); P.f('sole2', ...inPianta(q)); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
/* posa dall'alto: u = 0 tutta la casa, u = 1 dentro la stanza */
function posa(s, u) {
  const b = { s, sc: V.sc, x: V.x, y: V.y, cx: V.cx, cy: V.cy, roll: V.roll, buio: 0, zk: 0, zz: 0, u: 0 }; if (!s || u <= 0) return b; const r = STANZE[s], q = riquadro(), e = S(0, 1, u), larga = q.w / (r.a[2] * (s === 'fuori' ? 1.02 : 1.13)), alta = q.h / (r.hv * 1.13), fin = s === 'fuori' ? Math.max(alta * .9, larga)  : Math.min(larga, alta) * (r.zoom ?? 1), sc = Math.exp(mix(Math.log(V.sc), Math.log(fin), e)), w = (1 / V.sc - 1 / sc) / (1 / V.sc - 1 / fin || 1);
  return { ...b, sc, x: mix(V.x, r.a[0], w), y: mix(V.y, r.a[1], w), cx: mix(V.cx, q.x + q.w / 2, e), cy: mix(V.cy, q.y + q.h / 2, e), roll: V.roll * (1 - S(0, .8, u)), buio: S(.1, .75, u), zk: r.z ? S(.04, .22, u) : 0, zz: S(.2, .9, u), u };
}
const unisci = (a, b, w) => { const o = { ...(w < .5 ? a : b) }; for (const k of ['x', 'y', 'cx', 'cy', 'roll']) o[k] = mix(a[k], b[k], w); o.sc = Math.exp(mix(Math.log(a.sc), Math.log(b.sc), w)); return o; };
const posaVolo = t => { const v = volo; if (!v) return posa(dentro, dentro ? 1 : 0); if (v.tipo === 'giu') return posa(v.b, t); if (v.tipo === 'su') return posa(v.a, 1 - t); const a = posa(v.a, 1 - .78 * S(0, .5, t)), b = posa(v.b, .22 + .78 * S(.5, 1, t)), w = S(.25, .75, t), o = unisci(a, b, w), g = S(0, .3, Math.abs(t - .5)); o.zk *= g; o.zz *= g; return o; };
function sopra(p, alfa) {
  const r = STANZE[p.s ?? 'camera'], P = PS, q = soleSopra(), z = p.sc / V.sc; P.usa(); lega('P', 'casa-pianta'); lega('A', 'giardino'); if (p.s) lega('Z', 'z-' + p.s);
  P.f('R', tela.width, tela.height); P.f('dpr', dpr); P.f('T', luce); P.f('sc', p.sc); P.f('c0', p.cx, p.cy); P.f('cen', p.x, p.y); P.f('roll', p.roll); P.f('sole2', ...inPianta(q)); P.f('so', p.cx + (q[0] - V.cx) * z, p.cy + (q[1] - V.cy) * z, V.r); P.f('g', 1);
  P.f('za', ...r.a); P.f('zb', ...r.b); P.f('buio', p.buio); P.f('zk', T['z-' + p.s]?.x ? p.zk : 0); P.f('zz', p.zz); P.f('alfa', alfa); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
/* da un punto della stanza (0-1 nel primo piano) allo schermo: serve ai pulsanti sugli oggetti */
export const punto = (s, x, y) => { const r = STANZE[s], p = posa(s, 1); return r.z ? [p.cx + (x * 555 - r.b[0]) / r.k * p.sc, p.cy + (y * 468 - r.b[1]) / r.k * p.sc] : [p.cx + (x * 555 - r.a[0]) * p.sc, p.cy + (y * 338 - r.a[1]) * p.sc]; };
const pins = [...sez.querySelectorAll('.stanza')], titolo = sez.querySelector('.titolo'), [inizio, scopo] = titolo.querySelectorAll('p'), GIRO = fermo ? 1 : 6500, SALE = fermo ? 1 : 2800;
export const pronta = () => sale >= 1 && !volo;
function passo(ms) {
  requestAnimationFrame(passo); const dt = Math.min(100, ms - prima); prima = ms; if (!visto || !V || document.hidden || !BASE.every(f => T[f]?.x)) return;
  if (dt < 90) { lento += (dt - lento) * .05; if (lento > 34 && qual > .55 && ms > 5000) { qual -= .15; lento = 18; misura(); } }
  luce = Math.min(1, luce + dt / 1100); if (luce > .6) giro = Math.min(1, giro + dt / GIRO); if (giro >= .97) sale = Math.min(1, sale + dt / SALE); const t = volo ? Math.min(1, (ms - volo.da) / volo.dura) : 0, ch = [luce, giro, sale, t, dentro, volo?.b, volo?.tipo, tela.width, tela.height].join();
  sez.classList.toggle('pronta', sale > .96 && !volo && !dentro); titolo.classList.toggle('via', sale > .1); inizio.style.opacity = 1 - S(.2, .27, giro); scopo.style.opacity = S(.27, .36, giro); if (ch === chiave) return; chiave = ch;
  /* mentre si vola, più scatti sovrapposti: è la scia di una vera telecamera */
  const n = volo && !fermo && t > 0 && t < 1 ? 4 : 1; gl[n > 1 ? 'enable' : 'disable'](gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  if (sale < 1) davanti(); else for (let i = 0; i < n; i++) sopra(posaVolo(n > 1 ? Math.min(1, Math.max(0, t + ((i + .5) / n - .5) * 13 / volo.dura)) : t), 1 / (i + 1));
  if (!volo) for (const q of pins) { const [x, y] = sullo(STANZE[q.dataset.stanza].n); q.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  if (volo) { alVolo(volo, t); if (t >= 1) { const v = volo; volo = null; dentro = v.tipo === 'su' ? null : v.b; chiave = ''; v.fatto(); } }
}
const parti = (tipo, a, b, dura) => new Promise(fatto => { giro = sale = luce = 1; chiave = ''; volo = { tipo, a, b, dura: fermo ? 1 : dura, da: performance.now(), fatto }; });
export async function tuffati(s) { if (STANZE[s].z) await Promise.race([prendi('z-' + s).catch(() => {}), new Promise(r => setTimeout(r, 4000))]); return dentro ? parti('tra', dentro, s, 2300) : parti('giu', null, s, 1900); }
export const risali = () => dentro ? parti('su', dentro, null, 1500) : Promise.resolve();
/* si può toccare anche la stanza, non solo il nome */
export const stanzaIn = (X, Y) => { if (sale < .96 || volo || dentro) return null; for (const k in STANZE) { const [a, b, c, d] = STANZE[k].p, p = sullo([a - 6, b - 6]), q = sullo([c + 6, d + 6]); if (X > Math.min(p[0], q[0]) && X < Math.max(p[0], q[0]) && Y > Math.min(p[1], q[1]) && Y < Math.max(p[1], q[1])) return k; } return null; };
new IntersectionObserver(v => { visto = v[0].isIntersecting; }).observe(sez); new ResizeObserver(misura).observe(tela); addEventListener('resize', misura); misura();
Promise.all(BASE.map(prendi)).then(async () => { for (const k in STANZE) if (STANZE[k].z) await prendi('z-' + k).catch(() => {}); }); requestAnimationFrame(passo);
