import { creaPalco } from './palco.js';
/* Un solo viaggio, una sola giornata: dalla vetta all'alba al paese, alla casa, alle stanze, e di nuovo fuori quando è sera.
   via = come si passa alla scena dopo: "avanti" entra nel punto x,y della foto; "indietro" esce dal punto x,y della foto seguente. */
const scene = [
  { f: 'alba.webp', masc: 'alba-maschera.png', fx: .5, mx: .27, fy: .5, z: 1, neb: [.86, .74, .74], ora: 6.5, via: { x: .5, y: .66, z: 2.4, nub: 1 } },
  { f: 'paese.webp', fx: .5, mx: .3, fy: .5, z: 1.01, neb: [.86, .84, .82], luce: [.98, .93, .87, .9], ora: 8, via: { x: .11, y: .48, z: 3.6, nub: .3 } },
  { f: 'giorno.webp', fx: .5, mx: .68, fy: .55, z: 1.01, neb: [.8, .8, .78], luce: [.97, .94, .9, .95], ora: 9.5, via: { x: .74, y: .6, z: 4.4 } },
  { f: 'soggiorno.webp', fx: .5, mx: .46, fy: .5, z: 1.01, neb: [.8, .8, .78], luce: [.97, .94, .9, 1.05], ora: 11, via: { x: .5, y: .47, z: 3.9 }, segni: [['Le pulizie divise', .345, .55], ['Gli impegni di tutti', .565, .52], ['Le persone a cui tieni', .775, .55]] },
  { f: 'cucina.webp', fx: .5, mx: .44, fy: .5, z: 1.01, neb: [.8, .8, .78], luce: [.97, .94, .9, 1.05], ora: 13, via: { x: .6, y: .52, z: 4.2, indietro: 1 }, segni: [['Cosa si mangia', .43, .5], ['La spesa', .3, .55], ['Cosa c\'è in frigo', .7, .42]] },
  { f: 'tavolo.webp', fx: .5, mx: .3, fy: .5, z: 1.01, neb: [.8, .8, .78], luce: [.97, .94, .9, 1.05], ora: 17, via: { x: .72, y: .62, z: 4.4, indietro: 1 }, segni: [['Le bollette', .31, .6], ['Lo stipendio', .47, .62], ['Turni e documenti', .16, .62]] },
  { f: 'casa.webp', fx: .5, mx: .62, fy: .55, z: 1.01, neb: [.3, .34, .44], ora: 20.5, via: { z: 1.12 } },
  { f: 'casa.webp', fx: .5, mx: .62, fy: .55, z: 1.131, neb: [.3, .34, .44], ora: 22 },
];
const box = document.getElementById('palco'), sez = [...document.querySelectorAll('.scena')], dentro = sez.map(s => s.firstElementChild), segni = document.getElementById('segni'), orol = document.getElementById('ora');
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sfuma = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
scene.forEach((s, i) => (s.segni || []).forEach(g => { const e = document.createElement('span'); e.textContent = g[0]; segni.append(e); g.push(e, i); }));
let y = scrollY;
const stato = y => { let i = 0; while (i < sez.length - 1 && y >= sez[i + 1].offsetTop) i++; return [i, lim((y - sez[i].offsetTop) / sez[i].offsetHeight)]; };
function testi(y, fermo) { const H = innerHeight; dentro.forEach((d, i) => { const s = sez[i], k = (y - s.offsetTop) / H, lungo = s.offsetHeight / H - 1, ent = i ? lim((k + .2) / .3) : 1, esc = i < sez.length - 1 ? lim((lungo - .3 - k) / .35) : 1, o = Math.min(ent, esc); d.style.setProperty('--o', o.toFixed(3)); d.style.setProperty('--y', fermo ? 0 : `${((1 - ent) * 60 - (1 - esc) * 50).toFixed(1)}px`); d.classList.toggle('via', o < .01); }); }
/* dove guarda la camera durante il passaggio (m da 0 a 1) */
function camera(i, m) {
  const v = scene[i].via; if (!v || !m) return { mix: 0 };
  if (v.x == null) return { mix: 0, ca: { z: 1 + (v.z - 1) * sfuma(0, 1, m) } };
  const e = sfuma(0, 1, m), corsa = Math.sin(m * Math.PI) * .2, nub = v.nub || 0;
  if (v.indietro) { const q = (1 - e) ** 1.6; return { mix: sfuma(.12, .42, m), ca: { z: 1 + e * .1 }, cb: { z: 1 + (v.z - 1) * q, x: v.x, y: v.y, k: Math.min(1, (1 - e) * 1.5) }, corsa, nub }; }
  return { mix: nub === 1 ? m : sfuma(.55, .88, m), ca: { z: 1 + (v.z - 1) * e ** 1.6, x: v.x, y: v.y, k: Math.min(1, e * 1.5) }, corsa: nub === 1 ? 0 : corsa, nub };
}
function scritte(P, i, m, c, y) {
  const w = innerWidth, h = innerHeight, alto = dentro[i].firstElementChild.getBoundingClientRect().top - 14, presi = [];
  for (const s of scene) for (const [, x, yy, e, j] of s.segni || []) { if (j !== i) { e.style.opacity = 0; continue; } const [a, b] = P.punto(i, x, yy, c.ca), X = a * w, Y = b * h, l = e.offsetWidth / 2, r = [X - l, X + l, Y - e.offsetHeight, Y], fuori = r[0] < 12 || r[1] > w - 12 || r[2] < 80 || Y > alto || presi.some(q => r[0] < q[1] + 14 && r[1] > q[0] - 14 && r[2] < q[3] - 60 + 60 && r[3] > q[2]); if (!fuori) presi.push(r); const k = (y - sez[i].offsetTop) / h; e.style.opacity = fuori ? 0 : Math.min(lim((k + .05) / .15), lim(1 - m * 6)); e.style.transform = `translate(${(X - l).toFixed(1)}px,${(Y - e.offsetHeight).toFixed(1)}px)`; }
}
function orologio(i, k) { const a = scene[i].ora, b = scene[Math.min(i + 1, scene.length - 1)].ora, t = a + (b - a) * k, q = Math.floor(t * 12) * 5; orol.textContent = `${String(Math.floor(q / 60)).padStart(2, '0')}:${String(q % 60).padStart(2, '0')}`; }
try {
  await document.fonts.load('200 40px Jost', 'LIFE').catch(() => {});
  const P = creaPalco(box.firstElementChild, scene, { lettere: 'LIFE' });
  await Promise.all([P.carica('alba.webp'), P.carica('alba-maschera.png')]); (async () => { for (const s of scene.slice(1)) await P.carica(s.f).catch(() => {}); })();
  const ciclo = t => { requestAnimationFrame(ciclo); if (document.hidden) return; y += (scrollY - y) * (P.fermo ? 1 : .12); testi(y, P.fermo); const [i, k] = stato(y), n = Math.min(i + 1, scene.length - 1), m = i === n ? 0 : lim((k - .42) / .58), c = camera(i, m); if (P.disegna(t, i, n, c.mix, c)) box.classList.add('ok'); scritte(P, i, m, c, y); orologio(i, k); };
  requestAnimationFrame(ciclo);
} catch (e) { console.warn('Scena animata non disponibile', e); const f = () => { testi(scrollY, true); const [i, k] = stato(scrollY); orologio(i, k); box.style.backgroundImage = `url(foto/${scene[i].f})`; }; addEventListener('scroll', f, { passive: true }); f(); }
