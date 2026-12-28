const t = document.querySelector('.top'), b = document.getElementById('apri');
b.onclick = () => { const s = t.classList.toggle('su'); b.textContent = s ? 'Chiudi' : 'Menu'; b.setAttribute('aria-expanded', s); document.body.style.overflow = s ? 'hidden' : ''; };
addEventListener('keydown', e => { if (e.key === 'Escape' && t.classList.contains('su')) b.click(); });
const giu = () => t.classList.toggle('giu', !document.getElementById('palco') && scrollY > 30); addEventListener('scroll', giu, { passive: true }); giu();
/* sotto ogni voce, in due parole, che cosa c'è (si vede solo nel menu del telefono) */
{ const nav = t.querySelector('nav'), D = { 'index.html': 'Dal Sole fino a casa', 'prodotti.html': 'Quello che stiamo creando', 'chi-siamo.html': 'Perché nasce Life', 'sostieni.html': 'Aiutaci a costruirla' }; for (const a of nav.querySelectorAll('a')) { const s = document.createElement('small'); s.textContent = D[a.getAttribute('href')] ?? ''; a.append(s); } const m = document.createElement('p'); m.className = 'motto'; m.textContent = 'Life, per un futuro migliore'; nav.append(m); }
/* se si tocca la pagina in cui si è già, il menu si chiude */
t.querySelector('nav').addEventListener('click', e => { if (e.target.closest('[aria-current]') && t.classList.contains('su') && new URL(e.target.closest('a').href).pathname === location.pathname) { e.preventDefault(); b.click(); } });
