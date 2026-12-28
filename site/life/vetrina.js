// Vetrina dei prodotti: il marchio di LifePilot, in rilievo, sospeso nello spazio.
const PRODOTTI = [
  { nome: 'LifePilot', frase: 'La tua giornata, in una sola app.', riga: 'Casa, cibo, soldi, lavoro e benessere. Beta a gennaio 2027.', link: 'lifepilot.html', luce: '#ffcf94' },
];
const $ = i => document.getElementById(i), vet = $('vetrina'), tela = $('cubo'), fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
let qui = 0, ry = -.5, rx = .16, vy = 0, preso = null, entro = 0, prima = 0, giro = 0, visto = true;

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;uniform vec2 R;uniform mat3 M;uniform vec3 C;uniform vec2 O;uniform float F;uniform vec3 K;
// il marchio LP, con le misure prese dal disegno originale (centro 250,250; 150 punti = 1)
float anello(vec2 p,vec2 c,vec2 b,float r){vec2 q=abs(p-c)-b+r,m=max(q,0.);float l=length(m),d=l+min(max(q.x,q.y),0.)-r;float nx=l>.001?m.x/l:step(q.y,q.x);return abs(d)-(13.+2.5*nx);}
float piano(vec2 p){
  float L=max(anello(p,vec2(320.5,109.),vec2(200.),45.),max(p.x-210.,107.-p.y));
  float P=max(anello(p,vec2(178.5,240.5),vec2(200.5,54.5),54.),238.-p.x);P=max(P,min(271.-p.x,p.y-240.));
  vec2 g=abs(p-vec2(238.5,282.5))-vec2(15.5,109.5);return min(L,min(P,max(g.x,g.y)));}
float box(vec3 p){vec2 w=vec2(piano(vec2(p.x,-p.y)*150.+250.)/150.+.022,abs(p.z)-.15);return min(max(w.x,w.y),0.)+length(max(w,0.))-.022;}
vec3 stanza(vec3 d){ // luci da studio riflesse sul nero lucido
  vec3 c=mix(vec3(.010,.013,.022),vec3(.09,.13,.22),smoothstep(.2,-.9,d.y));vec3 so=normalize(vec3(.62,.42,.45));float q=max(0.,dot(d,so));c+=K*(pow(q,60.)*2.4+pow(q,7.)*.42);
  float s=smoothstep(.10,.0,abs(d.x+.62)-.13)*smoothstep(-.35,.15,d.y);c+=vec3(.62,.76,1.)*s*.8;
  s=smoothstep(.2,.0,abs(d.x-.78)-.05)*smoothstep(-.6,.1,d.y);c+=K*s*.8;
  c+=vec3(.75,.84,1.)*smoothstep(.55,.95,d.y)*.6;return c;}
