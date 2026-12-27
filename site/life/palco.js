/* Il palco: foto vere a tutto schermo e una camera che ci cammina dentro. Le nuvole ci sono solo dove servono. */
const V = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const F = `precision highp float;varying vec2 v;uniform sampler2D A,B,M,L;uniform vec4 ca,cb;uniform float m,t,lett,alba,mosso,nub,corsa;uniform vec4 ga,gb;uniform vec3 neb;uniform vec2 topo,ris;uniform vec4 lr;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=n(p)*a;p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
vec2 uv(vec4 c){return (v-.5)*c.xy+c.zw;}
vec3 luce(vec3 c,vec4 g){return mix(vec3(dot(c,vec3(.3,.59,.11))),c,g.a)*g.rgb;}
vec3 scia(sampler2D s,vec2 u,vec2 c){if(corsa<.002)return texture2D(s,u).rgb;vec3 o=vec3(0.);float j=h(v*ris);for(int i=0;i<7;i++)o+=texture2D(s,u-(u-c)*corsa*(float(i)+j)/7.).rgb;return o/7.;}
void main(){float as=ris.x/ris.y;vec2 q=vec2(v.x*as,v.y);
 float f1=fb(q*1.7+vec2(t*.035,-t*.012)),f2=fb(q*3.4-vec2(t*.05,t*.01)+f1*1.3);
 vec2 ua=uv(ca)+topo*.006;float ms=texture2D(M,ua).r;
 vec2 sc=vec2(f2-.5,f1-.5)*.007*mosso*mix(1.,smoothstep(.62,.42,ua.y)*step(.12,ua.y),alba);
 vec3 a=luce(scia(A,ua+sc,ca.zw),ga);
 if(lett>.001){vec2 l=(v-lr.xy)/lr.zw+.5;float k=(l.x>0.&&l.x<1.&&l.y>0.&&l.y<1.)?texture2D(L,l).a:0.;a=mix(a,mix(vec3(1.),a,.06),k*lett*(1.-ms));}
 vec3 b=luce(scia(B,uv(cb)+topo*.006,cb.zw),gb);
 float g=f1*.6+f2*.4,e=mix(m,smoothstep(g-.16,g+.16,m*1.5-.25),nub);vec3 c=mix(a,b,e);
 float banco=sin(clamp(m,0.,1.)*3.14159);c=mix(c,neb*(.72+f2*.55),clamp(banco*(.55+f1*.95),0.,1.)*banco*nub);
 float bassa=smoothstep(.6,0.,v.y)*smoothstep(.42,.75,f2)*.2*alba;c=mix(c,neb,bassa*(1.-banco));
 float vg=smoothstep(1.25,.35,length((v-.5)*vec2(1.,.95)));c*=mix(.62,1.,vg);
 c+=(h(v*ris+fract(t))-.5)*.022;gl_FragColor=vec4(c,1.);}`;
