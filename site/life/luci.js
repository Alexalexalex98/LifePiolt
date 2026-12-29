/* Chi siamo: si parte da una vera foto del cosmo (la nebulosa Gum 29 con l'ammasso Westerlund 2, Hubble). Le stelle della foto sono state staccate
   una per una, con il loro posto e il loro colore (foto/stelle.bin), e dietro resta la nebulosa. La pagina non scende: scorrendo sono quelle stesse stelle
   a partire e a raccontare una storia, dallo stress alla calma (foto/figure.bin, creato da site/figure/figure.py): una persona sola che alza lo sguardo, un groviglio
   sopra la testa che si scioglie in una linea calma, un albero, persone che salgono per mano, una famiglia sotto la parola Life.
   Mai uno sciame in mezzo: ognuna vola dal suo posto al posto nuovo. Una sezione può avere più figure (data-forma con più nomi).
   Senza WebGL, o con le animazioni ridotte, la pagina resta un normale testo da scorrere. */
const tela = document.getElementById('luci'), g = tela.getContext('webgl', { alpha: false, antialias: false }), scene = [...document.querySelectorAll('.atto')], piede = document.querySelector('footer'), cenno = document.querySelector('.cenno');
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, stretto = innerWidth < 760, N = stretto ? 9000 : 16000, CIELO = stretto ? 1500 : 3200, M = stretto ? 2200 : 3600, PI = Math.PI;
const mix = (a, b, k) => a + (b - a) * k, S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let seme = 11; const R = () => ((seme = (seme * 16807) % 2147483647) - 1) / 2147483646, G = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(2 * PI * R());
/* ogni stella: x, y, z e un numero che dice quanto brilla (parte intera, 0-9) e di che colore è (decimali: 0 arancio, .5 bianco, .95 azzurro) */
const luce = (b, c) => Math.min(9, Math.max(0, Math.round(b))) + Math.min(.95, Math.max(0, c)), forma = fn => { const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) a.set(fn(i / N), i * 4); return a; };
/* l'ordine delle figure dentro foto/figure.bin, 16000 stelle ciascuna */
const FIGURE = ['persona', 'groviglio', 'sciolto', 'albero', 'salita', 'famiglia'];
const FORME = {
  /* le stelle della foto, ognuna al suo posto; le altre sono granelli quasi invisibili sparsi nella nebulosa */
  universo: () => { const q = quadro(), dentro = []; for (let i = 0; i < foto.length / 8; i++) { const o = i * 8, x = (foto[o] + foto[o + 1] * 256) / 65535, y = (foto[o + 2] + foto[o + 3] * 256) / 65535, X = q.x + x * q.w, Y = q.y + y * q.h; if (X > -W * .04 && X < W * 1.04 && Y > -H * .04 && Y < H * 1.04) dentro.push([X, Y, foto[o + 4], foto[o + 5], foto[o + 6], foto[o + 7]]); }
    tinte = new Float32Array(N * 3); let i = 0; return forma(() => { const s = dentro[i], v = s ?? [R() * W, R() * H, 0, ...(dentro[Math.floor(R() * dentro.length)] ?? [0, 0, 0, 255, 240, 220]).slice(3)]; tinte.set(v.slice(3).map(z => Math.pow(z / 255, 1.7)), i++ * 3); return [v[0] / W * 2 - 1, 1 - v[1] / H * 2, 0, luce(s ? 1.4 + Math.pow(s[2] / 255, .8) * 7.6 : .4, .5)]; }); },
};
FIGURE.forEach((n, f) => { FORME[n] = () => { let i = f * 16000 * 6 - 6; return forma(() => { i += 6; const l = figure.getUint8(i + 5); return [figure.getInt16(i, true) / 32767 * 1.5, figure.getInt16(i + 2, true) / 32767 * 1.5, figure.getInt8(i + 4) / 127 * 1.2, luce(l >> 4, (l & 15) / 15 * .95)]; }); }; });
/* dove cade la foto sullo schermo: lo riempie sempre tutto */
let foto = null, tinte = null, figure = null;
const quadro = () => { const s = Math.max(W / 1600, H / 1200) * 1.04, w = 1600 * s, h = 1200 * s, fx = W > H ? .5 : .47, fy = W > H ? .47 : .5; return { x: Math.min(0, Math.max(W - w, W / 2 - fx * w)), y: Math.min(0, Math.max(H - h, H / 2 - fy * h)), w, h }; };
/* le stelle si mettono in fila per colonne, dal basso in alto: così ognuna va verso un posto vicino e non si incrociano a caso */
const ordina = (a, n, [cx, cy, rx, ry]) => { const k = a.length / n, v = Array.from({ length: n }, (_, i) => { return [i, cx + a[i * k] * rx, cy - a[i * k + 1] * ry]; }), col = Math.round(Math.sqrt(n) * .8), per = Math.ceil(n / col), o = []; v.sort((p, q) => p[1] - q[1]); for (let c = 0; c < n; c += per) o.push(...v.slice(c, c + per).sort((p, q) => q[2] - p[2])); return o.map(p => p[0]); };
const riordina = (a, k, o) => { const b = new Float32Array(a.length); o.forEach((i, j) => { for (let d = 0; d < k; d++) b[j * k + d] = a[i * k + d]; }); return b; };
/* quanto ondeggia ogni figura, appena */
const ONDA = { universo: 0, persona: .22, groviglio: .1, sciolto: .1, albero: .12, salita: .08, famiglia: .08 };
let W = 0, H = 0, D = 1, qual = 1;
const posto = f => { const l = W > H, basso = H < (l ? 520 : 700); if (f === 'universo') return [W / 2, H / 2, W / 2, H / 2]; const r = (l ? Math.min(W * .235, H * (basso ? .33 : .37)) : Math.min(W * .4, H * (basso ? .16 : .185))); return [l ? W * .725 : W / 2, l ? H * (basso ? .56 : .52) : H * (basso ? .255 : .275), r, r]; };
/* più la forma è piccola, più le stelle sono fitte: si abbassa un po' la luce */
const forza = (f, r) => f === 'universo' ? 1 : Math.min(1.35, Math.max(.6, r / 300 * (stretto ? 1.35 : 1.2)));
if (g) { if (!fermo) document.body.classList.add('vivo'); avvia(); }
async function avvia() {
  const cielo = new Image(); cielo.src = 'foto/nebulosa.webp'; const intera = new Image(); intera.src = 'foto/cosmo.webp';
  try { const dati = u => fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }), [b, d] = await Promise.all([dati('foto/stelle.bin'), dati('foto/figure.bin'), cielo.decode(), intera.decode(), document.fonts.load('400 80px Jost')]); foto = new Uint8Array(b); figure = new DataView(d); } catch { document.body.classList.remove('vivo'); return; }
  W = tela.clientWidth; H = tela.clientHeight;
  const vivo = !fermo; document.body.classList.add('pronto');
  const sh = (k, c) => { const x = g.createShader(k); g.shaderSource(x, c); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const p = g.createProgram(), U = {}; g.attachShader(p, sh(g.VERTEX_SHADER, v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.linkProgram(p); return { usa: () => g.useProgram(p), uno: (k, v) => g.uniform1i(g.getUniformLocation(p, k), v), a: k => g.getAttribLocation(p, k), f: (k, ...v) => g[`uniform${v.length}f`](U[k] ??= g.getUniformLocation(p, k), ...v) }; };
  const COL = 'vec3 col(float c){return c<.5?mix(vec3(1.,.6,.3),vec3(1.,.93,.84),c*2.):mix(vec3(1.,.93,.84),vec3(.5,.7,1.),c*2.-1.);}', VAR = 'varying vec3 c;varying float w;', FINE = 'gl_Position=vec4(px/V*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);';
  /* una stella: nucleo, alone e, se è grande, i quattro raggi */
  const STELLA = 'precision mediump float;' + VAR + 'void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),b=max(0.,1.-r),l=pow(b,mix(1.4,3.,w))*mix(1.5,1.,w)+w*exp(-r*r*70.)*1.6;vec2 a=abs(p);l+=w*.55*b*b*(exp(-a.x*34.)+exp(-a.y*34.));gl_FragColor=vec4(c*l,1.);}';
  const PF = prog(`attribute vec4 a,b,s;attribute vec3 ti;uniform vec2 V,ca,cb,ra,rb;uniform vec4 lim;uniform float k,t,d,ga,gb,la,lb,nero;${VAR}${COL}
vec3 giro(vec3 p,float y){float n=sin(y),m=cos(y);p.xz=mat2(m,-n,n,m)*p.xz;return p;}
void main(){vec3 A=giro(a.xyz,ga),B=giro(b.xyz,gb);float za=3./(3.-A.z),zb=3./(3.-B.z);vec2 pa=ca+vec2(A.x,-A.y)*ra*za,pb=cb+vec2(B.x,-B.y)*rb*zb;
 /* ogni stella parte quando tocca a lei: la figura nuova si costruisce dal basso (o da sinistra) mentre quella vecchia si smonta */
 float turno=clamp(lim.z>.5?(pb.x-lim.x)/lim.y:(lim.x-pb.y)/lim.y,0.,1.)*.46+s.x*.12,q=clamp((k-turno)/.42,0.,1.);q=q*q*q*(q*(6.*q-15.)+10.);
 vec2 v=pb-pa,px=mix(pa,pb,q)+vec2(-v.y,v.x)*sin(q*3.14159)*(s.y-.5)*.16+sin(t*vec2(.31,.27)+s.yz*40.)*.9*d*(1.-step(.5,nero)*(1.-q));
 float br=mix(floor(a.w),floor(b.w),q),z=mix(A.z,B.z,q);c=mix(ti,col(fract(b.w)),.6*q);if(nero<.5)c=mix(ti,col(mix(fract(a.w),fract(b.w),q)),.6);float tw=.82+.18*sin(t*(.6+2.*s.y)+s.w*50.);w=smoothstep(5.2,8.6,br);
 c*=mix(la,lb,q)*(.13+.13*br)*tw*mix(.6,1.25,clamp(z*.5+.5,0.,1.));gl_PointSize=(1.5+.42*br+w*19.)*d;${FINE}}`, STELLA);
  /* il cielo dietro: a ogni passaggio ci si avanza un po' dentro */
  const PC = prog(`attribute vec4 s;uniform vec2 V,m;uniform float t,d,av;${VAR}${COL}void main(){float z=fract(s.z-av*.22-t*.0016);vec2 px=V*.5+(s.xy-.5)*V*(.62/(z+.16))+m*(1.-z)*d;c=col(fract(s.w*7.3))*(.1+.5*fract(s.w*31.))*smoothstep(0.,.18,z)*smoothstep(1.,.7,z)*(.8+.2*sin(t*(.5+s.w)+s.x*60.))*(.35+.65*smoothstep(0.,1.,av));w=step(.985,s.w);c*=1.+w*.7;gl_PointSize=(1.2+1.9*(1.-z)+w*13.)*d;${FINE}}`, STELLA);
  /* le stelle che vanno a comporre un titolo e poi se ne vanno */
  const PT = prog(`attribute vec2 a,b;attribute vec4 s;uniform vec2 V;uniform vec2 lim;uniform float k,t,d,f;${VAR}${COL}void main(){float q=clamp((k-clamp((b.x-lim.x)/lim.y,0.,1.)*.44-s.x*.12)/.44,0.,1.);q=q*q*q*(q*(6.*q-15.)+10.);vec2 e=b-a,px=(mix(a,b,q)+vec2(-e.y,e.x)*sin(q*3.14159)*(s.y-.5)*.22)*d;c=col(.35+.55*s.w)*f*(.75+.25*sin(t*2.+s.z*40.));w=0.;gl_PointSize=(1.7+1.4*s.w)*d;${FINE}}`, STELLA);
  const VQ = 'attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(a,0.,1.);}', RUM = 'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
  const PV = prog(VQ, `precision highp float;varying vec2 u;uniform vec2 V,m,o,e;uniform float av,t,f,foto;uniform sampler2D N,I;${RUM}void main(){vec2 s=vec2(u.x,-u.y)*.5+.5,z=vec2(.6,.42),p=(s*V-o)/e;p=z+(p-z)/(1.+.10*av)+m;p=clamp(p,.001,.999);vec3 c=texture2D(N,p).rgb;if(foto>0.)c=mix(c,texture2D(I,p).rgb*1.05,foto);float sc=exp(-dot((s-.5)*vec2(1.5,2.1),(s-.5)*vec2(1.5,2.1))*2.2);c*=mix(f,f*(.95-.42*sc),1.-smoothstep(0.,1.,av));gl_FragColor=vec4(c+(h(gl_FragCoord.xy+fract(t))-.5)/200.,1.);}`);
  const carica = (d, b = g.createBuffer()) => { g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); return b; }, usa = (b, l, n) => { g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 0, 0); };
  const quad = carica(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), semi = carica(new Float32Array(Math.max(N, CIELO, M) * 4).map(R)), tappe = scene.flatMap((e, i) => e.dataset.forma.split(' ').map(f => [f, i])), nomi = tappe.map(p => p[0]), sua = tappe.map(p => p[1]), inizio = scene.map((_, i) => sua.indexOf(i)), ultima = scene.map((_, i) => sua.lastIndexOf(i)), F = nomi.map(() => g.createBuffer()), colori = g.createBuffer();
  let taglio = 0; const costruisci = () => { taglio = W / H; nomi.forEach((n, i) => { const a = FORME[n](), o = ordina(a, N, posto(n)); carica(riordina(a, 4, o), F[i]); if (!i) carica(riordina(tinte, 3, o), colori); }); };
  /* 0: la nebulosa senza stelle; 1: la foto intera, che si vede da fermi all'inizio */
  [cielo, intera].forEach((m, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); }); PV.usa(); PV.uno('I', 1);
  /* ogni parola diventa un pezzetto a sé, così può arrivare per conto suo */
  const parole = scene.map(e => { if (!vivo) return []; const v = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n = []; while (r.nextNode()) if (r.currentNode.data.trim() && !r.currentNode.parentElement.closest('h1,h2,.az,.manca')) n.push(r.currentNode);
    for (const x of n) { const f = document.createDocumentFragment(); for (const w of x.data.split(/(\s+)/)) if (w.trim()) { const s = document.createElement('span'); s.className = 'par'; s.textContent = w; f.append(s); v.push(s); } else f.append(w); x.replaceWith(f); } v.push(...e.querySelectorAll('.manca,.az>*')); return v.map(el => ({ el, x: G() * 26, y: G() * 26 })); });
  const titoli = scene.map(e => e.querySelector('h1,h2')), semiT = Array.from({ length: M * 2 }, R), buf = scene.map(() => g.createBuffer());
  /* dove cadono le lettere di ogni titolo, in punti dello schermo */
  const larghi = [];
  function leggiTitoli() { if (!vivo) return; const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); titoli.forEach((e, i) => { const q = e.getBoundingClientRect(), st = getComputedStyle(e), k = 2; c.width = Math.ceil(q.width + 40) * k; c.height = Math.ceil(q.height + 40) * k; x.scale(k, k); x.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; x.textBaseline = 'alphabetic'; const su = x.measureText('H').fontBoundingBoxAscent, t = e.firstChild, r = document.createRange();
    for (let j = 0; j < t.data.length; j++) { r.setStart(t, j); r.setEnd(t, j + 1); const b = r.getBoundingClientRect(); if (b.width) x.fillText(t.data[j], b.left - q.left + 20, b.top - q.top + 20 + su); }
    const d = x.getImageData(0, 0, c.width, c.height).data, v = []; for (let y = 0; y < c.height; y++) for (let z = 0; z < c.width; z++) if (d[(y * c.width + z) * 4 + 3] > 120) v.push(z / k - 20 + q.left, y / k - 20 + q.top); const n = v.length / 2, a = new Float32Array(M * 2); for (let j = 0; j < M; j++) { const o = Math.floor(semiT[j] * n) * 2; a[j * 2] = v[o]; a[j * 2 + 1] = v[o + 1]; } carica(riordina(a, 2, ordina(Float32Array.from({ length: M * 3 }, (_, j) => j % 3 < 2 ? a[Math.floor(j / 3) * 2 + j % 3] * (j % 3 ? -1 : 1) : 0), M, [0, 0, 1, 1])), buf[i]); larghi[i] = [q.left, Math.max(1, q.width)]; }); }
  const misura = () => { W = tela.clientWidth; H = tela.clientHeight; D = Math.min(devicePixelRatio || 1, 2) * qual; tela.width = W * D; tela.height = H * D; for (const e of scene) for (const s of e.querySelectorAll('.par,.manca,.az>*')) s.style.transform = ''; if (Math.abs(W / H - taglio) > .02) costruisci(); leggiTitoli(); visto.fill(-1); };
  const visto = scene.map(() => -1); let pos = null, prima = 0, ultimo = -1, mosso = 0, lento = 16, mx = 0, my = 0, px = 0, py = 0, larga = 0, alta = 0;
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
  const max = nomi.length - 1, quanto = () => vivo ? Math.min(max, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * max)) : 0;
  if (vivo) document.addEventListener('focusin', e => { const i = scene.findIndex(s => s.contains(e.target)); if (i >= 0 && (quanto() < inizio[i] - .3 || quanto() > ultima[i] + .3)) scrollTo(0, ultima[i] / max * (document.documentElement.scrollHeight - innerHeight)); });
  const passo = ms => {
    requestAnimationFrame(passo); if (document.hidden) return; const dt = Math.min(60, ms - prima || 16); prima = ms;
    if (dt < 58 && ms > 3000) { lento += (dt - lento) * .04; if (lento > 32 && qual > .55) { qual -= .15; lento = 18; larga = 0; } }
    /* la barra degli indirizzi del telefono cambia solo l'altezza: non serve ricalcolare */
    if (tela.clientWidth !== larga || tela.clientHeight !== alta) { larga = tela.clientWidth; alta = tela.clientHeight; misura(); }
    const t = vivo ? ms / 1000 : 0, u = quanto(); if (Math.abs(u - ultimo) > .0005) { ultimo = u; mosso = ms; }
    /* chi si ferma a metà non resta nel vuoto: le stelle finiscono da sole la forma più vicina */
    const meta = ms - mosso > 320 ? Math.round(u) : u; pos = pos === null ? meta : mix(pos, meta, 1 - Math.exp(-dt / (ms - mosso > 320 ? 620 : 170))); mx += (px - mx) * .05; my += (py - my) * .05;
    const i = Math.min(max - 1, Math.floor(pos)), z = pos - i, k = Math.min(1, Math.max(0, (z - .1) / .8)), kd = S(.1, .9, z), na = nomi[i], nb = nomi[i + 1], av = i + kd, a = posto(na), b = posto(nb), V = [tela.width, tela.height];
    g.viewport(0, 0, ...V); g.disable(g.BLEND); PV.usa(); usa(quad, PV.a('a'), 2); const Q = quadro(); PV.f('V', W, H); PV.f('o', Q.x, Q.y); PV.f('e', Q.w, Q.h); PV.f('m', mx * 16 / Q.w, my * 16 / Q.h); PV.f('av', av); const ferma = 1 - S(.01, .12, pos); PV.f('foto', ferma); PV.f('t', t); PV.f('f', mix(.46, .24, S(0, 1, av))); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.enable(g.BLEND);
    PC.usa(); usa(semi, PC.a('s'), 4); PC.f('V', ...V); PC.f('m', -mx * 34, -my * 34); PC.f('t', t); PC.f('d', D); PC.f('av', av); g.drawArrays(g.POINTS, 0, CIELO);
    PF.usa(); usa(F[i], PF.a('a'), 4); usa(F[i + 1], PF.a('b'), 4); usa(semi, PF.a('s'), 4); usa(colori, PF.a('ti'), 3); PF.f('nero', na === 'universo' ? 1 : 0); PF.f('lim', nb === 'salita' ? (b[0] - b[2]) * D : (b[1] + b[3] * 1.02) * D, 2.05 * b[3] * D, nb === 'salita' ? 1 : 0, 0); PF.f('V', ...V); PF.f('ca', (a[0] - mx * 16) * D, (a[1] - my * 16) * D); PF.f('cb', (b[0] - mx * 16) * D, (b[1] - my * 16) * D); PF.f('ra', a[2] * D, a[3] * D); PF.f('rb', b[2] * D, b[3] * D); PF.f('k', k); PF.f('la', forza(na, a[2]) * (na === 'universo' ? 1.05 - .85 * ferma : 1)); PF.f('lb', forza(nb, b[2])); PF.f('t', t); PF.f('d', D);
    const an = n => Math.sin(t * .35) * ONDA[n]; PF.f('ga', an(na)); PF.f('gb', an(nb)); g.drawArrays(g.POINTS, 0, N);
    if (!vivo) return;
    /* i titoli: le stelle che formavano il vecchio vanno a scrivere il nuovo, da sinistra a destra */
    const sa = sua[i], sb = sua[i + 1], la = larghi[sb]; if (sa !== sb) { PT.usa(); usa(buf[sa], PT.a('a'), 2); usa(buf[sb], PT.a('b'), 2); usa(semi, PT.a('s'), 4); PT.f('V', ...V); PT.f('lim', ...la); PT.f('k', k); PT.f('t', t); PT.f('d', D); PT.f('f', mix(.3, .95, S(.02, .16, z) * (1 - S(.88, .99, z)))); g.drawArrays(g.POINTS, 0, M); }
    scene.forEach((e, j) => { const x = Math.max(inizio[j] - pos, pos - ultima[j], 0), f = Math.round(Math.min(1, x) * 500) / 500; if (f === visto[j]) return; visto[j] = f; e.style.visibility = f < .34 ? 'visible' : ''; e.classList.toggle('qui', f < .2); const o = 1 - S(.03, .15, f); titoli[j].style.opacity = o;
      parole[j].forEach((p, n, v) => { const q = 1 - S(0, 1, (f - .04 - .14 * (1 - n / v.length)) / .14); p.el.style.opacity = q.toFixed(3); p.el.style.transform = q < 1 ? `translate(${(p.x * (1 - q) * .5).toFixed(1)}px,${(p.y * (1 - q) * .5).toFixed(1)}px)` : ''; }); });
    const fine = S(max - .25, max - .02, pos); piede.style.opacity = fine; piede.style.pointerEvents = fine > .5 ? 'auto' : 'none'; cenno.style.opacity = 1 - S(.02, .2, pos);
  };
  requestAnimationFrame(passo); tela.addEventListener('webglcontextlost', () => location.reload());
}
