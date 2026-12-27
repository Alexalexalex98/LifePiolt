const $ = i => document.getElementById(i);

/* ---------- modulo e biglietto ---------- */
{
  const f = $('mod'), K = 'life-bozza', val = n => new FormData(f).get(n) || '';
  try { const o = JSON.parse(sessionStorage.getItem(K) || '{}'); for (const [k, v] of Object.entries(o)) { const e = f.elements[k]; if (e && k !== 'consenso') e.value = v; } } catch {}
  const conSoldi = () => /contributo|socio/i.test(val('come'));
  const agg = () => { $('bn').textContent = val('nome').trim() || 'Tu'; $('be').textContent = val('email').trim() || 'la tua email'; $('bc').textContent = val('come'); $('soldi').hidden = $('soldi').disabled = !conSoldi(); $('bq').textContent = conSoldi() ? val('importo') : 'Nessuno'; };
  f.addEventListener('input', () => { agg(); try { const o = Object.fromEntries(new FormData(f)); delete o['form-name']; delete o.sito; sessionStorage.setItem(K, JSON.stringify(o)); } catch {} }); agg();
  f.addEventListener('submit', async e => {
    e.preventDefault(); const b = $('invia'), s = $('esito');
    if (/claude/i.test(location.hostname) || !/^https?:$/.test(location.protocol)) { s.textContent = "Questa è l'anteprima: il modulo funziona, ma la richiesta parte solo dal sito pubblicato."; return; }
    b.disabled = true; s.textContent = 'Invio in corso…';
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() });
      if (!r.ok) throw 0; try { sessionStorage.removeItem(K); } catch {}
      s.textContent = ''; f.hidden = true; f.style.display = 'none'; $('fatto').hidden = false; $('fatto').focus();
    } catch { s.textContent = 'La richiesta non è partita. I tuoi dati sono ancora qui: riprova tra poco.'; }
    b.disabled = false;
  });
}

