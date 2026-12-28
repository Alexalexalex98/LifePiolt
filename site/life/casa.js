import { creaPalco } from './palco.js';
import { tuffati, risali, daiQuadro, stanzaIn } from './arrivo.js';
import { creaTelefono, STANZE, nome } from './vera.js';
const $ = i => document.getElementById(i), caldo = [.8, .77, .72], notte = [.42, .4, .42];
/* le foto delle stanze: per cambiarle basta sostituire il file e le coordinate dei punti (0-1 da sinistra e dall'alto) */
const FOTO = {
  camera: { f: 's-camera.webp', fx: .5, mx: .72, fy: .5, neb: notte, p: { sospiro: [.3, .78], dormire: [.79, .33], sos: [.725, .7], diario: [.5, .85], umore: [.91, .68] }, d: 'Il posto per calmarsi, dormire e guardarsi dentro.' },
  bagno: { f: 's-bagno.webp', fx: .5, mx: .45, fy: .5, neb: caldo, p: { acqua: [.425, .56], salute: [.42, .27] }, d: 'Il corpo, giorno per giorno.' },
  cucina: { f: 's-cucina.webp', fx: .5, mx: .72, fy: .5, neb: caldo, p: { frigo: [.14, .32], cucino: [.63, .565], pasti: [.82, .82], digiuno: [.94, .67] }, d: 'Che cosa hai, che cosa manca, che cosa si mangia.' },
  soggiorno: { f: 's-soggiorno.webp', fx: .5, mx: .4, fy: .5, neb: caldo, p: { theia: [.63, .8], agenda: [.135, .25], persone: [.4, .3], garanzie: [.85, .73] }, d: 'Il centro della casa: chiedi a Theia, ritrova le persone, organizza.' },
  studio: { f: 's-studio.webp', fx: .5, mx: .55, fy: .5, neb: caldo, p: { soldi: [.56, .34], mese: [.6, .69], stipendio: [.42, .72], task: [.17, .59], turni: [.85, .19], concentra: [.74, .89], documenti: [.92, .67] }, d: 'Soldi, lavoro e documenti, senza più rincorrerli.' },
  palestra: { f: 's-palestra.webp', fx: .5, mx: .3, fy: .5, neb: caldo, p: { allena: [.29, .42], casa: [.71, .52] }, d: 'Allenamenti guidati e faccende divise tra tutti.' },
  fuori: { f: 's-fuori.webp', fx: .5, mx: .4, fy: .5, neb: caldo, p: { viaggi: [.135, .75], rete: [.53, .27] }, d: 'La valigia pronta e la tavola per gli amici.' },
};
const N = Object.keys(FOTO), scene = N.map(k => ({ z: 1.02, ...FOTO[k] })), box = $('palco'), lato = $('lato'), pins = $('pins'), tel = creaTelefono($('schermo'), $('vera')), stretto = matchMedia('(max-width:900px)');
let ora = 'soggiorno', da = 'soggiorno', t0 = -1e9, P = null;
const misura = () => { $('tel').style.setProperty('--k', Math.min(1.02, (innerHeight - 140) / 804, (lato.clientWidth - 30) / 390)); metti(); };
const apri = k => { tel.apri(k); if (stretto.matches) { lato.classList.add('su'); document.body.classList.add('telsu'); $('torna').focus(); } };
const chiudi = () => { lato.classList.remove('su'); document.body.classList.remove('telsu'); tel.lista(); };
function metti() {
  const w = box.clientWidth, h = box.clientHeight, testo = $('sotto').getBoundingClientRect().top - 10;
  for (const q of pins.children) { const [x, y] = FOTO[ora].p[q.dataset.k], [a, b] = P ? P.punto(N.indexOf(ora), x, y) : [x, y], X = a * w, Y = b * h, l = q.lastElementChild.offsetWidth + 56; q.style.left = X + 'px'; q.style.top = Y + 'px'; q.classList.toggle('sx', X + l > w - 6 && X - l > 0); q.hidden = X < 26 || X > w - 26 || Y < 84 || Y > testo || Y > h - 20; }
  /* due etichette non si coprono: la seconda scende */
  const v = [...pins.children].filter(q => !q.hidden).map(q => [q, q.getBoundingClientRect()]).sort((a, b) => a[1].top - b[1].top); for (let i = 1; i < v.length; i++) for (let j = 0; j < i; j++) { const a = v[j][1], c = v[i][1]; if (c.left < a.right && c.right > a.left && c.top < a.bottom - 4) { const g = a.bottom - 4 - c.top; v[i][0].style.top = parseFloat(v[i][0].style.top) + g + 'px'; v[i][1] = v[i][0].getBoundingClientRect(); } }
}
function disegnaTesti() {
  const [t, f] = STANZE[ora]; $('nome').textContent = t; $('desc').textContent = FOTO[ora].d + (stretto.matches ? ' Trascina la foto per guardarti intorno.' : '');
  document.querySelectorAll('#stanze button').forEach(q => { const s = q.dataset.s === ora; q.setAttribute('aria-current', s); if (s) q.parentElement.scrollTo({ left: q.offsetLeft - 60, behavior: 'smooth' }); });
  pins.innerHTML = f.map(k => `<button class="pin" data-k="${k}"><i></i><span>${nome(k)}</span></button>`).join(''); $('entra').innerHTML = f.map(k => `<button class="b v" data-k="${k}">${nome(k)}</button>`).join(''); $('entra').scrollLeft = 0;
  metti(); setTimeout(() => { metti(); for (const q of pins.children) q.classList.add('on'); }, 1100);
}
/* dalla pianta alla stanza e ritorno */
let inviaggio = false;
async function entra(s) {
  if (inviaggio) return; inviaggio = true; const gia = document.body.classList.contains('instanza'); await Promise.race([P ? P.carica(FOTO[s].f).catch(() => {}) : 0, new Promise(r => setTimeout(r, 4000))]);
  const volo = tuffati(s); if (gia) { chiudi(); document.body.classList.remove('instanza'); } await volo;
  ora = da = s; t0 = -1e9; if (!P) box.style.backgroundImage = `url(foto/${FOTO[s].f})`; tel.vai(s); disegnaTesti(); misura(); document.body.classList.add('instanza'); $('casa').removeAttribute('aria-hidden'); inviaggio = false;
}
async function esci() { if (inviaggio) return; inviaggio = true; chiudi(); const v = risali(); document.body.classList.remove('instanza'); $('casa').setAttribute('aria-hidden', 'true'); await v; inviaggio = false; }
/* dove cade la foto nello schermo: serve alla telecamera per arrivarci esatta */
daiQuadro(s => { if (!P) return null; const w = box.clientWidth, h = box.clientHeight, i = N.indexOf(s), [a, b] = P.punto(i, 0, 0), [c, d] = P.punto(i, 1, 1); return { w, h, l: a * w, t: b * h, fw: (c - a) * w, fh: (d - b) * h }; });
{ const q = document.querySelector('.quadro'); q.addEventListener('click', e => { if (e.target.closest('button')) return; const r = q.getBoundingClientRect(), s = stanzaIn(e.clientX - r.left, e.clientY - r.top); if (s) entra(s); }); q.addEventListener('pointermove', e => { const r = q.getBoundingClientRect(); q.style.cursor = stanzaIn(e.clientX - r.left, e.clientY - r.top) ? 'pointer' : ''; }); }
document.querySelectorAll('[data-stanza]').forEach(q => { q.onclick = () => entra(q.dataset.stanza); }); $('risali').onclick = esci;
const vai = s => { if (s !== ora) entra(s); };
document.addEventListener('click', ev => { const q = ev.target.closest('#stanze [data-s],#schermo [data-k],.pin,#entra [data-k]'); if (!q) return; q.dataset.s ? vai(q.dataset.s) : apri(q.dataset.k); }); $('torna').onclick = chiudi; $('alla').onclick = () => tel.lista(); addEventListener('keydown', e => { if (e.key === 'Escape' && lato.classList.contains('su')) chiudi(); });
addEventListener('resize', misura); misura();
/* col dito si guarda a destra e a sinistra nella stanza */
{ const vista = document.querySelector('.vista'); let x0 = null; vista.addEventListener('pointerdown', e => { x0 = e.clientX; }); addEventListener('pointerup', () => { x0 = null; }); addEventListener('pointercancel', () => { x0 = null; });
  addEventListener('pointermove', e => { if (x0 === null) return; const s = scene[N.indexOf(ora)], w = box.clientWidth, larga = box.clientHeight * 1.86, m = Math.min(.5, w / larga / 2); s.fx = s.mx = Math.min(1 - m, Math.max(m, s.mx - (e.clientX - x0) / larga)); x0 = e.clientX; metti(); }); } document.fonts?.ready.then(misura);
try {
  P = creaPalco(box.firstElementChild, scene); setTimeout(async () => { for (const k of N) await P.carica(FOTO[k].f).catch(() => {}); }, 2500);
  const S01 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const ciclo = t => { requestAnimationFrame(ciclo); if (document.hidden || !document.body.classList.contains('instanza') || lato.classList.contains('su')) return; const x = Math.min(1, Math.max(0, (t - t0) / (P.fermo ? 1 : 1300))); if (P.disegna(t, N.indexOf(x < 1 ? da : ora), N.indexOf(ora), x < 1 ? S01(.25, .75, x) : 0, x < 1 ? { ca: { z: 1 + S01(0, 1, x) * .9 }, cb: { z: 1.3 - S01(0, 1, x) * .3 }, corsa: Math.sin(x * Math.PI) * .16 } : {})) box.classList.add('ok'); };
  requestAnimationFrame(ciclo); metti();
} catch (e) { console.warn('Scena animata non disponibile', e); P = null; }
