/* La casa di LifePilot vista dall'alto, senza tetto. Di notte la luna è in alto; gira attorno alla casa e dall'altra parte sorge il sole, che si ferma sopra.
   Scegliendo una stanza la telecamera scende e si abbassa fin dentro la foto: un solo movimento, senza stacchi. Misure in pixel della pianta (555×338). */
const $ = i => document.getElementById(i), sez = $('arrivo'), tela = sez.querySelector('canvas');
const FS = `precision highp float;uniform vec2 R;uniform float dpr,F,g,roll,T,buio,zk,k,hw,fv,fine,om,buiof;uniform vec2 c0,sole2,luna2;uniform vec3 C,RI,UP,AV,so,mo;uniform vec4 za,zb,box,ft,pal;uniform vec3 fc;uniform sampler2D N,G,Z,S,L,A;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// ombra della casa sul giardino: quanto manca, andando verso la luce, per incontrare il muro
float ombra(vec2 p,vec2 l,float lun){vec2 a=vec2(66.,47.),b=vec2(500.,278.),d=normalize(l-p),e=vec2(abs(d.x)<.001?.001:d.x,abs(d.y)<.001?.001:d.y);if(p.x>a.x&&p.x<b.x&&p.y>a.y&&p.y<b.y)return 0.;
  vec2 q=(a-p)/e,w=(b-p)/e,m=min(q,w),n=max(q,w);float i=max(m.x,m.y),f=min(n.x,n.y);if(i<0.||i>f)return 0.;return (1.-smoothstep(lun*.55,lun,i))*smoothstep(0.,7.,f-i);}
vec3 pianta(vec2 p){vec2 u=clamp(p/vec2(555.,338.),0.,1.);vec3 n=texture2D(N,u).rgb,d=texture2D(G,u).rgb;
  vec2 o=min(p,vec2(555.,338.)-p);float gi=1.-smoothstep(2.,13.,min(o.x,o.y));if(gi>0.){vec3 w=texture2D(A,(p+vec2(200.,110.))/vec2(955.,558.)).rgb;d=mix(d,w,gi);n=mix(n,w*vec3(.05,.07,.11),gi);}
  float dentro=step(66.,p.x)*step(p.x,500.)*step(47.,p.y)*step(p.y,278.);
  float lm=dot(d,vec3(.3,.59,.11));vec3 chiaro=vec3(lm)*vec3(.55,.72,1.);                                   // chiaro di luna sul giardino
  float dl=length(p-luna2)/300.,vl=(.20+.55*exp(-dl*dl*2.2))*om*(1.-.8*ombra(p,luna2,58.));n=max(n,chiaro*vl*(1.-dentro)+n*dentro);
  float gg=clamp(g*1.5-.5*clamp(length(p-sole2)/520.,0.,1.),0.,1.);gg=smoothstep(0.,1.,gg);                    // il giorno arriva dalla parte del sole
  vec3 alba=mix(vec3(1.22,.86,.60),vec3(1.04,1.01,.96),smoothstep(.35,1.,g));d*=alba;d*=1.-ombra(p,sole2,mix(120.,26.,g))*mix(.72,.34,g)*(1.-dentro);
  return mix(n,d,gg);}
vec3 base(vec2 p){vec3 c=pianta(p);if(buio<=0.)return c;vec2 d=p-za.xy;float sc=zb.z/za.z,hv=zb.w/sc,zz=smoothstep(0.,1.,buio);vec2 mz=vec2(za.z,mix(za.w,hv,zz))*.5,e=abs(d)-mz;c*=1.-buio*.93*smoothstep(-1.,8.,max(e.x,e.y));
  if(zk>0.){vec2 q=zb.xy+d*vec2(sc,mix(zb.w/za.w,sc,zz)),b=min(q,vec2(555.,468.)-q);float fk=zk*smoothstep(0.,34.,min(b.x,b.y));if(fk>0.)c=mix(c,texture2D(Z,q/vec2(555.,468.)).rgb,fk);}return c;}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/dpr,s=(q-c0)/F;vec3 d=AV+s.x*RI-s.y*UP,c=vec3(.027,.035,.051);
  if(d.z<-.0001){vec3 p=C-d*(C.z/d.z);c=base(p.xy);}
  if(k>0.){vec3 e=vec3(abs(d.x)<1e-5?1e-5:d.x,abs(d.y)<1e-5?1e-5:d.y,abs(d.z)<1e-5?-1e-5:d.z);vec3 a=(vec3(box.xy,0.)-C)/e,b=(vec3(box.zw,9999.)-C)/e,m=min(a,b),n=max(a,b);float i=max(max(m.x,m.y),max(m.z,0.)),f=min(n.x,min(n.y,n.z));
    if(f>i){vec3 p=C+e*f,r=p-fc;float z=-r.y;if(z>1.){vec2 u=vec2(.5+ft.x*r.x/z,fv-ft.x*ft.y*r.z/z),b2=min(u,1.-u);float v=smoothstep(0.,mix(.2,.002,fine),min(b2.x,b2.y))*(1.-smoothstep(hw*.7,hw,p.z));c=mix(c*(1.-buiof),texture2D(S,clamp(u,.001,.999)).rgb,k*v);}else c*=1.-buiof;}}
  vec2 w=q*dpr/R-.5;vec3 vg=c*(1.-.5*dot(w,w));
  if(om>0.&&mo.z>0.){vec2 m=(q-mo.xy)/mo.z;float l=length(m);vec3 t=texture2D(L,m*.492+.5).rgb*vec3(1.02,1.,.95)*1.35;vg+=vec3(.42,.52,.72)*(.34*exp(-max(l-1.,0.)*1.5)+.10*exp(-l*.32))*om*step(1.,l);vg=mix(vg,t,smoothstep(1.02,.98,l)*om);}
  if(so.z>0.){vec2 m=(q-so.xy)/so.z;float l=length(m),x=max(l-1.,0.),a=atan(m.y,m.x),rg=.86+.14*sin(a*7.+1.)*sin(a*11.);vec3 al=vec3(1.,.80,.50)*(.95*exp(-x*1.9)+.34*exp(-x*.48)*rg+.13*exp(-x*.13));vg=1.-(1.-min(vg,1.))*(1.-min(al*ft.z,1.));vg=mix(vg,mix(vec3(1.,.985,.93),vec3(1.,.90,.62),smoothstep(.55,1.,l)),smoothstep(1.05,.93,l)*ft.z);}
  vec2 pv=(q-pal.xy)/pal.zw;vec3 nero=vec3(.027,.035,.051),fin=c*mix(.62,1.,smoothstep(1.25,.35,length((pv-.5)*vec2(1.,.95))));fin=mix(fin,nero,.58*clamp(1.-pv.y/.22,0.,1.));fin=mix(fin,nero,clamp((pv.y-.62)/.38,0.,1.));if(pal.z*dpr<R.x-2.)fin=mix(fin,nero,clamp((pv.x-.86)/.14,0.,1.));c=mix(vg,fin,fine);
  c+=(h(gl_FragCoord.xy+fract(T))-.5)*.016;gl_FragColor=vec4(c*smoothstep(0.,1.,T),ft.w);}`;
