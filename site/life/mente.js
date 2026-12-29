/* I pensieri arrivano, la nebbia si alza; poi se ne vanno uno alla volta e il cielo si apre.
   La nebbia è disegnata a bassa risoluzione e solo quando si vede, per non pesare sui telefoni. */
const q = document.querySelector('.testa'), s = document.getElementById('mente'), v = [...s.querySelectorAll('li')], tela = q.querySelector('canvas');
const S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, dove = [[-1, -.5], [1, -.6], [1, .5], [-1, .6], [1.1, 0], [0, -1]];
let nebbia = .3;
if (matchMedia('(prefers-reduced-motion:reduce)').matches) tela.remove();
else {
  s.classList.remove('ferma');
  const giu = () => {
    const r = s.getBoundingClientRect(), t = -r.top / (r.height - innerHeight), via = S((t - .42) / .34), chiaro = S((t - .46) / .36), dopo = S((t - 1) / .12), telefono = innerWidth < innerHeight;
    if (t < -.7) return;
    v.forEach((e, i) => {
      const e1 = S((t - i * .055 + .02) / .08), k = S((t - .42 - i * .05) / .13), d = dove[i];
      e.style.setProperty('--o', (e1 * (1 - k)).toFixed(3)); e.style.setProperty('--z', (.86 + e1 * .14 + k * .3).toFixed(3));
      e.style.setProperty('--x', (d[0] * k * (telefono ? 90 : 260)).toFixed(1) + 'px'); e.style.setProperty('--y', ((1 - e1) * 40 + d[1] * k * 190).toFixed(1) + 'px');
    });
    s.style.setProperty('--d', (1 - S((t - .62) / .1)).toFixed(3)); s.style.setProperty('--f', S((t - .75) / .12).toFixed(3));
    q.style.setProperty('--luce', chiaro.toFixed(3)); q.style.setProperty('--buio', (.72 - chiaro * .5 + dopo * .4).toFixed(3));
    nebbia = .25 + S(t / .36) * .75 - via * .88;
  };
  addEventListener('scroll', giu, { passive: true }); addEventListener('resize', giu); giu();
  const g = tela.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (g) {
    const sh = (k, c) => { const x = g.createShader(k); g.shaderSource(x, c); g.compileShader(x); return x; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform float t,n,r;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float u(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float b(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*u(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec2 p=vec2(v.x*r,v.y)*2.1;float w=b(p+vec2(t*.05,-t*.02));float c=b(p+w*1.5+vec2(-t*.035,t*.012));
float d=smoothstep(.34,.86,c+.14*(1.-v.y))*n*mix(1.,.72,v.y);gl_FragColor=vec4(mix(vec3(.30,.36,.47),vec3(.62,.66,.75),c)*d*.8,d*.8);}`));
    g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    const U = k => g.getUniformLocation(p, k), T = U('t'), N = U('n'), R = U('r'); let id = 0, ora = nebbia, prima = 0;
    const misura = () => { const b = tela.getBoundingClientRect(); tela.width = Math.ceil(b.width / 3); tela.height = Math.ceil(b.height / 3); g.viewport(0, 0, tela.width, tela.height); };
    const passo = m => { id = requestAnimationFrame(passo); if (m - prima < 30) return; prima = m; ora += (nebbia - ora) * .12; g.uniform1f(T, m / 1000); g.uniform1f(N, ora); g.uniform1f(R, tela.width / tela.height); g.drawArrays(g.TRIANGLES, 0, 3); };
    addEventListener('resize', misura); misura();
    new IntersectionObserver(([e]) => { cancelAnimationFrame(id); id = e.isIntersecting ? requestAnimationFrame(passo) : 0; }).observe(q);
  }
}