/* ---------- la casa ---------- */
const STANZE = {
  cucina: { n: 'Cucina', t: 'Cosa mangio oggi?', p: 'Chiedilo a Theia: ti propone ricette con il tempo e le calorie.' },
  studio: { n: 'Studio', t: 'Cosa devo fare oggi?', p: 'Impegni e cose da fare insieme, così la testa resta libera.' },
  soggiorno: { n: 'Soggiorno', t: 'Dove finiscono i miei soldi?', p: 'Entrate, uscite e scadenze in un quadro solo.' },
  camera: { n: 'Camera', t: 'Perché non riesco a staccare?', p: '48 esercizi guidati per respirare, calmarti e dormire.' },
};
const OGG = {
  cucina: { s: 'cucina', n: 'Ricette', t: 'Le ricette di Theia', p: 'Scrivi «cosa mangio?» e scegli: tempo, difficoltà e calorie sono già lì.' },
  plan: { s: 'studio', n: 'Agenda', t: "L'agenda", p: 'Il mese intero e, sotto, la giornata che hai scelto.' },
  task: { s: 'studio', n: 'Cose da fare', t: 'Le cose da fare', p: "Tocca il quadratino e passa alla prossima. Anche con scadenza e timer." },
  soldi: { s: 'soggiorno', n: 'Bollette', t: 'Il quadro dei soldi', p: 'Un punteggio, quattro voci chiare e le prossime scadenze.' },
  calma: { s: 'camera', n: 'Calma', t: 'I percorsi per stare meglio', p: 'Meditare, dormire, calmare l\u2019ansia. Sono aiuti quotidiani, non una terapia.' },
};
const nomi = Object.keys(STANZE), cassa = $('casa'), tela = $('c'), fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let sc, stato = 'alba', visto = true, px = 0, py = 0, giro = 0;
try {
  const [{ creaScena, PUNTI, CENTRI }] = await Promise.all([import('./scena.js'), document.fonts.load('300 40px Jost', 'LIFE')]);
  sc = creaScena(tela, { fermo });
  const segni = $('segni');
  segni.innerHTML = CENTRI.map(c => `<button class="st" id="st-${c.id}"><b>${STANZE[c.id].n}</b></button>`).join('') + PUNTI.map(p => `<button class="pt" id="pt-${p.id}" aria-label="${OGG[p.id].t}: guarda nell'app"><i></i><span>${OGG[p.id].n}</span></button>`).join('');
  const scrivi = (t, p, bottoni) => {
    const z = $('testo'), io = ++giro; z.classList.add('via');
    setTimeout(() => { if (io !== giro) return; $('tt').textContent = t; $('tp').textContent = p; $('az').replaceChildren(...bottoni.map(([n, f, v]) => { const b = document.createElement('button'); b.className = 'b' + (v ? ' v' : ''); b.textContent = n; b.onclick = f; return b; })); z.classList.remove('via'); }, fermo ? 0 : 380);
  };
  const giu = id => () => $(id).scrollIntoView();
  const vai = n => {
    stato = n; sc.vai(n, performance.now()); sc.evidenzia(-1); $('gira').hidden = true;
    if (n === 'alto') scrivi('Scegli una stanza', 'Questa è casa tua. Tocca il posto dove oggi perdi più tempo.', [["Torna all'inizio", () => vai('alba'), 1]]);
    else if (n === 'alba') scrivi('Quanto del tuo tempo libero se ne va per organizzare la vita?', 'Life la rende più semplice, una stanza alla volta.', [['Entra in casa', () => vai('alto')], ['Scopri Life', giu('life'), 1]]);
    else { const s = STANZE[n], i = nomi.indexOf(n), o = Object.keys(OGG).find(k => OGG[k].s === n); scrivi(s.t, s.p, [["Guarda nell'app", () => apri(o)], i < 3 ? ['Vai in ' + STANZE[nomi[i + 1]].n.toLowerCase(), () => vai(nomi[i + 1]), 1] : ['Voglio sostenerlo', giu('sostieni'), 1], ["Dall'alto", () => vai('alto'), 1]]); }
  };
  const tenda = f => { $('tenda').classList.add('su'); setTimeout(() => { f(); $('tenda').classList.remove('su'); }, fermo ? 0 : 300); };
  const apri = o => { const s = OGG[o].s; stato = 'tel'; tenda(() => { sc.telefono(o); $('gira').hidden = false; }); scrivi(OGG[o].t, OGG[o].p, [['Voglio sostenerlo', giu('sostieni')], ['Torna in ' + STANZE[s].n.toLowerCase(), () => { stato = s; tenda(() => { sc.telefono(null); vai(s); }); }, 1]]); };
  CENTRI.forEach((c, i) => { const b = $('st-' + c.id); b.onclick = () => vai(c.id); b.onpointerenter = b.onfocus = () => sc.evidenzia(i); b.onpointerleave = b.onblur = () => sc.evidenzia(-1); });
  PUNTI.forEach(p => { $('pt-' + p.id).onclick = () => apri(p.id); });

  /* trascinare: guardarsi intorno, o girare il telefono */
  let giu1 = null; const lascia = () => { giu1 = null; };
  tela.addEventListener('pointerdown', e => { giu1 = [e.clientX, e.clientY]; }); addEventListener('pointerup', lascia); addEventListener('pointercancel', lascia);
  addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; if (!giu1) return; const t = e.pointerType === 'touch'; sc.trascina(e.clientX - giu1[0], t ? 0 : e.clientY - giu1[1]); giu1 = [e.clientX, e.clientY]; });
  addEventListener('keydown', e => { if (!visto || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; const k = { ArrowLeft: -30, ArrowRight: 30 }[e.key]; if (k) sc.trascina(k, 0); if (e.key === 'Escape' && nomi.includes(stato)) vai('alto'); });
  const osserva = new IntersectionObserver(([x]) => { if (x.isIntersecting && !visto) { visto = true; requestAnimationFrame(ciclo); } visto = x.isIntersecting; }); osserva.observe(cassa);
  const misure = new ResizeObserver(() => sc.misura()); misure.observe(cassa);
  function ciclo(t) {
    if (!visto) return; requestAnimationFrame(ciclo); sc.mouse(px, py); sc.disegna(t);
    const w = cassa.clientWidth, h = cassa.clientHeight, via = sc.inViaggio();
    const segna = (el, v, si) => { const q = si && !via ? sc.suSchermo(v) : null; el.classList.toggle('si', !!q?.ok); if (q?.ok && el.classList.contains('pt')) el.classList.toggle('sx', q.x > .6); if (q?.ok) el.style.transform = `translate(${q.x * w}px,${q.y * h}px)${el.className.startsWith('st') ? ' translate(-50%,-50%)' : ''}`; };
    CENTRI.forEach(c => segna($('st-' + c.id), c.p, stato === 'alto')); PUNTI.forEach(p => segna($('pt-' + p.id), p.p, OGG[p.id].s === stato));
  }
  requestAnimationFrame(t => { sc.disegna(t); cassa.classList.add('pronta'); requestAnimationFrame(ciclo); vai('alba'); });
  window.__life = { vai, apri };
} catch (e) { console.warn('Vista 3D non disponibile', e); }
