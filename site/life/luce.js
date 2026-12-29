/* La luce della home dietro le altre pagine: si risale il raggio, dalla Terra verso il Sole, con lo scorrimento.
   Ogni pezzo con data-luce="fotogramma,forza" dice a che punto del viaggio si è quando arriva a metà schermo. */
const tela = document.getElementById('luce'), cx = tela.getContext('2d', { alpha: false }), punti = [...document.querySelectorAll('[data-luce]')], asse = document.querySelector('[data-asse]'), fine = document.querySelector('.sole'), entra = [...document.querySelectorAll('.entra')];
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const K = punti.map(e => e.dataset.luce.split(',').map(Number)), MAX = Math.max(...K.map(k => k[0])), MIN = Math.min(...K.map(k => k[0]));
let verso = '', foto = [], chiesti = new Set(), attivi = 0, est = 'avif', giro = 0, W = 0, H = 0, X = .5, pos = null, forza = 1, ultimo = '', prima = 0;
const file = i => (est === 'avif' ? `film/h${verso}/` : `film/${verso}/`) + String(i).padStart(3, '0') + '.' + est;
function azzera() { giro++; foto = []; chiesti = new Set(); attivi = 0; ultimo = ''; }
function prossimo() { const c = Math.round(pos); if (!chiesti.has(c)) return c; for (let i = MAX; i >= MIN; i -= 8) if (!chiesti.has(i)) return i; for (let k = 1; k < 16; k++) for (const i of [c - k, c + k]) if (i >= MIN && i <= MAX && !chiesti.has(i)) return i; return -1; }
function riempi() {
  while (attivi < 6) {
    const i = prossimo(); if (i < 0) return; chiesti.add(i); attivi++; const g = giro, m = new Image(); m.decoding = 'async';
    m.onload = async () => { try { await m.decode(); } catch {} if (g !== giro) return; foto[i] = m; ultimo = ''; attivi--; };
    m.onerror = () => { if (g !== giro) return; attivi--; if (est === 'avif' && !foto.some(Boolean)) { est = 'webp'; azzera(); } }; m.src = file(i);
  }
}
/* si tengono in memoria solo i fotogrammi radi e quelli vicini */
function sgombra() { for (let i = MIN; i <= MAX; i++) if (foto[i] && (MAX - i) % 8 && Math.abs(i - pos) > 22) { foto[i].src = ''; foto[i] = undefined; chiesti.delete(i); } }
function misura() {
  const w = tela.clientWidth, h = tela.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; const v = w < h ? 'v' : 'o', d = Math.min(devicePixelRatio || 1, 2, (v === 'v' ? 1080 : 1920) / w); tela.width = Math.round(w * d); tela.height = Math.round(h * d); ultimo = '';
  /* il raggio cade nello spazio tra la colonna dei titoli e quella dei testi */
  X = .5; if (asse?.children.length > 1) { const a = asse.children[0].getBoundingClientRect(), b = asse.children[1].getBoundingClientRect(); if (b.left > a.left + 40) X = (b.left - parseFloat(getComputedStyle(asse).columnGap) / 2) / w; }
  if (v !== verso) { verso = v; azzera(); }
}
function dove() {
  const m = innerHeight / 2, c = punti.map(e => { const r = e.getBoundingClientRect(); return r.top + Math.min(r.height, innerHeight) / 2; });
  if (c[0] >= m || K.length < 2) return [K[0][0], K[0][1], 0]; for (let i = 1; i < c.length; i++) if (c[i] >= m) { const k = (m - c[i - 1]) / (c[i] - c[i - 1]); return [mix(K[i - 1][0], K[i][0], k), mix(K[i - 1][1], K[i][1], k), fine && i === c.length - 1 ? k : 0]; }
  return [...K.at(-1), fine ? 1 : 0];
}
const trova = i => { for (let k = 0; k < 130; k++) { if (foto[i - k]) return foto[i - k]; if (foto[i + k]) return foto[i + k]; } };
let sole = 0;
function passo(ms = 0) {
  requestAnimationFrame(passo); misura(); if (!W) return; const [f, z, s] = dove(), dt = Math.min(60, ms - prima || 16), k = fermo || pos === null ? 1 : 1 - Math.exp(-dt / 130); prima = ms;
  pos = mix(pos ?? f, f, k); forza = mix(forza, z * (W < H && z < .95 ? .5 : 1), k); sole = mix(sole, S((s - .45) / .55), k); riempi(); sgombra();
  for (const e of entra) { const r = e.getBoundingClientRect(), a = fermo ? 1 : S((innerHeight * .97 - r.top) / (innerHeight * .26)); e.style.opacity = a.toFixed(3); e.style.transform = a < 1 ? `translateY(${((1 - a) * 46).toFixed(1)}px)` : ''; }
  const i = Math.floor(pos), w = pos - i, A = foto[i] ?? trova(i), B = foto[i + 1], n = [pos.toFixed(2), forza.toFixed(3), sole.toFixed(3), X].join(); if (!A || n === ultimo) return; ultimo = n;
  /* alla fine il Sole si sposta di lato (sul telefono in alto) e lascia posto alle parole */
  const Tw = tela.width, Th = tela.height, q = Math.max(Tw / A.width, Th / A.height), dx = Tw * mix(X - .5, W < H ? 0 : .2, sole) * (pos > 104 ? S((112 - pos) / 8) : 1), dy = W < H ? -Th * .21 * sole : 0, pezzo = (m, a) => { cx.globalAlpha = a; cx.drawImage(m, (Tw - A.width * q) / 2 + dx, (Th - A.height * q) / 2 + dy, A.width * q, A.height * q); };
  cx.globalAlpha = 1; cx.fillStyle = '#000'; cx.fillRect(0, 0, Tw, Th); pezzo(A, forza); if (foto[i] && B && w > .02) pezzo(B, forza * w); tela.classList.add('pronta');
}
passo();
