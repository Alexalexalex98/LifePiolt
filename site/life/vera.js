/* Il telefono della pagina: dentro c'è la vera app LifePilot (cartella lifepilot-app), con dati di esempio. */
import FUNZ from './funzioni.js';
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* funzione: nome sul sito, pagina dell'app, eventuali parametri */
const F = {
  sospiro: ['Gestire lo stress', 'mindfulness', { s: 'a2-sospiro' }], dormire: ['Prima di dormire', 'mindfulness', { s: 's1-winddown' }], sos: ['SOS: ti svegli di notte', 'mindfulness', { s: 's6-sos' }], diario: ['Diario', 'diary'], umore: ['Il tuo umore', 'mood'],
  frigo: ['Frigo e scorte', 'fitnessFridge'], cucino: ['Cosa cucino', 'fitnessCook'], pasti: ['Piano dei pasti', 'fitnessMealPlan'], digiuno: ['Digiuno intermittente', 'fasting'],
  theia: ['Theia', 'ai'], agenda: ['Plan', 'plan'], persone: ['Messaggi', 'messagesPage'], garanzie: ['Garanzie', 'warranties'],
  soldi: ['Finanze', 'lifefinance'], mese: ['Piano del mese', 'monthPlan'], stipendio: ['Ore e stipendio', 'payroll'], task: ['LifeTask', 'lifetask', { sez: 'Task' }], turni: ['Turni di lavoro', 'shifts'], concentra: ['Concentrazione', 'focus'], documenti: ['LifeDrive', 'lifedrive'],
  acqua: ['Acqua', 'fitnessWater'], salute: ['Salute', 'lifehealth'], allena: ['Allenamento', 'lifefitness', { sez: 'Allenarsi' }], casa: ['Casa e pulizie', 'lifetask', { sez: 'Casa' }], viaggi: ['LifeTravel', 'lifetravel'], rete: ['LifeNetwork', 'lifenetwork'],
};
export const STANZE = {
  camera: ['Camera', ['sospiro', 'dormire', 'sos', 'diario', 'umore']], cucina: ['Cucina', ['frigo', 'cucino', 'pasti', 'digiuno']], soggiorno: ['Soggiorno', ['theia', 'agenda', 'persone', 'garanzie']],
  studio: ['Studio', ['soldi', 'mese', 'stipendio', 'task', 'turni', 'concentra', 'documenti']], bagno: ['Bagno', ['acqua', 'salute']], palestra: ['Palestra', ['allena']], lavanderia: ['Lavanderia', ['casa']], fuori: ['Ingresso e terrazza', ['viaggi', 'rete']],
};
export const nome = k => F[k][0];

export function creaTelefono(box, vera) {
  let stanza = 'camera', app = null, pronta = false, voglio = null, tardi = 0;
  /* la vera app si scarica una volta sola, quando si entra nella prima stanza */
  const accendi = () => { if (app) return; app = document.createElement('iframe'); app.title = 'LifePilot, versione di prova'; app.allow = 'autoplay'; app.src = 'lifepilot-app/'; vera.append(app); };
  const manda = () => { if (pronta && voglio) { const [, page, params] = F[voglio]; app.contentWindow.postMessage({ lp: 'apri', page, params }, location.origin); } };
  addEventListener('message', ev => { if (ev.origin !== location.origin || !app) return; /* niente controllo su ev.source: Safari non riconosce il riquadro e l'app non si apriva mai */ if (ev.data?.lp === 'pronta') { pronta = true; manda(); } if (ev.data?.lp === 'chiudi') document.getElementById(document.body.classList.contains('telsu') ? 'torna' : 'alla').click(); if (ev.data?.lp === 'aperta' && voglio) setTimeout(() => { clearTimeout(tardi); vera.classList.add('pronta'); }, 250); });
  const lista = () => { voglio = null; vera.hidden = true; vera.classList.remove('pronta'); if (pronta) app.contentWindow.postMessage({ lp: 'apri', page: 'home' }, location.origin); const [t, f] = STANZE[stanza]; box.innerHTML = `<header><b>${e(t)}</b></header><div class="lis">${f.map(k => `<button data-k="${k}"><b>${e(nome(k))}</b><span>Apri</span></button>`).join('')}</div>` + FUNZ[stanza].map(([n, v]) => `<div class="card"><h4>${e(n)}</h4><ul>${v.map(x => `<li>${e(x[0])}${x[1] ? ' <em class="g">In arrivo</em>' : ''}</li>`).join('')}</ul></div>`).join(''); box.scrollTop = 0; };
  const apri = k => { accendi(); voglio = k; vera.hidden = false; vera.classList.remove('pronta'); vera.querySelector('p').textContent = `Apro ${nome(k)}…`; clearTimeout(tardi); tardi = setTimeout(() => { vera.querySelector('p').textContent = 'Ci sta mettendo un po\u2019: dipende dalla connessione.'; }, 12000); manda(); };
  return { vai: s => { stanza = s; lista(); accendi(); }, apri, lista };
}
