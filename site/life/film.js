// Il film di Life: dal Sole a Roma, avanza e torna indietro con lo scorrimento.
const N = 320, DUR = 25.6, film = document.getElementById('film'), tela = film.querySelector('canvas'), cx = tela.getContext('2d', { alpha: false });
const frasi = [...film.querySelectorAll('[data-t]')].map(e => { const [a, b] = e.dataset.t.split(',').map(Number); return { e, a, b, su: e.classList.contains('fondo') ? 0 : 60 }; });
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, nome = i => String(i).padStart(3, '0');
let verso = '', foto = [], pos = 0, ultimo = '', giro = 0;
const S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

/* si scaricano pochi fotogrammi sparsi, poi solo quelli vicini a dove si è: chi non scorre non consuma dati */
const sparsi = [32, 16, 8].flatMap(p => Array.from({ length: N / p }, (_, i) => i * p)), BASE = { v: 'film/hv/', o: 'film/ho/' };
const VICINI = 28; let est = 'avif', inviati = new Set(), attivi = 0;
function carica(v) { verso = v; foto = new Array(N); ultimo = ''; giro++; inviati = new Set(); attivi = 0; riempi(); }
function prossimo() { for (const i of sparsi) if (!inviati.has(i)) return i; const c = ora(); for (let k = 0; k < VICINI; k++) for (const i of [c + k, c - k]) if (i >= 0 && i < N && !inviati.has(i)) return i; return -1; }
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
let LW = 0, LH = 0;
/* la tela ha sempre la stessa forma dello spazio che occupa: si ricontrolla a ogni fotogramma, così il Sole resta tondo */
function misura() {
  const w = tela.clientWidth, h = tela.clientHeight; if (!w || !h || (w === LW && h === LH)) return; LW = w; LH = h;
  const v = w < h ? 'v' : 'o', d = Math.min(devicePixelRatio || 1, 3, (v === 'v' ? 1170 : 2200) / w); tela.width = Math.round(w * d); tela.height = Math.round(h * d); cx.imageSmoothingQuality = 'high'; ultimo = ''; if (v !== verso) carica(v);
}
function vicino(i) { for (let k = 0; k < N; k++) { if (foto[i - k]) return i - k; if (foto[i + k]) return i + k; } return -1; }
function disegna() {
  misura();
  const r = film.getBoundingClientRect(), meta = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  pos += (meta - pos) * (fermo ? 1 : .14); if (Math.abs(meta - pos) < .00004) pos = meta;
  document.body.classList.toggle('film', r.bottom > 90);
  if (r.bottom > 0) {
    const t = tempo(), i = vicino(ora()), f = i + '|' + tela.width + '|' + verso;
    if (i >= 0 && f !== ultimo) { const m = foto[i], k = Math.max(tela.width / m.width, tela.height / m.height), w = m.width * k, h = m.height * k; cx.drawImage(m, (tela.width - w) / 2, (tela.height - h) / 2, w, h); ultimo = f; }
    sgombra(); if (attivi < 6) riempi();
    for (const { e, a, b, su } of frasi) {
      const o = (a < 0 ? 1 : S((t - a) / .55)) * (b > DUR ? 1 : 1 - S((t - b + .5) / .5)), y = a < 0 ? 0 : (1 - S((t - a) / .8)) * su, z = b > DUR ? 0 : S((t - b + .5) / .6) * su;
      e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; e.style.transform = fermo ? '' : `translate3d(0,${(y - z).toFixed(1)}px,0)`;
    }
  }
  requestAnimationFrame(disegna);
}
disegna();