void main(){
  vec2 u=(gl_FragCoord.xy-O)/F;vec3 ro=C,rd=normalize(vec3(u,-1.));
  float b=dot(ro,rd),h=b*b-dot(ro,ro)+2.9;if(h<0.){gl_FragColor=vec4(0.);return;}
  vec3 o=ro*M,d=rd*M;float t=max(0.,-b-sqrt(h)),fine=-b+sqrt(h),vic=1.,e;bool ok=false;
  for(int i=0;i<90;i++){e=box(o+d*t);if(e<.0012){ok=true;break;}vic=min(vic,e/t*F);t+=e;if(t>fine)break;}
  float a=ok?1.:clamp(1.-vic,0.,1.);if(a<=0.){gl_FragColor=vec4(0.);return;}
  vec3 p=o+d*t;vec2 k=vec2(.004,0.);
  vec3 n=normalize(vec3(box(p+k.xyy)-box(p-k.xyy),box(p+k.yxy)-box(p-k.yxy),box(p+k.yyx)-box(p-k.yyx)));
  vec3 w=normalize(M*n);
  float fr=pow(1.-max(0.,dot(w,-rd)),4.);
  // perla chiara davanti, metallo scuro sui fianchi, il Sole che accende i bordi
  float fronte=smoothstep(.80,.97,abs(n.z)),sole=max(0.,dot(w,normalize(vec3(.80,.35,.30)))),luce=max(0.,dot(w,normalize(vec3(-.35,.5,.9))));
  vec3 ri=stanza(reflect(rd,w)),lato=vec3(.030,.036,.052)+ri*(.55+.45*fr)+K*(.72*sole*sole);
  vec3 perla=vec3(.93,.925,.91)*(.56+.52*luce)+ri*(.10+.5*fr)+K*.16*sole;
  gl_FragColor=vec4(min(mix(lato,perla,fronte),1.)*a,a);}`;
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = n => gl.getUniformLocation(pr, n), uR = U('R'), uM = U('M'), uC = U('C'), uO = U('O'), uF = U('F'), uK = U('K');
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

function metti(i) {
  qui = (i + PRODOTTI.length) % PRODOTTI.length; const p = PRODOTTI[qui];
  $('gigante').textContent = p.nome; $('frase').textContent = p.frase; $('riga').textContent = p.riga; $('entra').textContent = 'Entra in ' + p.nome; $('entra').href = p.link; tela.setAttribute('aria-label', 'Il marchio di ' + p.nome + ' sospeso nello spazio');
}
function cambia(d) { if (giro) return; giro = .001; vet.classList.add('cambia'); setTimeout(() => { metti(qui + d); vet.classList.remove('cambia'); }, 420); }
$('giri').hidden = PRODOTTI.length < 2; $('prima').onclick = () => cambia(-1); $('poi').onclick = () => cambia(1);

function entra(e) { // la telecamera passa dentro la P, poi si apre il prodotto
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey)) return; if (e) e.preventDefault(); if (entro) return;
  entro = .0001; vet.classList.add('dentro');
  const link = PRODOTTI[qui].link; setTimeout(() => { location.href = link; }, fermo ? 350 : 1400);
}
$('entra').onclick = entra;
addEventListener('pageshow', e => { if (e.persisted) { entro = 0; vet.classList.remove('dentro'); } });
tela.onpointerdown = e => { preso = { x: e.clientX, y: e.clientY, m: 0 }; tela.setPointerCapture(e.pointerId); tela.classList.add('preso'); };
tela.onpointermove = e => { if (!preso || entro) return; const dx = e.clientX - preso.x, dy = e.clientY - preso.y; preso.m += Math.abs(dx) + Math.abs(dy); vy = dx * .008; ry += vy; rx = Math.max(-.7, Math.min(.8, rx + dy * .005)); preso.x = e.clientX; preso.y = e.clientY; };
const lascia = e => { const p = preso; preso = null; tela.classList.remove('preso'); if (p && p.m < 6 && e.type === 'pointerup' && sulCubo(e)) entra(); }; tela.onpointerup = lascia; tela.onpointercancel = lascia;
let cen = [0, 0, 1], spazioCubo = [0, 1]; const misuraCubo = () => { spazioCubo = [76, document.querySelector('.testo').offsetTop]; }; addEventListener('resize', misuraCubo); document.fonts?.ready.then(misuraCubo); misuraCubo(); const sulCubo = e => { const r = tela.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - cen[0], e.clientY - r.top - cen[1]) < cen[2]; };
new IntersectionObserver(v => { visto = v[0].isIntersecting; }).observe(vet);

function passo(ms) {
  requestAnimationFrame(passo); const dt = Math.min(.05, (ms - prima) / 1000 || 0); prima = ms; if (!visto) return;
  const W = vet.clientWidth, H = vet.clientHeight, alto = W < H, dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * dpr), h = Math.round(H * dpr); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
  const T = ms / 1000; if (entro) entro = Math.min(1, entro + dt / 1.25);
  if (!preso && !entro) { vy *= Math.pow(.05, dt); ry += vy; const c = Math.round(ry / (2 * Math.PI)) * 2 * Math.PI + (fermo ? -.3 : Math.sin(ms / 1900) * .52); ry += (c - ry) * Math.min(1, dt * 1.6); rx += (.16 - rx) * Math.min(1, dt * 1.2); }
  if (giro) { giro += dt / .85; ry += dt * 7.4 * Math.sin(Math.PI * Math.min(1, giro)); if (giro >= 1) giro = 0; }
  const k = entro * entro * (3 - 2 * entro), q = Math.PI * 2, dritto = Math.round(ry / q) * q, a = ry + (dritto - ry) * Math.min(1, k * 1.7), b = (rx + (fermo ? 0 : Math.sin(T * .8) * .05)) * (1 - Math.min(1, k * 1.7));
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), lato = Math.min(alto ? Math.min(W * .84, (spazioCubo[1] - spazioCubo[0]) * .86) : Math.min(H * .74, W * .46)), D = 6.2, z = D + (-.1 - D) * Math.pow(k, .8), F = lato / 1.96 * (D - 1);
  const su = fermo ? 0 : Math.sin(T * 1.1) * 9, cx = alto ? W / 2 : W * .56, cy = (alto ? (spazioCubo[0] + spazioCubo[1]) / 2 : H * .5) + su; cen = [cx, cy, lato * .72];
  gl.viewport(0, 0, w, h); gl.uniform2f(uR, w, h); gl.uniformMatrix3fv(uM, false, [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]);
  gl.uniform3f(uC, .40 * k, .063 * k, z); gl.uniform2f(uO, cx * dpr, (H - cy) * dpr); gl.uniform1f(uF, F * dpr); gl.uniform3fv(uK, rgb(PRODOTTI[qui].luce));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
metti(0); requestAnimationFrame(passo);

/* lo sfondo: stelle, un velo di Via Lattea e il Sole in lontananza. Si disegna una volta sola, così non pesa */
{ const c = $('spazio'), g = c.getContext('webgl', { alpha: false, antialias: false }); if (g) {
  const F = `precision highp float;uniform vec2 R;uniform vec3 s;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float r=0.,a=.5;for(int i=0;i<6;i++){r+=n(p)*a;p=p*2.03+vec2(17.3,9.1);a*=.5;}return r;}
