import { tuffati, risali, collega, punto, stanzaIn } from './arrivo.js';
import { creaTelefono, STANZE, nome } from './vera.js';
const $ = i => document.getElementById(i);
/* i punti sugli oggetti: 0-1 da sinistra e dall'alto, nel primo piano della stanza (per lavanderia e terrazza, nella pianta) */
const FOTO = {
  camera: { p: { sospiro: [.47, .53], dormire: [.665, .225], sos: [.265, .225], diario: [.4, .825], umore: [.6, .83] }, d: 'Il posto per calmarsi, dormire e guardarsi dentro.' },
  bagno: { p: { acqua: [.46, .25], salute: [.665, .5] }, d: 'Il corpo, giorno per giorno.' },
  cucina: { p: { frigo: [.635, .25], cucino: [.14, .43], pasti: [.52, .565], digiuno: [.225, .22] }, d: 'Che cosa hai, che cosa manca, che cosa si mangia.' },
  soggiorno: { p: { theia: [.7, .295], agenda: [.525, .52], persone: [.42, .215], garanzie: [.5, .76] }, d: 'Il centro della casa: chiedi a Theia, ritrova le persone, organizza.' },
  studio: { p: { soldi: [.575, .375], mese: [.565, .485], stipendio: [.685, .455], task: [.29, .22], turni: [.87, .485], concentra: [.58, .6], documenti: [.285, .43] }, d: 'Soldi, lavoro e documenti, senza più rincorrerli.' },
  palestra: { p: { allena: [.38, .47] }, d: 'Allenamenti guidati, per casa e palestra.' },
  lavanderia: { p: { casa: [.8537, .5695] }, d: 'Le pulizie divise tra tutti, un giorno alla volta.' },
  fuori: { p: { viaggi: [.483, .905], rete: [.56, .9] }, d: 'La valigia pronta e la tavola per gli amici.' },
};
const lato = $('lato'), pins = $('pins'), tel = creaTelefono($('schermo'), $('vera')), stretto = matchMedia('(max-width:900px)');
let ora = 'soggiorno';
const misura = () => { $('tel').style.setProperty('--k', Math.min(1.02, (innerHeight - 156) / 804, (lato.clientWidth - 30) / 390)); metti(); };
/* lo spazio libero per la stanza: sotto il menu, sopra il testo, a sinistra del telefono */
const riquadro = () => { const w = stretto.matches ? innerWidth : innerWidth - lato.clientWidth, y = 76, giu = $('sotto').getBoundingClientRect().top; return { x: 0, y, w, h: Math.max(180, giu - y - 8) }; };
const apri = k => { tel.apri(k); if (stretto.matches) { lato.classList.add('su'); document.body.classList.add('telsu'); $('torna').focus(); } };
const chiudi = () => { lato.classList.remove('su'); document.body.classList.remove('telsu'); tel.lista(); };
function metti() {
  const w = riquadro().w; for (const q of pins.children) { const [X, Y] = punto(ora, ...FOTO[ora].p[q.dataset.k]), l = q.lastElementChild.offsetWidth + 56; q.style.left = X + 'px'; q.style.top = Y + 'px'; q.classList.toggle('sx', X + l > w - 6 && X - l > 0); }
/* due etichette non si coprono: se non c'è posto resta solo il punto, il nome è comunque nei pulsanti sotto */
  const punti = [...pins.children].map(q => { const x = parseFloat(q.style.left), y = parseFloat(q.style.top); return { q, left: x - 11, right: x + 11, top: y - 10, bottom: y + 10 }; }), messi = [], sotto = $('sotto').getBoundingClientRect().top; for (const q of pins.children) { const s = q.lastElementChild; s.style.visibility = ''; let ok = false; for (const lato of [q.classList.contains('sx'), !q.classList.contains('sx')]) { q.classList.toggle('sx', lato); const c = s.getBoundingClientRect(); if (c.left > 4 && c.right < w - 4 && c.bottom < sotto && ![...messi, ...punti.filter(a => a.q !== q)].some(a => c.left < a.right + 4 && c.right > a.left - 4 && c.top < a.bottom + 3 && c.bottom > a.top - 3)) { messi.push(c); ok = true; break; } } if (!ok) s.style.visibility = 'hidden'; }
}
function disegnaTesti() {
  const [t, f] = STANZE[ora]; $('nome').textContent = t; $('desc').textContent = FOTO[ora].d;
  document.querySelectorAll('#stanze button').forEach(q => { const s = q.dataset.s === ora; q.setAttribute('aria-current', s); if (s) q.parentElement.scrollTo({ left: q.offsetLeft - 60, behavior: 'smooth' }); });
  pins.innerHTML = f.map(k => `<button class="pin" data-k="${k}"><i></i><span>${nome(k)}</span></button>`).join(''); $('entra').innerHTML = f.map(k => `<button class="b v" data-k="${k}">${nome(k)}</button>`).join(''); $('entra').scrollLeft = 0;
  
}
/* dalla pianta alla stanza e ritorno */
let inviaggio = false; const C = document.body.classList;
collega(riquadro, () => {});
async function entra(s) {
  if (inviaggio) return; inviaggio = true; if (C.contains('instanza')) { chiudi(); C.remove('instanza'); await new Promise(r => setTimeout(r, 120)); }
  ora = s; tel.vai(s); disegnaTesti(); $('tel').style.setProperty('--k', Math.min(1.02, (innerHeight - 156) / 804, (lato.clientWidth - 30) / 390)); await tuffati(s);
  metti(); C.add('instanza'); $('casa').removeAttribute('aria-hidden'); setTimeout(() => { metti(); for (const q of pins.children) q.classList.add('on'); }, 150); inviaggio = false;
}
async function esci() { if (inviaggio) return; inviaggio = true; chiudi(); C.remove('instanza'); $('casa').setAttribute('aria-hidden', 'true'); await risali(); inviaggio = false; }
{ const q = document.querySelector('.quadro'); q.addEventListener('click', e => { if (e.target.closest('button')) return; const r = q.getBoundingClientRect(), s = stanzaIn(e.clientX - r.left, e.clientY - r.top); if (s) entra(s); }); q.addEventListener('pointermove', e => { const r = q.getBoundingClientRect(); q.style.cursor = stanzaIn(e.clientX - r.left, e.clientY - r.top) ? 'pointer' : ''; }); }
document.querySelectorAll('[data-stanza]').forEach(q => { q.onclick = () => entra(q.dataset.stanza); }); $('risali').onclick = esci;
const vai = s => { if (s !== ora) entra(s); };
document.addEventListener('click', ev => { const q = ev.target.closest('#stanze [data-s],#schermo [data-k],.pin,#entra [data-k]'); if (!q) return; q.dataset.s ? vai(q.dataset.s) : apri(q.dataset.k); }); $('torna').onclick = chiudi; $('alla').onclick = () => tel.lista(); addEventListener('keydown', e => { if (e.key === 'Escape' && lato.classList.contains('su')) chiudi(); });
addEventListener('resize', misura); misura();
document.fonts?.ready.then(misura);
