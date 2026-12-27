const $ = i => document.getElementById(i);
{
  const f = $('mod'), K = 'life-bozza', val = n => new FormData(f).get(n) || '';
  try { const o = JSON.parse(sessionStorage.getItem(K) || '{}'); for (const [k, v] of Object.entries(o)) { const e = f.elements[k]; if (e && k !== 'consenso') e.value = v; } } catch {}
  const conSoldi = () => /contributo|socio/i.test(val('come'));
  const agg = () => { $('bn').textContent = val('nome').trim() || 'Tu'; $('bp').textContent = val('progetto') === 'LifePilot' ? 'LifePilot' : 'Life'; $('be').textContent = val('email').trim() || 'la tua email'; $('bc').textContent = val('come'); $('soldi').hidden = $('soldi').disabled = !conSoldi(); $('bq').textContent = conSoldi() ? val('importo') : 'Nessuno'; };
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

