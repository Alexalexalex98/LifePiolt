// Il film di Life: dal Sole a Roma, avanza e torna indietro con lo scorrimento.
const N = 320, DUR = 25.6, film = document.getElementById('film'), tela = film.querySelector('canvas'), cx = tela.getContext('2d', { alpha: false });
const frasi = [...film.querySelectorAll('[data-t]')].map(e => { const [a, b] = e.dataset.t.split(',').map(Number); return { e, a, b, su: e.classList.contains('fondo') ? 0 : 60 }; });
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, nome = i => String(i).padStart(3, '0');
let verso = '', foto = [], pos = 0, ultimo = '', giro = 0;
const S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

function carica(v) { // prima pochi fotogrammi sparsi, poi quelli in mezzo: si può scorrere subito
  verso = v; foto = new Array(N); ultimo = ''; const io = ++giro, coda = [], visti = new Set();
  for (const p of [32, 8, 4, 2, 1]) for (let i = 0; i < N; i += p) if (!visti.has(i)) { visti.add(i); coda.push(i); }
  const avanti = () => {
    if (io !== giro || !coda.length) return;
    const i = coda.shift(), m = new Image(); m.decoding = 'async';
    m.onload = () => { if (io === giro) { foto[i] = m; ultimo = ''; } avanti(); }; m.onerror = avanti; m.src = `film/${v}/${nome(i)}.webp`;
  };
  for (let k = 0; k < 6; k++) avanti();
}
function misura() {
  const r = tela.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); tela.width = Math.round(r.width * d); tela.height = Math.round(r.height * d); ultimo = '';
  const v = r.width < r.height ? 'v' : 'o'; if (v !== verso) carica(v);
}
function vicino(i) { for (let k = 0; k < N; k++) { if (foto[i - k]) return i - k; if (foto[i + k]) return i + k; } return -1; }
function disegna() {
  const r = film.getBoundingClientRect(), meta = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  pos += (meta - pos) * (fermo ? 1 : .14); if (Math.abs(meta - pos) < .00004) pos = meta;
  document.body.classList.toggle('film', r.bottom > 90);
  if (r.bottom > 0) {
    const t = Math.min(DUR - .08, 1.1 + pos * DUR * 1.02), i = vicino(Math.min(N - 1, Math.round(t / DUR * N))), f = i + '|' + tela.width + '|' + verso;
    if (i >= 0 && f !== ultimo) { const m = foto[i], k = Math.max(tela.width / m.width, tela.height / m.height), w = m.width * k, h = m.height * k; cx.drawImage(m, (tela.width - w) / 2, (tela.height - h) / 2, w, h); ultimo = f; }
    for (const { e, a, b, su } of frasi) {
      const o = (a < 0 ? 1 : S((t - a) / .55)) * (b > DUR ? 1 : 1 - S((t - b + .5) / .5)), y = a < 0 ? 0 : (1 - S((t - a) / .8)) * su, z = b > DUR ? 0 : S((t - b + .5) / .6) * su;
      e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; e.style.transform = fermo ? '' : `translate3d(0,${(y - z).toFixed(1)}px,0)`;
    }
  }
  requestAnimationFrame(disegna);
}
addEventListener('resize', misura); misura(); disegna();
