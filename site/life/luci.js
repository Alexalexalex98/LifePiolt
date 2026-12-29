/* Chi siamo: un universo di stelle e galassie che riempie lo schermo e resta fermo. Scorrendo la pagina non scende:
   le stelle si riorganizzano (una persona, un buco nero, galassie collegate, una scala, la parola Life) e anche i titoli nascono dalle stelle.
   Senza WebGL, o con le animazioni ridotte, la pagina resta un normale testo da scorrere. */
const tela = document.getElementById('luci'), g = tela.getContext('webgl', { alpha: false, antialias: false }), scene = [...document.querySelectorAll('.atto')], piede = document.querySelector('footer'), cenno = document.querySelector('.cenno');
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, stretto = innerWidth < 760, N = stretto ? 9000 : 16000, CIELO = stretto ? 1500 : 3200, M = stretto ? 2200 : 3600, PI = Math.PI;
const mix = (a, b, k) => a + (b - a) * k, S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let seme = 11; const R = () => ((seme = (seme * 16807) % 2147483647) - 1) / 2147483646, G = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(2 * PI * R());
/* ogni stella: x, y, z e un numero che dice quanto brilla (parte intera, 0-9) e di che colore è (decimali: 0 arancio, .5 bianco, .95 azzurro) */
const luce = (b, c) => Math.min(9, Math.max(0, Math.round(b))) + Math.min(.95, Math.max(0, c)), forma = fn => { const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) a.set(fn(i / N), i * 4); return a; }, FISSA = 10;
const gira = ([x, y, z], a, b) => { let c = Math.cos(a), s = Math.sin(a); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(b); s = Math.sin(b); return [x * c - y * s, x * s + y * c, z]; };
/* una galassia a spirale di raggio r */
const spirale = (r, bracci = 2) => { const q = R(); if (q < .3) { const d = Math.abs(G()) * .1 * r, a = R() * 2 * PI; return [Math.cos(a) * d, G() * .03 * r, Math.sin(a) * d, luce(3 + R() * 2, .1 + R() * .25)]; }
  const u = Math.pow(R(), .7), a = u * 5.2 + Math.floor(R() * bracci) / bracci * 2 * PI + G() * .2, d = r * (.1 + u * .95) + G() * .035 * r; return [Math.cos(a) * d, G() * .02 * r, Math.sin(a) * d, luce(1 + R() * 2.4, .3 + u * .5 + G() * .1)]; };
