// Vetrina dei prodotti: un cubo per prodotto. Per aggiungerne uno basta una riga in PRODOTTI.
const PRODOTTI = [
  { nome: 'LifePilot', frase: 'La tua giornata, in una sola app.', riga: 'Casa, cibo, soldi, lavoro e benessere. Beta a gennaio 2027.', logo: 'foto/lp.png', link: 'lifepilot.html', colori: ['#ffb56b', '#ee6a1f', '#8f2306'] },
];
const $ = i => document.getElementById(i), vet = $('vetrina'), tela = $('cubo'), fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
let qui = 0, ry = -.55, rx = .32, vy = 0, preso = null, entro = 0, prima = 0, giro = 0, visto = true;

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;uniform vec2 R;uniform mat3 M;uniform vec3 C;uniform vec2 O;uniform float F;uniform vec3 K;uniform sampler2D L;
const float B=.84,r=.14;
float box(vec3 p){vec3 q=abs(p)-B;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec3 stanza(vec3 d){ // luci da studio riflesse sul nero lucido
  vec3 c=mix(vec3(.015),K*.34,smoothstep(.35,-.9,d.y));
  float s=smoothstep(.10,.0,abs(d.x+.62)-.13)*smoothstep(-.35,.15,d.y);c+=vec3(1.,.95,.9)*s*.85;
  s=smoothstep(.2,.0,abs(d.x-.78)-.05)*smoothstep(-.6,.1,d.y);c+=K*s*.8;
  c+=vec3(1.,.97,.93)*smoothstep(.55,.95,d.y)*.75;return c;}
void main(){
  vec2 u=(gl_FragCoord.xy-O)/F;vec3 ro=C,rd=normalize(vec3(u,-1.));
  float b=dot(ro,rd),h=b*b-dot(ro,ro)+2.9;if(h<0.){gl_FragColor=vec4(0.);return;}
  vec3 o=ro*M,d=rd*M;float t=max(0.,-b-sqrt(h)),fine=-b+sqrt(h),vic=1.,e;bool ok=false;
  for(int i=0;i<90;i++){e=box(o+d*t);if(e<.0012){ok=true;break;}vic=min(vic,e/t*F);t+=e;if(t>fine)break;}
  float a=ok?1.:clamp(1.-vic,0.,1.);if(a<=0.){gl_FragColor=vec4(0.);return;}
  vec3 p=o+d*t;vec2 k=vec2(.004,0.);
  vec3 n=normalize(vec3(box(p+k.xyy)-box(p-k.xyy),box(p+k.yxy)-box(p-k.yxy),box(p+k.yyx)-box(p-k.yyx)));
  vec3 w=normalize(M*n),q=abs(n);vec2 uv=vec2(9.);
  if(q.z>.9)uv=vec2(p.x*sign(n.z),p.y);else if(q.x>.9)uv=vec2(-p.z*sign(n.x),p.y);
  float m=abs(uv.x)<.95&&abs(uv.y)<.95?texture2D(L,uv/1.9+.5).r:0.;
  float fr=pow(1.-max(0.,dot(w,-rd)),4.);
  vec3 nero=vec3(.012)+stanza(reflect(rd,w))*(.17+.8*fr)+K*.10*max(0.,-w.y);
  float l=.62+.38*max(0.,dot(w,normalize(vec3(-.35,.55,.9))));
  gl_FragColor=vec4(mix(nero,vec3(1.,.985,.96)*l,m)*a,a);}`;
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = n => gl.getUniformLocation(pr, n), uR = U('R'), uM = U('M'), uC = U('C'), uO = U('O'), uF = U('F'), uK = U('K');
const loghi = PRODOTTI.map(p => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([0]));
  const m = new Image(); m.onload = () => { gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }; m.src = p.logo; return x; });
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

function metti(i) {
  qui = (i + PRODOTTI.length) % PRODOTTI.length; const p = PRODOTTI[qui];
  $('gigante').textContent = p.nome; $('frase').textContent = p.frase; $('riga').textContent = p.riga; $('entra').textContent = 'Entra in ' + p.nome; $('entra').href = p.link; tela.setAttribute('aria-label', 'Cubo nero con il logo di ' + p.nome);
  p.colori.forEach((c, k) => vet.style.setProperty('--' + 'abc'[k], c));
}
function cambia(d) { if (giro) return; giro = .001; vet.classList.add('cambia'); setTimeout(() => { metti(qui + d); vet.classList.remove('cambia'); }, 420); }
$('giri').hidden = PRODOTTI.length < 2; $('prima').onclick = () => cambia(-1); $('poi').onclick = () => cambia(1);

function entra(e) { // la telecamera entra nel nero del logo, poi si apre il prodotto
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey)) return; if (e) e.preventDefault(); if (entro) return;
  entro = .0001; vet.classList.add('dentro'); try { sessionStorage.setItem('dal-cubo', '1'); } catch { /* memoria non disponibile */ }
  const link = PRODOTTI[qui].link; setTimeout(() => { location.href = link; }, fermo ? 350 : 1400);
}
$('entra').onclick = entra;
addEventListener('pageshow', e => { if (e.persisted) { entro = 0; vet.classList.remove('dentro'); } });
tela.onpointerdown = e => { preso = { x: e.clientX, y: e.clientY, m: 0 }; tela.setPointerCapture(e.pointerId); tela.classList.add('preso'); };
tela.onpointermove = e => { if (!preso || entro) return; const dx = e.clientX - preso.x, dy = e.clientY - preso.y; preso.m += Math.abs(dx) + Math.abs(dy); vy = dx * .008; ry += vy; rx = Math.max(-.7, Math.min(.8, rx + dy * .005)); preso.x = e.clientX; preso.y = e.clientY; };
const lascia = e => { const p = preso; preso = null; tela.classList.remove('preso'); if (p && p.m < 6 && e.type === 'pointerup' && sulCubo(e)) entra(); }; tela.onpointerup = lascia; tela.onpointercancel = lascia;
let cen = [0, 0, 1]; const sulCubo = e => { const r = tela.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - cen[0], e.clientY - r.top - cen[1]) < cen[2]; };
new IntersectionObserver(v => { visto = v[0].isIntersecting; }).observe(vet);

function passo(ms) {
  requestAnimationFrame(passo); const dt = Math.min(.05, (ms - prima) / 1000 || 0); prima = ms; if (!visto) return;
  const W = vet.clientWidth, H = vet.clientHeight, alto = W < H, dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * dpr), h = Math.round(H * dpr); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
  const T = ms / 1000; if (entro) entro = Math.min(1, entro + dt / 1.25);
  if (!preso && !entro) { vy *= Math.pow(.05, dt); ry += vy + (fermo ? 0 : dt * .32); rx += (.32 - rx) * Math.min(1, dt * 1.2); }
  if (giro) { giro += dt / .85; ry += dt * 7.4 * Math.sin(Math.PI * Math.min(1, giro)); if (giro >= 1) giro = 0; }
  const k = entro * entro * (3 - 2 * entro), q = Math.PI / 2, dritto = Math.round(ry / q) * q, a = ry + (dritto - ry) * Math.min(1, k * 1.7), b = (rx + (fermo ? 0 : Math.sin(T * .8) * .05)) * (1 - Math.min(1, k * 1.7));
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), lato = Math.min(alto ? Math.min(W * .56, H * .3) : H * .43, W * .5), D = 6.2, z = D + (1.02 - D) * Math.pow(k, .8), F = lato / 1.96 * (D - 1);
  const su = fermo ? 0 : Math.sin(T * 1.1) * 9, cx = W / 2, cy = H * (alto ? .43 : .6) + su; cen = [cx, cy, lato * .72];
  gl.viewport(0, 0, w, h); gl.uniform2f(uR, w, h); gl.uniformMatrix3fv(uM, false, [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]);
  gl.uniform3f(uC, .27 * k, .045 * k, z); gl.uniform2f(uO, cx * dpr, (H - cy) * dpr); gl.uniform1f(uF, F * dpr); gl.uniform3fv(uK, rgb(PRODOTTI[qui].colori[0]));
  gl.bindTexture(gl.TEXTURE_2D, loghi[qui]); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
metti(0); requestAnimationFrame(passo);
