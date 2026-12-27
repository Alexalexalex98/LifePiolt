import { creaPalco } from './palco.js';
const scene = [
  { f: 'alba.webp', masc: 'alba-maschera.png', fx: .5, mx: .27, fy: .5, z: 1, neb: [.86, .74, .74] },
  { f: 'nebbia.webp', fx: .5, mx: .4, fy: .45, z: 1.02, neb: [.78, .76, .72] },
  { f: 'terra.webp', fx: .5, mx: .45, fy: .5, z: 1.02, neb: [.16, .2, .3] },
  { f: 'bosco.webp', fx: .5, mx: .42, fy: .5, z: 1.02, neb: [.72, .68, .46] },
  { f: 'sole.webp', fx: .55, mx: .62, fy: .5, z: 1.02, neb: [.93, .6, .42] },
  { f: 'casa.webp', fx: .55, mx: .62, fy: .55, z: 1.02, neb: [.3, .34, .44] },
];
const box = document.getElementById('palco'), sez = [...document.querySelectorAll('.scena')], dentro = sez.map(s => s.firstElementChild), lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let y = scrollY;
/* p va da 0 (sezione in cima) a 1 (sezione finita): testo fermo, poi esce, e la nebbia porta alla scena dopo */
const stato = y => { const H = innerHeight; let i = 0; while (i < sez.length - 1 && y >= sez[i + 1].offsetTop) i++; return [i, lim((y - sez[i].offsetTop) / sez[i].offsetHeight)]; };
function testi(y, fermo) { const H = innerHeight; dentro.forEach((d, i) => { const s = sez[i], k = (y - s.offsetTop) / H, lungo = s.offsetHeight / H - 1, ent = i ? lim((k + .28) / .34) : 1, esc = i < sez.length - 1 ? lim((lungo - .12 - k) / .4) : 1, o = Math.min(ent, esc); d.style.setProperty('--o', o.toFixed(3)); d.style.setProperty('--y', fermo ? 0 : `${((1 - ent) * 60 - (1 - esc) * 50).toFixed(1)}px`); d.classList.toggle('via', o < .01); }); }
try {
  await document.fonts.load('200 40px Jost', 'LIFE').catch(() => {});
  const p = creaPalco(box.firstElementChild, scene, { lettere: 'LIFE' });
  await Promise.all([p.carica('alba.webp'), p.carica('alba-maschera.png')]); (async () => { for (const s of scene.slice(1)) await p.carica(s.f).catch(() => {}); })();
  const ciclo = t => { requestAnimationFrame(ciclo); if (document.hidden) return; y += (scrollY - y) * (p.fermo ? 1 : .12); testi(y, p.fermo); const [i, k] = stato(y), n = Math.min(i + 1, scene.length - 1), m = i === n ? 0 : lim((k - .5) / .5); if (p.disegna(t, i, n, m, 1 + k * .3, 1 + (m - 1) * -.12)) box.classList.add('ok'); };
  requestAnimationFrame(ciclo);
} catch (e) { console.warn('Scena animata non disponibile', e); const f = () => { testi(scrollY, true); box.style.backgroundImage = `url(foto/${scene[stato(scrollY)[0]].f})`; }; addEventListener('scroll', f, { passive: true }); f(); }
