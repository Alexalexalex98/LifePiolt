/* le cose da tenere a mente svaniscono con lo scorrimento, poi resta una frase sola */
const s = document.getElementById('mente'), v = [...s.querySelectorAll('li')], h = s.querySelector('h2'), p = s.querySelector('p'), S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
if (matchMedia('(prefers-reduced-motion:reduce)').matches) s.classList.add('ferma');
else {
  const giu = () => { const r = s.getBoundingClientRect(), t = -r.top / (r.height - innerHeight); if (t < -.6 || t > 1.6) return;
    v.forEach((e, i) => { const k = S((t - .1 - i * .085) / .12); e.style.setProperty('--o', 1 - k); e.style.setProperty('--x', (k * 60).toFixed(1) + 'px'); }); h.style.opacity = 1 - S((t - .6) / .1); p.style.setProperty('--f', S((t - .68) / .14)); };
  addEventListener('scroll', giu, { passive: true }); addEventListener('resize', giu); giu();
}
