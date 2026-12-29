/* Chi siamo: una sola luce diventa un anello, un groviglio, un ecosistema, una costruzione e infine la parola Life.
   Ogni sezione ha un riquadro .figura[data-forma]: le luci ci vanno dentro e passano da una forma all'altra con lo scorrimento. */
const tela = document.getElementById('luci'), g = tela.getContext('webgl', { alpha: false, antialias: false }), box = [...document.querySelectorAll('.figura')], entra = [...document.querySelectorAll('.entra')];
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, N = innerWidth < 760 ? 5200 : 9000, PI = Math.PI, S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
let seme = 7; const R = () => ((seme = (seme * 16807) % 2147483647) - 1) / 2147483646, G = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(2 * PI * R());
const forma = fn => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(fn(i, i / N), i * 3); return a; };
const cerchio = (r, y = 0, s = .008) => { const a = R() * 2 * PI; return [Math.cos(a) * r + G() * s, y + G() * s, Math.sin(a) * r + G() * s]; };
const FORME = {
  /* una luce sola, che respira */
  punto: () => forma(() => { const r = Math.pow(R(), 3.2) * .95 + .004, a = R() * 2 * PI, c = R() * 2 - 1, q = Math.sqrt(1 - c * c); return [Math.cos(a) * q * r, c * r, Math.sin(a) * q * r]; }),
  /* un anello attorno alla persona */
  anello: () => forma(() => { const a = R() * 2 * PI, r = 1.03 + Math.abs(G()) * (R() < .8 ? .012 : .1); return [Math.cos(a) * r, Math.sin(a) * r, G() * .03]; }),
  /* troppe cose insieme: un filo aggrovigliato */
  groviglio: () => forma((i, t) => { const u = t * 2 * PI * 9, k = .8; return [k * (Math.sin(u * 1.13) * .62 + Math.sin(u * 2.71 + 1) * .42) + G() * .006, k * (Math.cos(u * 1.37 + 2) * .62 + Math.sin(u * 3.19) * .4) + G() * .006, k * (Math.sin(u * 1.71 + 4) * .6 + Math.cos(u * 2.33) * .4) + G() * .006]; }),
  /* un centro e tante parti, tutte collegate */
  ecosistema: () => { const n = Array.from({ length: 10 }, (_, i) => { const y = .86 - i / 9 * 1.72, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * q * .95, y * .95, Math.sin(a) * q * .95]; }), fili = [];
    n.forEach((u, i) => n.map((v, j) => [Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]), j]).sort((x, y) => x[0] - y[0]).slice(1, 4).forEach(([, j]) => fili.some(f => f[0] === j && f[1] === i) || fili.push([i, j]))); n.push([0, 0, 0]); const raggi = n.length - 1;
    return forma(() => { const q = R(); if (q < .42) { const c = R() < .26 ? raggi : Math.floor(R() * raggi), r = (c === raggi ? .17 : .066) * Math.cbrt(R()), a = R() * 2 * PI, z = R() * 2 - 1, s = Math.sqrt(1 - z * z); return [n[c][0] + Math.cos(a) * s * r, n[c][1] + z * r, n[c][2] + Math.sin(a) * s * r]; }
      const [i, j] = q < .66 ? [Math.floor(R() * raggi), raggi] : fili[Math.floor(R() * fili.length)], k = R(); return [0, 1, 2].map(d => mix(n[i][d], n[j][d], k) + G() * .003); }); },
  /* un passo alla volta: una scala che sale girando */
  passi: () => forma(() => { const k = Math.floor(R() * 22), a = k / 22 * 2 * PI * 1.35, y = -.84 + k / 21 * 1.68, q = R(), l = .2, bordo = v => { const r = mix(.26, .92, v); return r; };
    let u = R(), v = R(); if (q < .3) u = 0; else if (q < .6) u = 1; else if (q < .72) v = 0; else if (q < .9) v = 1; const w = a + u * l, r = bordo(v); return [Math.cos(w) * r + G() * .003, y + G() * .003, Math.sin(w) * r + G() * .003]; }),
  /* tutte le luci insieme */
  life: () => { const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 900; c.height = 300; x.font = '600 270px Jost,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; try { x.letterSpacing = '56px'; } catch {} x.fillText('LIFE', 478, 165); const d = x.getImageData(0, 0, 900, 300).data, v = []; for (let y = 0; y < 300; y += 2) for (let q = 0; q < 900; q += 2) if (d[(y * 900 + q) * 4 + 3] > 128) v.push([q, y]);
    return forma(() => { const [q, y] = v[Math.floor(R() * v.length)], s = R() < .93 ? .003 : .09; return [(q + R() * 2 - 450) / 450 + G() * s, (150 - y - R() * 2) / 450 + G() * s, G() * .02]; }); },
};
const GIRO = { punto: [.12, 0], anello: [0, 0], groviglio: [.16, .25], ecosistema: [.13, .2], passi: [.14, .34], life: [0, 0] };
if (g) avvia();
async function avvia() {
  try { await document.fonts.load('600 270px Jost'); } catch {}
  const sh = (k, c) => { const x = g.createShader(k); g.shaderSource(x, c); g.compileShader(x); return x; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, `attribute vec3 a,b;attribute vec4 s;uniform vec2 V,C;uniform float r,k,t,d,ga,gb,ia,ib,polv,forza;varying vec4 c;
vec3 giro(vec3 p,float y,float x){float n=sin(y),m=cos(y);p.xz=mat2(m,-n,n,m)*p.xz;n=sin(x);m=cos(x);p.yz=mat2(m,n,-n,m)*p.yz;return p;}
void main(){vec2 px;float z,l;
 if(polv>.5){px=vec2(fract(a.x+t*.002*(s.x+.3)),fract(a.y+t*.003*s.y))*V;z=1.;l=.10+.22*s.z*(.6+.4*sin(t*(.4+s.x)+s.w*40.));gl_PointSize=(1.2+2.2*s.x*s.x)*d;}
 else{float q=smoothstep(s.x*.4,s.x*.4+.6,k),m=sin(q*3.14159);vec3 P=mix(giro(a,ga,ia),giro(b,gb,ib),q);P+=(s.yzw-.5)*m*vec3(1.1,1.1,.8);P+=sin(t*vec3(.5,.43,.37)+s.yzw*40.)*.007;z=2.6/(2.6-P.z);px=C+vec2(P.x,-P.y)*r*z;l=(.34+.5*s.y)*mix(.55,1.35,clamp((P.z+1.)*.5,0.,1.))*(.85+.15*sin(t*1.3+s.w*50.));gl_PointSize=(1.5+3.*s.w*s.w*s.w)*d*z*clamp(r/(300.*d),.62,1.15);}
 gl_Position=vec4(px/V*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);vec3 o=mix(vec3(1.,.55,.22),vec3(1.,.93,.8),s.z);c=vec4(o*l*forza,1.);}`));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, 'precision mediump float;varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*pow(max(0.,1.-r),1.3)*1.7,1.);}'));
  g.linkProgram(p); g.useProgram(p); const A = k => g.getAttribLocation(p, k), U = {}; for (const k of ['V', 'C', 'r', 'k', 't', 'd', 'ga', 'gb', 'ia', 'ib', 'polv', 'forza']) U[k] = g.getUniformLocation(p, k);
  const carica = d => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); return b; }, usa = (b, l, n) => { g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 0, 0); };
  const semi = new Float32Array(N * 4).map(R), nomi = box.map(e => e.dataset.forma), F = nomi.map(n => carica(FORME[n]())), polvere = carica(new Float32Array(N * 3).map(R)); usa(carica(semi), A('s'), 4);
  /* il bagliore attorno alla prima luce */
  const q = g.createProgram(); g.attachShader(q, sh(g.VERTEX_SHADER, 'attribute vec2 v;varying vec2 u;uniform vec2 V,C;uniform float r;void main(){u=v;gl_Position=vec4((C+v*r)/V*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}')); g.attachShader(q, sh(g.FRAGMENT_SHADER, 'precision highp float;varying vec2 u;uniform float f;void main(){float r=length(u),b=max(0.,1.-r);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)/255.;gl_FragColor=vec4((vec3(1.,.5,.16)*b*b*b*.5+vec3(1.,.86,.62)*pow(b,14.)*1.5)*f+n*b,1.);}')); g.linkProgram(q); const Q = k => g.getUniformLocation(q, k), qv = g.getAttribLocation(q, 'v'), quad = carica(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), BAGL = { punto: 1, anello: .42, groviglio: .12, ecosistema: .34, passi: .05, life: .05 };
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.clearColor(0, 0, 0, 1); let W = 0, H = 0, D = 1, pos = null, prima = 0, x = 0, y = 0;
  const passo = ms => {
    requestAnimationFrame(passo); if (document.hidden) return; const w = tela.clientWidth, h = tela.clientHeight; if (w !== W || h !== H) { W = w; H = h; D = Math.min(devicePixelRatio || 1, 2); tela.width = w * D; tela.height = h * D; g.viewport(0, 0, tela.width, tela.height); }
    const dt = Math.min(60, ms - prima || 16), t = fermo ? 0 : ms / 1000, c = box.map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }); prima = ms;
    let m = 0; const meta = innerHeight * (W < H ? .36 : .5); while (m < c.length - 1 && c[m + 1].y < meta) m++; if (m < c.length - 1) m += Math.min(1, Math.max(0, (meta - c[m].y) / (c[m + 1].y - c[m].y)));
    pos = pos === null || fermo ? m : mix(pos, m, 1 - Math.exp(-dt / 140));
    const i = Math.min(c.length - 2, Math.floor(pos)), k = S((pos - i - .16) / .68), a = c[i], b = c[i + 1], C = [mix(a.x, b.x, k) * D, mix(a.y, b.y, k) * D], r = mix(a.r, b.r, k) * D, na = nomi[i], nb = nomi[i + 1];
    g.clear(g.COLOR_BUFFER_BIT); g.useProgram(q); usa(quad, qv, 2); g.uniform2f(Q('V'), tela.width, tela.height); g.uniform2f(Q('C'), ...C); g.uniform1f(Q('r'), r * 1.5); g.uniform1f(Q('f'), mix(BAGL[na], BAGL[nb], k) * (1 + .07 * Math.sin(t * .9))); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.useProgram(p); usa(F[i], A('a'), 3); usa(F[i + 1], A('b'), 3); usa(semiB, A('s'), 4); g.uniform2f(U.V, tela.width, tela.height); g.uniform2f(U.C, ...C); g.uniform1f(U.r, r); g.uniform1f(U.k, k); g.uniform1f(U.t, t); g.uniform1f(U.d, D);
    const an = n => GIRO[n][0] ? t * GIRO[n][0] : Math.sin(t * .4) * .1; g.uniform1f(U.ga, an(na)); g.uniform1f(U.gb, an(nb)); g.uniform1f(U.ia, GIRO[na][1]); g.uniform1f(U.ib, GIRO[nb][1]); g.uniform1f(U.polv, 0); g.uniform1f(U.forza, 1 + .45 * (na === 'life' ? 1 - k : nb === 'life' ? k : 0)); g.drawArrays(g.POINTS, 0, N);
    usa(polvere, A('a'), 3); g.uniform1f(U.polv, 1); g.drawArrays(g.POINTS, 0, W < H ? 110 : 260);
    for (const e of entra) { const z = e.getBoundingClientRect(), o = fermo ? 1 : S((innerHeight * .98 - z.top) / (innerHeight * .24)); e.style.opacity = o.toFixed(3); e.style.transform = o < 1 ? `translateY(${((1 - o) * 44).toFixed(1)}px)` : ''; }
  };
  const semiB = carica(semi); requestAnimationFrame(passo); tela.addEventListener('webglcontextlost', () => location.reload());
}
