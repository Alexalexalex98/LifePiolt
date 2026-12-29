/* I tre principi di Life passano uno alla volta con lo scorrimento, mentre la nebbia si apre sull'alba.
   La nebbia è disegnata a bassa risoluzione e solo quando si vede, per non pesare sui telefoni. */
const q = document.querySelector('.testa'), s = document.getElementById('crediamo'), v = [...s.querySelectorAll('dl>div')], tela = q.querySelector('canvas');
const S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
let nebbia = 1;
if (matchMedia('(prefers-reduced-motion:reduce)').matches) tela.remove();
else {
  s.classList.remove('ferma');
  const giu = () => {
    const r = s.getBoundingClientRect(), t = -r.top / (r.height - innerHeight), chiaro = S(t / .9), dopo = S((t - 1) / .15); if (t < -.7) return;
    v.forEach((e, i) => { const a = i ? S((t - i * .34 + .02) / .1) : 1, k = i < 2 ? S((t - i * .34 - .23) / .09) : 0; e.style.setProperty('--o', (a * (1 - k)).toFixed(3)); e.style.setProperty('--y', ((1 - a) * 90 - k * 90).toFixed(1) + 'px'); });
    q.style.setProperty('--luce', chiaro.toFixed(3)); q.style.setProperty('--buio', (.62 - chiaro * .42 + dopo * .38).toFixed(3));
    nebbia = 1 - chiaro * .86;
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