const gl = tela.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('senza webgl');
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(pr, k) }), fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, max = gl.getParameter(gl.MAX_TEXTURE_SIZE), T = {};
['N', 'G', 'Z', 'S', 'L', 'A'].forEach((n, i) => gl.uniform1i(U[n], i)); const lega = (i, f) => { if (T[f]?.x) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[f].x); } };
/* le immagini arrivano già decodificate, così il movimento non inciampa */
const prendi = f => T[f] ? T[f].p : (T[f] = {}, T[f].p = (async () => { const m = new Image(); m.src = `foto/${f}.webp`; await (m.decode ? m.decode() : new Promise((s, n) => { m.onload = s; m.onerror = n; })); let s = m; if (m.width > max) { s = document.createElement('canvas'); s.width = max; s.height = m.height * max / m.width; s.getContext('2d').drawImage(m, 0, 0, s.width, s.height); }
  const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); T[f].x = x; })());

const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x;
/* p: la stanza nella pianta (sinistra, alto, destra, basso); z: la stessa nel primo piano. v0: altezza degli occhi nella foto; v1: dove il pavimento (o il piano) tocca il muro di fondo */
const STANZE = {
  camera: { p: [83, 62, 195, 167], z: [86, 46, 423, 420], v0: .46, v1: .74 }, bagno: { p: [201, 60, 287, 141], z: [135, 45, 430, 421], v0: .47, v1: .7 }, studio: { p: [281, 60, 392, 168], z: [118, 41, 496, 416], v0: .34, v1: .56 },
  palestra: { p: [412, 62, 496, 167], z: [136, 40, 377, 403], v0: .38, v1: .6 }, cucina: { p: [80, 181, 194, 273], z: [39, 73, 404, 385], v0: .38, v1: .7 }, soggiorno: { p: [234, 173, 372, 275], z: [81, 91, 490, 393], n: [290, 222], v0: .45, v1: .7 },
  fuori: { p: [208, 286, 388, 336], z: null, n: [345, 308], v0: .36, v1: .5 },
};
for (const s of Object.values(STANZE)) { const m = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, c - a, d - b]; s.a = m(s.p); s.b = s.z ? m(s.z) : [277, 234, s.a[2], s.a[3]]; s.n ??= [s.a[0], s.a[1]]; }
const servono = s => Promise.all([prendi('s-' + s), STANZE[s].z && prendi('z-' + s)]);
let W = 0, H = 0, dpr = 1, alto = false, V = null, giro = 0, luce = 0, volo = null, visto = true, prima = 0, lento = 16, qual = 1, chiave = '', dentro = null, quadro = () => null;
export const daiQuadro = f => { quadro = f; };
function misura() {
  W = tela.clientWidth; H = tela.clientHeight; dpr = Math.min(devicePixelRatio || 1, 1.75) * qual; tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); gl.viewport(0, 0, tela.width, tela.height); chiave = ''; alto = W < H;
  /* tutta la casa sempre in vista: sotto resta posto per l'elenco, sopra per il sole */
  const su = alto ? 104 : 104, giu = alto ? 128 : 66, h = H - su - giu, sc = alto ? Math.min(h / 440, (W - 44) / 296) : Math.min(h / 296, W * .86 / 440), F = 1.1 * Math.max(W, H);
  V = { F, sc, z: F / sc, x: 281, y: 192, cx: W / 2, cy: su + h / 2, roll: alto ? Math.PI / 2 : 0, r: Math.max(27, Math.min(W, H) * .052) };
}
/* dove sta la fotografia nello schermo quando ci siamo dentro */
const fotoIn = s => { const q = quadro(s); if (q) return q; const w = W, h = H * .7, a = 1.86; return { w, h, l: w / 2 - h * a / 2, t: 0, fw: h * a, fh: h }; };
function posa(s, u) {
  const n = { F: V.F, cx: V.cx, cy: V.cy, x: V.x, y: V.y, z: V.z, tz: 0, phi: Math.PI / 2, roll: V.roll, k: 0, buio: 0, zk: 0, fine: 0, e2: 0 }; if (!s || u <= 0) return { ...n, C: [V.x, V.y, V.z] };
  const r = STANZE[s], q = fotoIn(s), F1 = .8 * q.fw, e1 = S(0, .56, u), e2 = S(.36, 1, u), d = r.a[3] * .95, yN = r.a[1] - r.a[3] / 2, hc = (r.v1 - r.v0) * q.fh / F1 * d;
  const c = [q.l + q.fw / 2, q.t + r.v0 * q.fh], F = mix(V.F, F1, e1), zm = F1 * Math.max(r.a[3] * 1.45 / q.h, r.a[2] * 1.2 / Math.min(q.w, W)), zz = Math.exp(mix(Math.log(V.z), Math.log(zm), e1)), avv = (V.z - zz) / (V.z - zm || 1);
  const R = Math.exp(mix(Math.log(zz), Math.log(d), e2)), phi = Math.PI / 2 * (1 - e2), tx = mix(V.x, r.a[0], avv), ty = mix(mix(V.y, r.a[1], avv), yN, e2), tz = hc * e2, cen = [q.w / 2, q.h * .46], ce = S(.3, .95, u);
  return { ...n, F, cx: mix(mix(V.cx, cen[0], e1), c[0], ce), cy: mix(mix(V.cy, cen[1], e1), c[1], ce), phi, roll: V.roll * (1 - S(0, .5, u)), e2, C: [tx, ty + R * Math.cos(phi), tz + R * Math.sin(phi)], k: S(.2, .74, e2), buio: S(.06, .5, u), zk: S(.3, .52, u), fine: S(.8, 1, u), buiof: S(.72, .98, u), hw: mix(66, 4000, Math.pow(S(.45, .95, e2), 3)), foto: { s, d, yN, hc, q } };
}
const unisci = (a, b, w) => { const o = { ...(w < .5 ? a : b) }; for (const k of ['F', 'cx', 'cy', 'phi', 'roll']) o[k] = mix(a[k], b[k], w); o.C = [mix(a.C[0], b.C[0], w), mix(a.C[1], b.C[1], w), Math.exp(mix(Math.log(a.C[2]), Math.log(b.C[2]), w)) * (1 + .35 * Math.sin(w * Math.PI))]; const g = Math.abs(w - .5) * 2; o.buio *= .55 + .45 * g; o.zk *= S(.2, 1, g); return o; };
const assi = p => { const c = Math.cos(p.phi), s = Math.sin(p.phi), cr = Math.cos(p.roll), sr = Math.sin(p.roll), de = [1, 0, 0], su = [0, -s, c]; return { av: [0, -c, -s], de: de.map((v, i) => v * cr + su[i] * sr), su: su.map((v, i) => v * cr - de[i] * sr) }; };
/* luna e sole girano attorno alla casa, sempre uno di fronte all'altra */
const orbita = a => { const p = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e), ax = W / 2 - (alto ? 20 : Math.max(46, (W - V.sc * 440) / 4)), sopra = V.cy - Math.max(V.r + 14, 62), sotto = H - V.cy + V.r * 3.2, c = Math.cos(a); return [V.cx + ax * p(Math.sin(a), .72), V.cy - (c > 0 ? sopra : sotto) * p(c, .8)]; };
const inPianta = ([X, Y]) => { const a = (X - V.cx) / V.sc, b = (Y - V.cy) / V.sc; return V.roll ? [V.x + b, V.y - a] : [V.x + a, V.y + b]; };
function disegna(p, alfa) {
  const { av, de, su } = assi(p), f = p.foto, r = f ? STANZE[f.s] : STANZE.camera, e = S(0, 1, giro), an = Math.PI * e, mo = orbita(an), so = orbita(an + Math.PI), zo = (p.F / Math.max(1, p.C[2])) / V.sc, via = f ? 1 - S(1.15, 2.6, zo) : 1, sp = q => [p.cx + (q[0] - V.cx) * zo, p.cy + (q[1] - V.cy) * zo];
  const M = sp(mo), O = sp(so), omb = (1 - S(.62, .95, e)) * via, q = f ? f.q : { l: 0, t: 0, fw: 1, fh: 1, w: W, h: H };
  gl.uniform2f(U.R, tela.width, tela.height); gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.F, p.F); gl.uniform1f(U.T, luce); gl.uniform1f(U.g, S(.36, .97, e)); gl.uniform1f(U.om, f ? omb : 1 - S(.62, .95, e)); gl.uniform2f(U.c0, p.cx, p.cy); gl.uniform2f(U.luna2, ...inPianta(mo)); gl.uniform2f(U.sole2, ...inPianta(so));
  gl.uniform3f(U.C, ...p.C); gl.uniform3f(U.RI, ...de); gl.uniform3f(U.UP, ...su); gl.uniform3f(U.AV, ...av); gl.uniform3f(U.mo, M[0], M[1], V.r); gl.uniform3f(U.so, O[0], O[1], V.r * mix(1.25, 1, e)); gl.uniform1f(U.buio, p.buio); gl.uniform1f(U.fine, p.fine); gl.uniform1f(U.buiof, p.buiof || 0); gl.uniform1f(U.hw, p.hw ?? 66);
  gl.uniform4f(U.za, ...r.a); gl.uniform4f(U.zb, ...r.b); gl.uniform1f(U.zk, f && r.z && T['z-' + f.s]?.x ? p.zk : 0); gl.uniform1f(U.k, f && T['s-' + f.s]?.x ? p.k : 0); if (f) { lega(2, 'z-' + f.s); lega(3, 's-' + f.s); gl.uniform4f(U.box, r.a[0] - r.a[2] / 2, f.yN, r.a[0] + r.a[2] / 2, 9999); gl.uniform3f(U.fc, r.a[0], f.yN + f.d, f.hc); gl.uniform1f(U.fv, r.v0); }
  gl.uniform4f(U.ft, .8, q.fw / q.fh, S(.02, .16, e) * via, alfa); gl.uniform4f(U.pal, 0, 0, q.w, q.h); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const pins = [...sez.querySelectorAll('.stanza')], titolo = sez.querySelector('.titolo');
