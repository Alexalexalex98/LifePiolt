const t = document.querySelector('.top'), b = document.getElementById('apri');
b.onclick = () => { const s = t.classList.toggle('su'); b.textContent = s ? 'Chiudi' : 'Menu'; b.setAttribute('aria-expanded', s); document.body.style.overflow = s ? 'hidden' : ''; };
addEventListener('keydown', e => { if (e.key === 'Escape' && t.classList.contains('su')) b.click(); });
const giu = () => t.classList.toggle('giu', !document.getElementById('palco') && scrollY > 30); addEventListener('scroll', giu, { passive: true }); giu();