vec3 stelle(vec2 q,float l,float soglia,float gr){vec2 i=floor(q/l),f=q/l-i;float a=h(i+l);if(a<soglia)return vec3(0.);vec2 c=.2+.6*vec2(h(i+3.7),h(i+9.1));float d=length(f-c)*l,m=pow((a-soglia)/(1.-soglia),3.),t=h(i+5.5);
  return mix(vec3(.66,.79,1.),vec3(1.,.86,.68),t*t)*(.22+1.1*m)*(exp(-d*d/(gr*(.35+m)))+m*.10*exp(-d/(gr*2.4)));}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/s.z,p=q/420.;vec2 r=vec2(p.x*.82+p.y*.57,-p.x*.57+p.y*.82);
  float b=exp(-pow((r.y-.42)*1.25,2.)),v=fb(r*1.7+3.),w=fb(r*4.2+v);vec3 c=vec3(.006,.009,.018);c+=b*(vec3(.050,.062,.105)*smoothstep(.25,.85,v)+vec3(.075,.050,.045)*smoothstep(.45,.95,w)*v);c*=1.-.55*b*smoothstep(.5,.75,w);
  c+=stelle(q,9.,.80-.22*b,.16)*.5+stelle(q+31.,23.,.72,.34)*.8+stelle(q+77.,71.,.70,.8);
  vec2 m=q-s.xy;float l=length(m),z=7.;vec3 g=vec3(1.,.74,.42);c+=g*(.55*exp(-l/26.)+.20*exp(-l/90.)+.07*exp(-l/260.));
  float a=atan(m.y,m.x);c+=vec3(1.,.86,.64)*exp(-l/44.)*.35*pow(abs(cos(a*3.+.5)),40.);c+=vec3(1.,.82,.6)*.20*exp(-abs(m.y)/1.3)*exp(-abs(m.x)/120.);
  c=mix(c,vec3(1.,.985,.94),smoothstep(z+1.4,z-1.4,l));c+=(h(gl_FragCoord.xy)-.5)*.010;gl_FragColor=vec4(c,1.);}`;
  const o = g.createProgram(); g.attachShader(o, sh2(g.VERTEX_SHADER, VS)); g.attachShader(o, sh2(g.FRAGMENT_SHADER, F)); g.bindAttribLocation(o, 0, 'p'); g.linkProgram(o); g.useProgram(o);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  let wd = 0, hg = 0; const dipingi = () => { const w = vet.clientWidth, a = vet.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (w === wd && a === hg) return; wd = w; hg = a; c.width = w * d; c.height = a * d; g.viewport(0, 0, c.width, c.height); g.uniform2f(g.getUniformLocation(o, 'R'), c.width, c.height); g.uniform3f(g.getUniformLocation(o, 's'), w * (w < a ? .88 : .86), a * (w < a ? .17 : .27), d); g.drawArrays(g.TRIANGLES, 0, 3); };
  addEventListener('resize', dipingi); dipingi();
  function sh2(t, s) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(x)); return x; }
} }
/* si preparano le immagini della casa, così entrando la scena c'è già */
setTimeout(() => { for (const f of ['davanti-notte', 'davanti-giorno', 'casa-pianta', 'giardino', 'luna']) new Image().src = `foto/${f}.webp`; }, 1500);