const sullo = ([x, y]) => { const a = (x - V.x) * V.sc, b = (y - V.y) * V.sc; return V.roll ? [V.cx - b, V.cy + a] : [V.cx + a, V.cy + b]; };
function posaVolo(t) { const v = volo; if (!v) return dentro ? posa(dentro, 1) : posa(null, 0); if (v.tipo === 'giu') return posa(v.b, t); if (v.tipo === 'su') return posa(v.a, 1 - t); return unisci(posa(v.a, 1 - .62 * S(0, .56, t)), posa(v.b, .38 + .62 * S(.44, 1, t)), S(.26, .74, t)); }
const GIRO = fermo ? 1 : 7000;
function passo(ms) {
  requestAnimationFrame(passo); const dt = Math.min(100, ms - prima); prima = ms; if (!visto || document.hidden || !T['pianta-notte']?.x || !T['casa-pianta']?.x || !T.luna?.x || !T.giardino?.x || (document.body.classList.contains('instanza') && !volo)) return;
  if (dt < 90) { lento += (dt - lento) * .05; if (lento > 34 && qual > .55 && ms > 5000) { qual -= .15; lento = 18; misura(); } }
  luce = Math.min(1, luce + dt / 1100); if (luce > .55) giro = Math.min(1, giro + dt / GIRO); let t = volo ? Math.min(1, (ms - volo.da) / volo.dura) : 0; const ch = [luce, giro, t, volo?.b, volo?.tipo, tela.width, tela.height].join();
  sez.classList.toggle('pronta', giro > .9 && !volo && !dentro); titolo.classList.toggle('via', giro > .86 || !!volo || !!dentro);
  if (ch === chiave) return; chiave = ch; lega(0, 'pianta-notte'); lega(1, 'casa-pianta'); lega(4, 'luna'); lega(5, 'giardino');
  /* mentre vola, più scatti sovrapposti: è la scia di una vera telecamera */
  const n = volo && !fermo && t > 0 && t < 1 ? (qual > .8 ? 5 : 3) : 1; if (n > 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND);
  for (let i = 0; i < n; i++) disegna(posaVolo(n > 1 ? Math.min(1, Math.max(0, t + ((i + .5) / n - .5) * 15 / volo.dura)) : t), 1 / (i + 1));
  if (!volo) for (const q of pins) { const [x, y] = sullo(STANZE[q.dataset.stanza].n); q.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  if (volo && t >= 1) { const v = volo; volo = null; dentro = v.tipo === 'su' ? null : v.b; chiave = ''; v.fatto(); }
}
const parti = (tipo, a, b, dura) => new Promise(fatto => { giro = 1; luce = 1; chiave = ''; volo = { tipo, a, b, dura: fermo ? 1 : dura, da: performance.now(), fatto }; });
export async function tuffati(s) { await servono(s).catch(() => {}); return dentro ? parti('tra', dentro, s, 3300) : parti('giu', null, s, 2700); }
export const risali = () => dentro ? parti('su', dentro, null, 2000) : Promise.resolve();
/* si può toccare anche la stanza, non solo il nome */
export const stanzaIn = (X, Y) => { if (giro < .5 || volo || dentro) return null; for (const k in STANZE) { const [a, b, c, d] = STANZE[k].p, p = sullo([a - 6, b - 6]), q = sullo([c + 6, d + 6]); if (X > Math.min(p[0], q[0]) && X < Math.max(p[0], q[0]) && Y > Math.min(p[1], q[1]) && Y < Math.max(p[1], q[1])) return k; } return null; };
new IntersectionObserver(v => { visto = v[0].isIntersecting; }).observe(sez); addEventListener('resize', misura); misura();
Promise.all(['pianta-notte', 'casa-pianta', 'giardino', 'luna'].map(prendi)).then(async () => { for (const k in STANZE) await servono(k).catch(() => {}); }); requestAnimationFrame(passo);
