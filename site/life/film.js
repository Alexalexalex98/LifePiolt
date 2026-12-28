// Il film di Life: dal Sole a Roma, avanza e torna indietro con lo scorrimento.
const N = 320, DUR = 25.6, film = document.getElementById('film'), tela = film.querySelector('canvas'), gl = tela.getContext('webgl', { alpha: false, antialias: false }), cx = gl ? null : tela.getContext('2d', { alpha: false });
const frasi = [...film.querySelectorAll('[data-t]')].map(e => { const [a, b] = e.dataset.t.split(',').map(Number); return { e, a, b, su: e.classList.contains('fondo') ? 0 : 60 }; });
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, nome = i => String(i).padStart(3, '0');
let verso = '', foto = [], pos = 0, ultimo = '', giro = 0;
const S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

/* si scaricano pochi fotogrammi sparsi, poi solo quelli vicini a dove si è: chi non scorre non consuma dati */
const sparsi = [32, 16, 8].flatMap(p => Array.from({ length: N / p }, (_, i) => i * p)), BASE = { v: 'film/hv/', o: 'film/ho/' };
const VICINI = 28; let est = 'avif', inviati = new Set(), attivi = 0;
function carica(v) { verso = v; moto = null; fetch(`film/moto-${v}.json`).then(r => r.json()).then(m => { if (verso === v) { moto = m; ultimo = ''; } }).catch(() => {}); foto = new Array(N); ultimo = ''; giro++; inviati = new Set(); attivi = 0; riempi(); }
/* all'apertura bastano pochi fotogrammi: gli altri partono al primo movimento, o poco dopo che la pagina è pronta */
let tutto = false; const via = () => { tutto = true; }; for (const e of ['scroll', 'wheel', 'touchstart', 'keydown']) addEventListener(e, via, { passive: true, once: true }); addEventListener('load', () => setTimeout(via, 900));
function prossimo() { for (const i of tutto ? sparsi : sparsi.slice(0, 30)) if (!inviati.has(i)) return i; const c = ora(); for (let k = 0; k < (tutto ? VICINI : 6); k++) for (const i of [c + k, c - k]) if (i >= 0 && i < N && !inviati.has(i)) return i; return -1; }
/* un fotogramma aperto pesa 8 MB in memoria: si tengono solo quelli sparsi e quelli vicini */
function sgombra() { const c = ora(); for (let i = 0; i < N; i++) if (foto[i] && i % 8 && Math.abs(i - c) > VICINI + 8) { foto[i].onload = foto[i].onerror = null; foto[i].src = ''; foto[i] = undefined; inviati.delete(i); } }
function riempi() {
  while (attivi < 6) {
    const i = prossimo(); if (i < 0) return; inviati.add(i); attivi++; const io = giro, m = new Image(); m.decoding = 'async';
    m.onload = async () => { if (Math.abs(i - ora()) < VICINI) try { await m.decode(); } catch {} if (io !== giro) return; foto[i] = m; ultimo = ''; attivi--; riempi(); };
    m.onerror = () => { if (io !== giro) return; if (est === 'avif' && !foto.some(Boolean)) { est = 'webp'; carica(verso); return; } attivi--; riempi(); }; /* i telefoni vecchi usano il film di prima */
    m.src = est === 'avif' ? `${BASE[verso]}${nome(i)}.avif` : `film/${verso}/${nome(i)}.webp`;
  }
}
const tempo = () => Math.min(DUR - .08, 1.1 + pos * DUR * 1.02), ora = () => Math.min(N - 1, Math.round(tempo() / DUR * N));
let LW = 0, LH = 0, moto = null;
/* la tela ha sempre la stessa forma dello spazio che occupa: si ricontrolla a ogni fotogramma, così il Sole resta tondo */
function misura() {
  const w = tela.clientWidth, h = tela.clientHeight; if (!w || !h || (w === LW && h === LH)) return; LW = w; LH = h;
  const v = w < h ? 'v' : 'o', d = Math.min(devicePixelRatio || 1, 3, (v === 'v' ? 1170 : 2200) / w); tela.width = Math.round(w * d); tela.height = Math.round(h * d); if (gl) gl.viewport(0, 0, tela.width, tela.height); ultimo = ''; if (v !== verso) carica(v);
}
/* tra un fotogramma e l'altro si disegnano i passaggi mancanti: si conosce il movimento esatto della telecamera, quindi le due immagini combaciano e il viaggio è continuo */
let U = null; const carte = [{ i: -1 }, { i: -1 }];
if (gl) {
  const p = gl.createProgram(), sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); };
  sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
  sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 R;uniform sampler2D A,B;uniform mat3 Ma,Mb;uniform float asp,w,sfera,f,cy;uniform vec3 alt;