export function creaPalco(canvas, scene, { base = 'foto/', lettere = '' } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('senza webgl');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = {}; for (const k of ['A', 'B', 'M', 'L', 'ca', 'cb', 'm', 't', 'lett', 'alba', 'mosso', 'nub', 'corsa', 'ga', 'gb', 'neb', 'topo', 'ris', 'lr']) u[k] = gl.getUniformLocation(p, k);
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE), fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tex = src => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return x; };
  const vuota = tex(null), T = {}, att = {};
  const carica = f => att[f] ??= new Promise((si, no) => { const i = new Image(); i.onload = () => { T[f] = { x: tex(i), r: i.naturalWidth / i.naturalHeight }; si(); }; i.onerror = no; i.src = base + f; });
  let LT = null; if (lettere) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.min(2048, max); c.height = c.width / 4; g.font = `200 ${c.height * .92}px Jost,"Century Gothic",sans-serif`; g.textBaseline = 'middle'; g.fillStyle = '#fff'; const n = lettere.length; [...lettere].forEach((x, i) => { g.textAlign = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center'; g.fillText(x, i === 0 ? c.width * .02 : i === n - 1 ? c.width * .98 : c.width * (.02 + .96 * (i / (n - 1)) + (i === 1 ? -.02 : 0)), c.height * .54); }); LT = tex(c); }
  let as = 1, qual = 1, mx = 0, my = 0, ox = 0, oy = 0, lento = 0, prima = 0;
  /* riempie lo schermo tenendo in vista il punto importante (fx, fy dall'alto); z = ingrandimento */
  const taglio = (s, { z = 1, x, y, k = 0 } = {}) => { z *= s.z; const r = T[s.f]?.r ?? 1.5, st = Math.min(1, Math.max(0, (1.25 - as) / .7)), sx = Math.min(1, as / r) / z, sy = Math.min(1, r / as) / z, x0 = s.fx + ((s.mx ?? s.fx) - s.fx) * st, fx = x0 + ((x ?? x0) - x0) * k, fy = 1 - (s.fy + ((y ?? s.fy) - s.fy) * k); return [sx, sy, Math.min(1 - sx / 2, Math.max(sx / 2, fx)), Math.min(1 - sy / 2, Math.max(sy / 2, fy))]; };
  const misura = () => { const d = Math.min(devicePixelRatio, 1.75) * qual, w = canvas.clientWidth, h = canvas.clientHeight; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); as = w / h; gl.viewport(0, 0, canvas.width, canvas.height); };
  addEventListener('resize', misura); if (matchMedia('(pointer:fine)').matches && !fermo) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; });
  const lega = (i, x, un) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(un, i); };
  /* pos: 0..n-1, la parte decimale è quanto si è avanti nel passaggio alla scena dopo; dentro: avanzamento lento nella scena */
  function disegna(t, a, b, m, { ca, cb, nub = 0, corsa = 0 } = {}) {
    if (prima && t - prima < 250) { lento += (t - prima - lento) * .05; if (lento > 30 && qual > .5 && t > 4000) { qual -= .15; lento = 18; misura(); } } prima = t;
    const A = scene[a], B = scene[b]; if (!T[A.f]) return false; const mm = T[B.f] ? m : 0; ox += (mx - ox) * .05; oy += (my - oy) * .05;
    const c1 = taglio(A, ca), c2 = taglio(B, cb); gl.uniform4f(u.ca, ...c1); gl.uniform4f(u.cb, ...c2);
    lega(0, T[A.f].x, u.A); lega(1, (T[B.f] ?? T[A.f]).x, u.B); lega(2, A.masc && T[A.masc] ? T[A.masc].x : vuota, u.M); lega(3, LT ?? vuota, u.L);
    const alba = A.masc ? 1 : 0, w = as < 1 ? .86 : .56 * (1 + ((ca?.z ?? 1) - 1) * .8); gl.uniform4f(u.lr, as < 1 ? .5 : .35, as < 1 ? .71 : .775, w, w * as / 4);
    gl.uniform1f(u.lett, alba && LT && T[A.masc] ? Math.max(0, 1 - m * 2.4) : 0); gl.uniform1f(u.alba, alba); gl.uniform1f(u.nub, nub); gl.uniform1f(u.corsa, fermo ? 0 : corsa); gl.uniform4f(u.ga, ...(A.luce ?? [1, 1, 1, 1])); gl.uniform4f(u.gb, ...(B.luce ?? [1, 1, 1, 1])); gl.uniform1f(u.m, mm); gl.uniform1f(u.t, fermo ? 40 : 40 + t / 1000); gl.uniform1f(u.mosso, fermo ? 0 : 1);
    const na = A.neb, nb = B.neb; gl.uniform3f(u.neb, ...na.map((x, i) => x + (nb[i] - x) * mm)); gl.uniform2f(u.topo, ox, oy); gl.uniform2f(u.ris, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
  }
  misura();
  return { disegna, carica, misura, fermo, punto: (i, x, y, cam) => { const c = taglio(scene[i], cam); return [(x - c[2]) / c[0] + .5, 1 - ((1 - y - c[3]) / c[1] + .5)]; } };
}
