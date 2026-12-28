/* invio dei moduli brevi (beta e contatti) senza cambiare pagina; senza JavaScript si arriva a grazie.html */
for (const f of document.querySelectorAll('form.mod')) f.addEventListener('submit', async e => {
  e.preventDefault(); const b = f.querySelector('button'), s = f.querySelector('.esito'), ok = f.parentElement.querySelector('.fatto');
  b.disabled = true; s.textContent = 'Invio in corso…';
  try {
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() });
    if (!r.ok) throw 0; s.textContent = ''; f.hidden = true; f.style.display = 'none'; ok.hidden = false; ok.focus();
  } catch { s.textContent = 'Non è partito. Quello che hai scritto è ancora qui: riprova tra poco.'; }
  b.disabled = false;
});