const float RT=6371.;
float raggio(float r,float hv,float h){float a=atan(r/f),D=RT+hv,s=D/RT*sin(a),bordo=f*RT/sqrt(h*(2.*RT+h)),bv=f*RT/sqrt(hv*(2.*RT+hv));if(s>=.9995)return mix(r*bordo/bv,r,smoothstep(bv,bv*1.3,r));float q=asin(s)-a,m=sin(q*.5);return f*RT*sin(q)/(h+2.*RT*m*m);}
vec2 dove(vec2 q,mat3 M,float h){if(sfera>.5){vec2 c=vec2(0.,cy),d=q-c;float r=max(length(d),1e-5);return c+d*raggio(r,alt.x,h)/r;}vec3 v=M*vec3(q,1.);return v.xy/v.z;}
float dentro(vec2 q){vec2 o=vec2(asp,1.)*.5-abs(q);return smoothstep(0.,.03,min(o.x,o.y));}
void main(){vec2 q=(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-R*.5)*max(0.,min(asp/R.x,1./R.y));vec2 a=dove(q,Ma,alt.y),b=dove(q,Mb,alt.z);
  float wa=(1.-w)*(dentro(a)+.001),wb=w*(dentro(b)+.001);vec3 c=vec3(0.);if(w<.999)c+=texture2D(A,a/vec2(asp,1.)+.5).rgb*wa;if(w>.001)c+=texture2D(B,b/vec2(asp,1.)+.5).rgb*wb;gl_FragColor=vec4(c/(wa+wb),1.);}`);
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  U = {}; for (const k of ['R', 'A', 'B', 'Ma', 'Mb', 'asp', 'w', 'sfera', 'f', 'cy', 'alt']) U[k] = gl.getUniformLocation(p, k);
  for (const c of carte) { c.x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, c.x); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
  tela.addEventListener('webglcontextlost', () => location.reload());
}
const chiave = i => verso + i, UNO = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function carta(i, altra) { let c = carte.find(c => c.i === chiave(i)); if (!c) { c = carte.find(c => c.i !== chiave(altra)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foto[i]); c.i = chiave(i); } return c.x; }
const inversa = ([a, b, c, d, e, f, g, h, i]) => { const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C; return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map(v => v / D); };
const per = (x, y) => [0, 1, 2].flatMap(r => [0, 1, 2].map(c => x[r * 3] * y[c] + x[r * 3 + 1] * y[c + 3] + x[r * 3 + 2] * y[c + 6])), gira = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
function dipingi(x) { // x: posizione nel film, anche a metà tra due fotogrammi
  let i = Math.min(N - 1, Math.floor(x)), w = x - i; if (w > .998 && i < N - 1) { i++; w = 0; } if (w < .002) w = 0;
  if (!gl || !moto || !foto[i] || (w && !foto[i + 1])) { i = vicino(Math.round(x)); w = 0; } if (i < 0) return;
  const f = i + '|' + w.toFixed(3) + '|' + tela.width + '|' + tela.height + '|' + verso; if (f === ultimo) return; ultimo = f; const m = foto[i];
  if (!gl) { const k = Math.max(tela.width / m.width, tela.height / m.height), a = m.width * k, h = m.height * k; cx.drawImage(m, (tela.width - a) / 2, (tela.height - h) / 2, a, h); return; }
  const j = w ? i + 1 : i, A = carta(i, j), B = carta(j, i); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
  const d = moto?.m[i], sf = w > 0 && d.length === 2, Ma = w && !sf ? UNO.map((u, k) => u + (d[k] - u) * w) : UNO, Mb = w && !sf ? per(inversa(d), Ma) : UNO;
  gl.uniformMatrix3fv(U.Ma, false, gira(Ma)); gl.uniformMatrix3fv(U.Mb, false, gira(Mb)); gl.uniform1f(U.sfera, sf ? 1 : 0); if (sf) gl.uniform3f(U.alt, Math.exp(d[0] + (d[1] - d[0]) * w), Math.exp(d[0]), Math.exp(d[1]));
  gl.uniform2f(U.R, tela.width, tela.height); gl.uniform1f(U.asp, m.width / m.height); gl.uniform1f(U.w, w); gl.uniform1f(U.f, moto?.f || 1); gl.uniform1f(U.cy, moto?.cy || 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function vicino(i) { for (let k = 0; k < N; k++) { if (foto[i - k]) return i - k; if (foto[i + k]) return i + k; } return -1; }
let primaMs = 0, metaPrima = -1, fermoDa = 0;
function disegna(ms = 0) {
  const dt = Math.min(60, Math.max(1, ms - primaMs)); primaMs = ms;
  misura();
  const r = film.getBoundingClientRect(); let meta = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  /* quando ci si ferma si arriva su un fotogramma intero, il più nitido */
  if (meta !== metaPrima) { metaPrima = meta; fermoDa = ms; } else if (ms - fermoDa > 140 && meta > 0 && meta < 1) { const x = Math.round((1.1 + meta * DUR * 1.02) / DUR * N); meta = Math.min(1, Math.max(0, (x / N * DUR - 1.1) / (DUR * 1.02))); }
  pos += (meta - pos) * (fermo ? 1 : 1 - Math.exp(-dt / 105)); if (Math.abs(meta - pos) < .00004) pos = meta;
  document.body.classList.toggle('film', r.bottom > 90);
  if (r.bottom > 0) {
    const t = tempo(); dipingi(Math.min(N - 1, t / DUR * N));
    sgombra(); if (attivi < 6) riempi();
    for (const { e, a, b, su } of frasi) {
      const o = (a < 0 ? 1 : S((t - a) / .55)) * (b > DUR ? 1 : 1 - S((t - b + .5) / .5)), y = a < 0 ? 0 : (1 - S((t - a) / .8)) * su, z = b > DUR ? 0 : S((t - b + .5) / .6) * su;
      e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; e.style.transform = fermo ? '' : `translate3d(0,${(y - z).toFixed(1)}px,0)`;
    }
  }
  requestAnimationFrame(disegna);
}
disegna();
