import { creaPalco } from './palco.js';
import { creaTelefono, STANZE, nome } from './app.js';
const $ = i => document.getElementById(i), caldo = [.8, .77, .72], notte = [.42, .4, .42];
/* le foto delle stanze: per cambiarle basta sostituire il file e le coordinate dei punti (0-1 da sinistra e dall'alto) */
const FOTO = {
  fuori: { f: 'casa.webp', fx: .55, mx: .62, fy: .55, neb: [.3, .34, .44], p: { persone: [.6, .72], rete: [.36, .55], viaggi: [.83, .52] }, d: 'Le persone, i viaggi e quello che vuoi condividere.' },
  camera: { f: 'camera.webp', fx: .5, mx: .3, fy: .52, neb: notte, p: { sospiro: [.74, .42], dormire: [.079, .515], sos: [.4, .6], diario: [.1, .65], umore: [.33, .34] }, d: 'Il posto per calmarsi, dormire e guardarsi dentro.' },
  cucina: { f: 'cucina.webp', fx: .5, mx: .42, fy: .5, neb: caldo, p: { frigo: [.71, .4], cucino: [.43, .52], pasti: [.175, .43], digiuno: [.35, .56] }, d: 'Che cosa hai, che cosa manca, che cosa si mangia.' },
  soggiorno: { f: 'soggiorno.webp', fx: .5, mx: .42, fy: .52, neb: caldo, p: { theia: [.27, .66], agenda: [.55, .69], casa: [.345, .555], garanzie: [.65, .52] }, d: 'Il centro della casa: chiedi a Theia e dividi i compiti.' },
  studio: { f: 'studio.webp', fx: .55, mx: .58, fy: .42, neb: [.7, .74, .8], p: { soldi: [.66, .3], mese: [.47, .455], stipendio: [.67, .565], task: [.33, .385], turni: [.1, .32], concentra: [.51, .22], documenti: [.62, .425] }, d: 'Soldi, lavoro e documenti, senza più rincorrerli.' },
  bagno: { f: 'bagno.webp', fx: .55, mx: .75, fy: .52, neb: caldo, p: { acqua: [.765, .58], salute: [.85, .34] }, d: 'Il corpo, giorno per giorno.' },
  palestra: { f: 'palestra.webp', fx: .5, mx: .5, fy: .5, neb: [.24, .26, .3], p: { allena: [.6, .47] }, d: 'Allenamenti guidati, anche se parti da zero.' },
};
const N = Object.keys(FOTO), scene = N.map(k => ({ z: 1.02, ...FOTO[k] })), box = $('palco'), lato = $('lato'), pins = $('pins'), tel = creaTelefono($('schermo')), stretto = matchMedia('(max-width:900px)');
let ora = 'fuori', da = 'fuori', t0 = -1e9, P = null;
const misura = () => { $('tel').style.setProperty('--k', Math.min(1.02, (innerHeight - 140) / 804, (lato.clientWidth - 30) / 390)); metti(); };
const apri = k => { tel.apri(k); if (stretto.matches) { lato.classList.add('su'); document.body.classList.add('telsu'); $('torna').focus(); } };
const chiudi = () => { lato.classList.remove('su'); document.body.classList.remove('telsu'); tel.ferma(); tel.lista(); };
function metti() {
  const w = box.clientWidth, h = box.clientHeight, testo = $('sotto').getBoundingClientRect().top - 10;
  for (const q of pins.children) { const [x, y] = FOTO[ora].p[q.dataset.k], [a, b] = P ? P.punto(N.indexOf(ora), x, y) : [x, y], X = a * w, Y = b * h, l = q.lastElementChild.offsetWidth + 56; q.style.left = X + 'px'; q.style.top = Y + 'px'; q.classList.toggle('sx', X + l > w - 6 && X - l > 0); q.hidden = X < 26 || X > w - 26 || Y < 84 || Y > testo; }
  /* due etichette non si coprono: la seconda scende */
  const v = [...pins.children].filter(q => !q.hidden).map(q => [q, q.getBoundingClientRect()]).sort((a, b) => a[1].top - b[1].top); for (let i = 1; i < v.length; i++) for (let j = 0; j < i; j++) { const a = v[j][1], c = v[i][1]; if (c.left < a.right && c.right > a.left && c.top < a.bottom - 4) { const g = a.bottom - 4 - c.top; v[i][0].style.top = parseFloat(v[i][0].style.top) + g + 'px'; v[i][1] = v[i][0].getBoundingClientRect(); } }
}
function disegnaTesti(primo) {
  const [t, f] = STANZE[ora]; document.querySelector('.casa').classList.toggle('dentro', !primo); $('nome').textContent = primo ? 'LifePilot' : t; $('desc').textContent = primo ? 'La tua giornata in una sola app. Entra in una stanza, tocca un punto e prova la funzione sul telefono.' : FOTO[ora].d;
  document.querySelectorAll('#stanze button').forEach(q => { const s = q.dataset.s === ora && !primo; q.setAttribute('aria-current', s); if (s) q.parentElement.scrollTo({ left: q.offsetLeft - 60, behavior: 'smooth' }); });
  pins.innerHTML = primo ? '' : f.map(k => `<button class="pin" data-k="${k}"><i></i><span>${nome(k)}</span></button>`).join(''); $('entra').innerHTML = primo ? '<button class="b" data-s="camera">Entra in casa</button>' : f.map(k => `<button class="b v" data-k="${k}">${nome(k)}</button>`).join(''); $('entra').scrollLeft = 0;
  metti(); setTimeout(() => { metti(); for (const q of pins.children) q.classList.add('on'); }, primo ? 0 : 1100);
}
async function vai(s) { if (s === ora && $('nome').textContent !== 'LifePilot') return; tel.vai(s); const prima = ora; ora = s; for (const q of pins.children) q.classList.remove('on'); disegnaTesti(); if (P) { await P.carica(FOTO[s].f).catch(() => {}); if (ora !== s) return; da = prima; t0 = performance.now(); } else box.style.backgroundImage = `url(foto/${FOTO[s].f})`; }
document.addEventListener('click', ev => { const q = ev.target.closest('[data-s],.pin,#entra [data-k]'); if (!q) return; q.dataset.s ? vai(q.dataset.s) : apri(q.dataset.k); }); $('torna').onclick = chiudi; addEventListener('keydown', e => { if (e.key === 'Escape' && lato.classList.contains('su')) chiudi(); });
addEventListener('resize', misura); tel.stanze(); disegnaTesti(true); misura(); document.fonts?.ready.then(misura);
try {
  P = creaPalco(box.firstElementChild, scene); await P.carica(FOTO.fuori.f); (async () => { for (const k of N) await P.carica(FOTO[k].f).catch(() => {}); })();
  const S01 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const ciclo = t => { requestAnimationFrame(ciclo); if (document.hidden || lato.classList.contains('su')) return; const x = Math.min(1, Math.max(0, (t - t0) / (P.fermo ? 1 : 1300))); if (P.disegna(t, N.indexOf(x < 1 ? da : ora), N.indexOf(ora), x < 1 ? S01(.25, .75, x) : 0, x < 1 ? { ca: { z: 1 + S01(0, 1, x) * .9 }, cb: { z: 1.3 - S01(0, 1, x) * .3 }, corsa: Math.sin(x * Math.PI) * .16 } : {})) box.classList.add('ok'); };
  requestAnimationFrame(ciclo); metti();
} catch (e) { console.warn('Scena animata non disponibile', e); P = null; }