const sfera = r => { const a = R() * 2 * PI, z = R() * 2 - 1, s = Math.sqrt(1 - z * z); r *= Math.cbrt(R()); return [Math.cos(a) * s * r, z * r, Math.sin(a) * s * r]; };
const FORME = {
  universo: () => { const L = innerWidth / innerHeight, gal = L > 1 ? [[-.74, .5, .2, 1.1, .5], [.72, .46, .27, .95, -.6], [-.56, -.62, .24, .7, -.35], [.62, -.6, .17, 1.25, .8], [.05, .8, .1, .5, .3], [-.95, -.1, .1, 1.2, 1.2]] : [[-.5, .64, .17, 1.05, .5], [.55, .5, .14, .8, -.6], [.42, -.55, .2, .8, -.4], [-.55, -.66, .12, 1.2, .9]];
    return forma(t => { if (t < .5) { const c = gal[Math.min(gal.length - 1, Math.floor(Math.pow(R(), 1.25) * gal.length))], p = spirale(1, c[2] > .2 ? 3 : 2), [x, y] = gira(p, c[3], c[4]), k = c[2] * 1.25; return [c[0] + x * k / Math.max(1, L), c[1] + y * k * Math.min(1, L), 0, p[3]]; } return [R() * 2.1 - 1.05, R() * 2.1 - 1.05, 0, luce(R() < .02 ? 7 + R() * 2 : Math.pow(R(), 3) * 5, R())]; }); },
  /* una persona in piedi su un piccolo mondo di polvere, che indica una stella */
  persona: () => { const ossa = [[[0, .56], [0, .47], .045, .05, .5], [[-.12, .44], [.12, .44], .05, .05, 1.2], [[0, .41], [0, .2], .135, .105, 3.2], [[0, .2], [0, .02], .105, .115, 2.6], [[-.15, .43], [-.215, .17], .044, .034, 1.3], [[-.215, .17], [-.2, -.06], .033, .02, 1], [[.15, .43], [.33, .57], .044, .034, 1.3], [[.33, .57], [.47, .78], .032, .018, 1], [[-.06, .03], [-.085, -.42], .072, .046, 2.4], [[-.085, -.42], [-.1, -.86], .045, .026, 1.8], [[-.1, -.88], [-.15, -.905], .028, .02, .4], [[.06, .03], [.1, -.42], .072, .046, 2.4], [[.1, -.42], [.125, -.86], .045, .026, 1.8], [[.125, -.88], [.18, -.905], .028, .02, .4]], tot = ossa.reduce((a, o) => a + o[4], 0), raro = () => R() < .004 ? 7 : .8 + R() * 2.4;
    return forma(t => { if (t < .07) { const p = sfera(.1), k = R() < .6 ? .1 / (Math.hypot(...p) || 1) : 1; return [p[0] * k * .82, .665 + p[1] * k * 1.12, p[2] * k, luce(raro(), .3 + R() * .5)]; }
      if (t < .74) { let q = R() * tot, o = ossa[0]; for (o of ossa) if ((q -= o[4]) < 0) break; const [a, b, r0, r1] = o, k = R(), r = mix(r0, r1, k) * (R() < .55 ? .92 + R() * .08 : Math.sqrt(R())), w = R() * 2 * PI, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [mix(a[0], b[0], k) - dy / l * Math.cos(w) * r + G() * .004, mix(a[1], b[1], k) + dx / l * Math.cos(w) * r + G() * .004, Math.sin(w) * r * .7, luce(raro(), .25 + R() * .55)]; }
      if (t < .7404) return [.565, .945, 0, luce(9, .5)]; if (t < .752) { const d = Math.pow(R(), 2) * .16, a = R() * 2 * PI; return [.565 + Math.cos(a) * d, .945 + Math.sin(a) * d, 0, luce(R() * 2.4, .3 + R() * .4)]; }
      const a = R() * 2 * PI, d = Math.sqrt(R()) * 1.05; return [Math.cos(a) * d, -.94 - d * d * .13 + G() * .008, Math.sin(a) * d * .8, luce(R() < .003 ? 7 : .8 + R() * 2.4, .1 + R() * .8)]; }); },
  /* tutto ciò che assorbe: un buco nero con il suo disco e l'anello di luce */
  buconero: () => forma(t => { if (t < .16) { const a = R() * 2 * PI, r = .4 + Math.abs(G()) * .012; return [Math.cos(a) * r, Math.sin(a) * r, FISSA, luce(2 + R() * 3, .3 + R() * .2)]; }
    if (t < .36) { const a = R() * PI, r = .43 + Math.abs(G()) * .1; return [Math.cos(a) * r, Math.sin(a) * r, FISSA, luce(1.4 + R() * 2.4, .12 + R() * .25)]; }
    const u = Math.pow(R(), 1.9), r = .5 + u * 1.05, a = R() * 2 * PI, k = Math.sin(r * 34 + a) > -.2; return [Math.cos(a) * r, G() * .008, Math.sin(a) * r, luce(R() < .003 ? 7 : (2.4 + R() * 3) * (1 - u * .55) * (k ? 1 : .35), .44 - u * .36 + R() * .1)]; }),
  /* galassie diverse, collegate da fili di luce */
  ecosistema: () => { const n = Array.from({ length: 9 }, (_, i) => { const y = .82 - i / 8 * 1.64, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * q * .95, y * .95, Math.sin(a) * q * .95, .13 + (i * 7 % 5) * .022, i * 1.7, i * 2.3]; }), fili = [];
    n.forEach((u, i) => n.map((v, j) => [Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]), j]).sort((x, y) => x[0] - y[0]).slice(1, 4).forEach(([, j]) => fili.some(f => f[0] === j && f[1] === i) || fili.push([i, j]))); for (let i = 0; i < 9; i++) fili.push([i, 9]); n.push([0, 0, 0, .3, 1, .4]);
    return forma(t => { if (t < .68) { const c = n[t < .2 ? 9 : Math.floor(R() * 9)], p = spirale(c[3], 2), v = gira(p, c[4], c[5]); return [c[0] + v[0], c[1] + v[1], c[2] + v[2], p[3]]; }
      const [i, j] = fili[Math.floor(R() * fili.length)], k = R(), w = .004 + .012 * Math.sin(k * PI), o = Math.sin(k * PI) * .07; return [mix(n[i][0], n[j][0], k) + o * Math.sin(i * 3) + G() * w, mix(n[i][1], n[j][1], k) + o * Math.cos(j * 2) + G() * w, mix(n[i][2], n[j][2], k) + G() * w, luce(2 + R() * 2.6, .3 + R() * .5)]; }); },
  /* un passo alla volta: una scala che sale girando */
  scala: () => forma(t => { if (t > .9996) return [0, 1.0, 0, luce(9, .55)]; if (t > .985) { const d = Math.pow(R(), 2) * .2, a = R() * 2 * PI; return [Math.cos(a) * d, 1 + Math.sin(a) * d, 0, luce(R() * 2.4, .3 + R() * .5)]; } const k = Math.floor(R() * 20), a = k / 20 * 2 * PI * 1.35, y = -.92 + k / 19 * 1.68, q = R(); let u = R(), v = R(); if (q < .3) u = 0; else if (q < .6) u = 1; else if (q < .7) v = 0; else if (q < .88) v = 1; const w = a + u * .23, r = mix(.24, .95, v); return [Math.cos(w) * r + G() * .003, y + G() * .003, Math.sin(w) * r + G() * .003, luce(R() < .005 ? 7 : 1.2 + R() * 2.6, .1 + k / 20 * .6 + R() * .2)]; }),
  /* tutte le stelle insieme */
  life: () => { const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 900; c.height = 300; x.font = '500 270px Jost,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; try { x.letterSpacing = '56px'; } catch {} x.fillText('LIFE', 478, 165); const d = x.getImageData(0, 0, 900, 300).data, v = []; for (let y = 0; y < 300; y += 2) for (let q = 0; q < 900; q += 2) if (d[(y * 900 + q) * 4 + 3] > 128) v.push([q, y]);
    return forma(t => { const [q, y] = v[Math.floor(R() * v.length)], s = t < .9 ? .0025 : .1; return [(q + R() * 2 - 450) / 450 + G() * s, (150 - y - R() * 2) / 450 + G() * s, G() * .02, luce(R() < .006 ? 8 : 1.2 + R() * 2.6, .25 + R() * .55)]; }); },
};
/* giro continuo, inclinazione */
const GIRO = { universo: [0, 0], persona: [0, 0], buconero: [.16, .2], ecosistema: [.1, .2], scala: [.13, .32], life: [0, 0] };
let W = 0, H = 0, D = 1, qual = 1;
const posto = f => { const l = W > H, basso = H < (l ? 520 : 700); if (f === 'universo') return [W / 2, H / 2, W / 2, H / 2]; if (f === 'life') { const r = l ? Math.min(W * .34, H * (basso ? .42 : .72)) : W * .43; return [W / 2, H * (l ? basso ? .265 : .3 : .26), r, r]; } const r = (l ? Math.min(W * .235, H * .37) : Math.min(W * .4, H * (basso ? .16 : .185))) * (f === 'buconero' ? .92 : 1); return [l ? W * .725 : W / 2, l ? H * .52 : H * (basso ? .255 : .275), r, r]; };
/* più la forma è piccola, più le stelle sono fitte: si abbassa un po' la luce */
const forza = (f, r) => f === 'universo' ? 1 : Math.min(1.1, Math.max(.42, r / 300 * (stretto ? 1.05 : .9)));
if (g) avvia();
async function avvia() {
  try { await Promise.all([document.fonts.load('500 270px Jost'), document.fonts.load('400 80px Jost')]); } catch {}
  const vivo = !fermo; document.body.classList.toggle('vivo', vivo);
  const sh = (k, c) => { const x = g.createShader(k); g.shaderSource(x, c); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const p = g.createProgram(), U = {}; g.attachShader(p, sh(g.VERTEX_SHADER, v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.linkProgram(p); return { usa: () => g.useProgram(p), a: k => g.getAttribLocation(p, k), f: (k, ...v) => g[`uniform${v.length}f`](U[k] ??= g.getUniformLocation(p, k), ...v) }; };
  const COL = 'vec3 col(float c){return c<.5?mix(vec3(1.,.52,.2),vec3(1.,.93,.84),c*2.):mix(vec3(1.,.93,.84),vec3(.5,.7,1.),c*2.-1.);}', VAR = 'varying vec3 c;varying float w;', FINE = 'gl_Position=vec4(px/V*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);';
  /* una stella: nucleo, alone e, se è grande, i quattro raggi */
  const STELLA = 'precision mediump float;' + VAR + 'void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),b=max(0.,1.-r),l=pow(b,mix(1.4,3.,w))*mix(1.5,1.,w)+w*exp(-r*r*70.)*1.6;vec2 a=abs(p);l+=w*.55*b*b*(exp(-a.x*34.)+exp(-a.y*34.));gl_FragColor=vec4(c*l,1.);}';
  const PF = prog(`attribute vec4 a,b,s;uniform vec2 V,ca,cb;uniform vec2 ra,rb;uniform float k,t,d,ga,gb,ia,ib,la,lb;${VAR}${COL}
vec3 giro(vec3 p,float y,float x){if(p.z>5.)return vec3(p.xy,p.z-10.);float n=sin(y),m=cos(y);p.xz=mat2(m,-n,n,m)*p.xz;n=sin(x);m=cos(x);p.yz=mat2(m,n,-n,m)*p.yz;return p;}
void main(){float q=smoothstep(s.x*.42,s.x*.42+.58,k),m=sin(q*3.14159);vec3 A=giro(a.xyz,ga,ia),B=giro(b.xyz,gb,ib);float za=3./(3.-A.z),zb=3./(3.-B.z);
 vec2 pa=ca+vec2(A.x,-A.y)*ra*za,pb=cb+vec2(B.x,-B.y)*rb*zb,px=mix(pa,pb,q);
 /* nel passaggio si allargano in tutto l'universo, girando */
 vec2 h=V*.5,e=(s.yz-.5)*V*1.15,v=px-h;float o=m*(s.w-.35)*1.5,n=sin(o),l=cos(o);px=h+mat2(l,n,-n,l)*v;px=mix(px,h+mat2(l,n,-n,l)*e,m*(.35+.5*s.y));px+=sin(t*vec2(.31,.27)+s.yz*40.)*1.6*d;
 float br=mix(floor(a.w),floor(b.w),q),z=mix(A.z,B.z,q);c=col(mix(fract(a.w),fract(b.w),q));float tw=.8+.2*sin(t*(.6+2.*s.y)+s.w*50.);w=smoothstep(5.5,8.,br);
 c*=mix(la,lb,q)*(.13+.13*br)*tw*mix(.6,1.25,clamp(z*.5+.5,0.,1.));gl_PointSize=(1.5+.42*br+w*17.)*d;${FINE}}`, STELLA);
  /* il cielo dietro: a ogni passaggio ci si avanza un po' dentro */
  const PC = prog(`attribute vec4 s;uniform vec2 V,m;uniform float t,d,av;${VAR}${COL}void main(){float z=fract(s.z-av*.22-t*.0016);vec2 px=V*.5+(s.xy-.5)*V*(.62/(z+.16))+m*(1.-z)*d;c=col(fract(s.w*7.3))*(.1+.5*fract(s.w*31.))*smoothstep(0.,.18,z)*smoothstep(1.,.7,z)*(.8+.2*sin(t*(.5+s.w)+s.x*60.));w=step(.985,s.w);c*=1.+w*.7;gl_PointSize=(1.2+1.9*(1.-z)+w*13.)*d;${FINE}}`, STELLA);
  /* le stelle che vanno a comporre un titolo e poi se ne vanno */
  const PT = prog(`attribute vec2 a;attribute vec4 s;uniform vec2 V;uniform float w0,via,t,d;${VAR}${COL}void main(){float q=smoothstep(s.x*.45,s.x*.45+.55,w0),n=1.-q;vec2 dir=vec2(cos(s.y*6.283),sin(s.y*6.283)),px=a*d+dir*n*n*(.12+.75*s.z)*V.y+vec2(-dir.y,dir.x)*sin(q*3.14159)*.12*V.y*via;c=col(.3+.6*s.w)*smoothstep(0.,.35,q)*mix(.75,.16+.3*step(.93,s.w)*(.5+.5*sin(t*2.+s.z*40.)),smoothstep(.8,1.,w0));w=0.;gl_PointSize=(1.7+1.3*s.w)*d;${FINE}}`, STELLA);
  const VQ = 'attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(a,0.,1.);}', RUM = 'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
  const PN = prog(VQ, `precision highp float;varying vec2 u;${RUM}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec2 p=u*1.7+4.;vec2 q=vec2(fb(p),fb(p+5.2));float f=fb(p+q*1.5),v=smoothstep(.3,1.,f),b=smoothstep(.32,.95,fb(p*.8+q+9.));v*=v;gl_FragColor=vec4(vec3(.72,.50,.36)*v+vec3(.20,.34,.66)*b*b+vec3(.30,.18,.34)*v*b,1.);}`);
  const PV = prog(VQ, `precision highp float;varying vec2 u;uniform vec2 V,m;uniform float av,t,f;uniform sampler2D N;${RUM}void main(){vec2 p=u*vec2(V.x/V.y,1.)*.2/(1.+.03*av);p+=vec2(.05*av+.04*sin(t*.02)-.1,.03*av-.06)+m;vec2 q=1.-abs(1.-mod(p+.5,2.));vec3 c=texture2D(N,q).rgb;gl_FragColor=vec4(c*f+(h(gl_FragCoord.xy+fract(t))-.5)/200.,1.);}`);
  const carica = (d, b = g.createBuffer()) => { g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); return b; }, usa = (b, l, n) => { g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 0, 0); };
  const quad = carica(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), semi = carica(new Float32Array(Math.max(N, CIELO, M) * 4).map(R)), nomi = scene.map(e => e.dataset.forma), F = nomi.map(n => carica(FORME[n]()));
  /* la polvere cosmica si disegna una volta sola e poi si riusa */
  const neb = g.createTexture(), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, neb); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1024, 1024, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
  g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, neb, 0); g.viewport(0, 0, 1024, 1024); PN.usa(); usa(quad, PN.a('a'), 2); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.bindFramebuffer(g.FRAMEBUFFER, null);
  /* ogni parola diventa un pezzetto a sé, così può arrivare per conto suo */
  const parole = scene.map(e => { if (!vivo) return []; const v = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n = []; while (r.nextNode()) if (r.currentNode.data.trim() && !r.currentNode.parentElement.closest('h1,h2,.az,.manca')) n.push(r.currentNode);
    for (const x of n) { const f = document.createDocumentFragment(); for (const w of x.data.split(/(\s+)/)) if (w.trim()) { const s = document.createElement('span'); s.className = 'par'; s.textContent = w; f.append(s); v.push(s); } else f.append(w); x.replaceWith(f); } v.push(...e.querySelectorAll('.manca,.az>*')); return v.map(el => ({ el, x: G() * 26, y: G() * 26 })); });
  const titoli = scene.map(e => e.querySelector('h1,h2')), semiT = Array.from({ length: M * 2 }, R), buf = scene.map(() => g.createBuffer());
  /* dove cadono le lettere di ogni titolo, in punti dello schermo */
  function leggiTitoli() { if (!vivo) return; const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); titoli.forEach((e, i) => { const q = e.getBoundingClientRect(), st = getComputedStyle(e), k = 2; c.width = Math.ceil(q.width + 40) * k; c.height = Math.ceil(q.height + 40) * k; x.scale(k, k); x.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; x.textBaseline = 'alphabetic'; const su = x.measureText('H').fontBoundingBoxAscent, t = e.firstChild, r = document.createRange();
    for (let j = 0; j < t.data.length; j++) { r.setStart(t, j); r.setEnd(t, j + 1); const b = r.getBoundingClientRect(); if (b.width) x.fillText(t.data[j], b.left - q.left + 20, b.top - q.top + 20 + su); }
    const d = x.getImageData(0, 0, c.width, c.height).data, v = []; for (let y = 0; y < c.height; y++) for (let z = 0; z < c.width; z++) if (d[(y * c.width + z) * 4 + 3] > 120) v.push(z / k - 20 + q.left, y / k - 20 + q.top); const n = v.length / 2, a = new Float32Array(M * 2); for (let j = 0; j < M; j++) { const o = Math.floor(semiT[j] * n) * 2; a[j * 2] = v[o]; a[j * 2 + 1] = v[o + 1]; } carica(a, buf[i]); }); }
  const misura = () => { W = tela.clientWidth; H = tela.clientHeight; D = Math.min(devicePixelRatio || 1, 2) * qual; tela.width = W * D; tela.height = H * D; for (const e of scene) for (const s of e.querySelectorAll('.par,.manca,.az>*')) s.style.transform = ''; leggiTitoli(); visto.fill(-1); };
  const visto = scene.map(() => -1); let pos = null, prima = 0, ultimo = -1, mosso = 0, lento = 16, mx = 0, my = 0, px = 0, py = 0, larga = 0, alta = 0;
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
  const max = scene.length - 1, quanto = () => vivo ? Math.min(max, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * max)) : 0;
  if (vivo) document.addEventListener('focusin', e => { const i = scene.findIndex(s => s.contains(e.target)); if (i >= 0 && Math.abs(quanto() - i) > .3) scrollTo(0, i / max * (document.documentElement.scrollHeight - innerHeight)); });
  const passo = ms => {
    requestAnimationFrame(passo); if (document.hidden) return; const dt = Math.min(60, ms - prima || 16); prima = ms;
    if (dt < 58 && ms > 3000) { lento += (dt - lento) * .04; if (lento > 32 && qual > .55) { qual -= .15; lento = 18; larga = 0; } }
    /* la barra degli indirizzi del telefono cambia solo l'altezza: non serve ricalcolare */
    if (tela.clientWidth !== larga || tela.clientHeight !== alta) { larga = tela.clientWidth; alta = tela.clientHeight; misura(); }
    const t = vivo ? ms / 1000 : 0, u = quanto(); if (Math.abs(u - ultimo) > .0005) { ultimo = u; mosso = ms; }
    /* chi si ferma a metà non resta nel vuoto: le stelle finiscono da sole la forma più vicina */
    const meta = ms - mosso > 320 ? Math.round(u) : u; pos = pos === null ? meta : mix(pos, meta, 1 - Math.exp(-dt / (ms - mosso > 320 ? 420 : 170))); mx += (px - mx) * .05; my += (py - my) * .05;
    const i = Math.min(max - 1, Math.floor(pos)), z = pos - i, k = S(.14, .86, z), na = nomi[i], nb = nomi[i + 1], av = i + k, a = posto(na), b = posto(nb), V = [tela.width, tela.height];
    g.viewport(0, 0, ...V); g.disable(g.BLEND); PV.usa(); usa(quad, PV.a('a'), 2); PV.f('V', ...V); PV.f('m', mx * .01, -my * .01); PV.f('av', av); PV.f('t', t); PV.f('f', .32); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.enable(g.BLEND);
    PC.usa(); usa(semi, PC.a('s'), 4); PC.f('V', ...V); PC.f('m', -mx * 34, -my * 34); PC.f('t', t); PC.f('d', D); PC.f('av', av); g.drawArrays(g.POINTS, 0, CIELO);
    PF.usa(); usa(F[i], PF.a('a'), 4); usa(F[i + 1], PF.a('b'), 4); usa(semi, PF.a('s'), 4); PF.f('V', ...V); PF.f('ca', (a[0] - mx * 16) * D, (a[1] - my * 16) * D); PF.f('cb', (b[0] - mx * 16) * D, (b[1] - my * 16) * D); PF.f('ra', a[2] * D, a[3] * D); PF.f('rb', b[2] * D, b[3] * D); PF.f('k', k); PF.f('la', forza(na, a[2])); PF.f('lb', forza(nb, b[2])); PF.f('t', t); PF.f('d', D);
    const an = n => GIRO[n][0] ? t * GIRO[n][0] : n === 'persona' ? Math.sin(t * .35) * .3 : n === 'life' ? Math.sin(t * .4) * .08 : 0; PF.f('ga', an(na)); PF.f('gb', an(nb)); PF.f('ia', GIRO[na][1]); PF.f('ib', GIRO[nb][1]); g.drawArrays(g.POINTS, 0, N);
    if (!vivo) return;
    scene.forEach((e, j) => { const y = pos - j, w = 1 - S(.12, .5, Math.abs(y)); if (w > .001) { PT.usa(); usa(buf[j], PT.a('a'), 2); usa(semi, PT.a('s'), 4); PT.f('V', ...V); PT.f('w0', w); PT.f('via', y < 0 ? 1 : -1); PT.f('t', t); PT.f('d', D); g.drawArrays(g.POINTS, 0, M); }
      const f = Math.round(w * 500) / 500; if (f === visto[j]) return; visto[j] = f; e.style.visibility = f > .3 ? 'visible' : ''; e.classList.toggle('qui', f > .6); const o = S(.72, 1, f); titoli[j].style.opacity = o; titoli[j].style.textShadow = o < 1 ? `0 0 ${((1 - o) * 40).toFixed(0)}px rgba(255,220,170,.9)` : '';
      parole[j].forEach((p, n, v) => { const q = S(0, 1, (f - .5 - .26 * n / v.length) / .24); p.el.style.opacity = q.toFixed(3); p.el.style.transform = q < 1 ? `translate(${(p.x * (1 - q)).toFixed(1)}px,${(p.y * (1 - q)).toFixed(1)}px)` : ''; }); });
    const fine = S(max - .25, max - .02, pos); piede.style.opacity = fine; piede.style.pointerEvents = fine > .5 ? 'auto' : 'none'; cenno.style.opacity = 1 - S(.02, .2, pos);
  };
  requestAnimationFrame(passo); tela.addEventListener('webglcontextlost', () => location.reload());
}
