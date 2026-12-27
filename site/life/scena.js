import * as T from './lib/three.min.js';
const { RoundedBoxGeometry, RoomEnvironment } = T;

/* Una casa in fila: si entra dal portico (z = 0) e si cammina verso -z.
   Ogni stanza è lunga 7 m. A destra le finestre, a sinistra i mobili. */
const L = 7, W = 3, H = 3, ROOMS = 4, END = -L * ROOMS;
const zc = i => -L * i - L / 2;

/* ---------- la luce di ogni scena ---------- */
const luceDi = (top, hor, fog, sun, si, sd, amb, lamp, notte = 0) => ({ top: new T.Color(top), hor: new T.Color(hor), fog: new T.Color(fog), sun: new T.Color(sun), si, sd: new T.Vector3(...sd), amb, lamp, notte });
const LUCI = {
  alba: luceDi('#5f7f96', '#f0b49a', '#cfa79a', '#ffc09a', 2.8, [60, 18, -40], .62, 1),
  alto: luceDi('#6fa3bd', '#f3d3b4', '#b9c0b4', '#ffe2bd', 3.6, [30, 44, 16], .6, .7),
  cucina: luceDi('#6fa3bd', '#f3d3b4', '#cdbcae', '#ffd9ae', 4.4, [34, 24, 6], .62, .6),
  studio: luceDi('#4f97bd', '#d5e6e2', '#b4cccb', '#fff0d8', 4.6, [30, 30, -4], .68, .4),
  soggiorno: luceDi('#4b5f86', '#f39a6b', '#a97a70', '#ff9a55', 4.6, [40, 14, -8], .42, 1.1),
  camera: luceDi('#0c1a2c', '#27425a', '#1a2c3c', '#9dbfe6', 1.2, [30, 26, -10], .2, 1.25, 1),
};
/* ---------- le inquadrature: largo = computer, stretto = telefono ---------- */
const stanza = i => ({ largo: [[1.95, 1.55, zc(i) + 2.45], [-2.2, 1.12, zc(i) - .95]], stretto: [[2.35, 1.6, zc(i) + 2.75], [-1.9, .2, zc(i) - .75]], tetto: 0, r: i });
const VISTE = {
  alba: { largo: [[4.6, 2.5, 25], [.6, 5.4, -12]], stretto: [[4.2, 2.6, 29], [.4, 5.2, -12]], tetto: 0, r: -1 },
  alto: { largo: [[8.5, 25, -14], [.4, 0, -14]], stretto: [[0, 46, -5], [0, 0, -8.5]], tetto: 1, r: -1 },
  cucina: stanza(0), studio: stanza(1), soggiorno: stanza(2), camera: stanza(3),
};
export const CENTRI = ['cucina', 'studio', 'soggiorno', 'camera'].map((id, i) => ({ id, p: new T.Vector3(0, H, zc(i)) }));

export const PUNTI = [
  { id: 'cucina', r: 0, p: [-2.1, 1.75, zc(0) - 2.35] },
  { id: 'plan', r: 1, p: [-2.88, 1.75, zc(1) + .1] },
  { id: 'task', r: 1, p: [-1.75, .98, zc(1) - .85] },
  { id: 'soldi', r: 2, p: [-.35, .56, zc(2) - .55] },
  { id: 'calma', r: 3, p: [-2.3, .98, zc(3) - .1] },
].map(x => ({ ...x, p: new T.Vector3(...x.p) }));

/* ---------- disegni dei materiali ---------- */
let seme = 7; const rnd = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
function tela(w, h, f, rx = 1, ry = 1, colore = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (colore) t.colorSpace = T.SRGBColorSpace; return t;
}
const venature = (g, x, y, w, h, base, scuro) => {
  g.fillStyle = base; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < w / 2.2; i++) { g.strokeStyle = scuro; g.globalAlpha = .05 + rnd() * .16; g.lineWidth = .6 + rnd() * 1.6; const a = x + rnd() * w; g.beginPath(); g.moveTo(a, y); g.bezierCurveTo(a + rnd() * 10 - 5, y + h * .3, a + rnd() * 14 - 7, y + h * .6, a + rnd() * 8 - 4, y + h); g.stroke(); }
  g.restore(); g.globalAlpha = 1;
};
const legno = (base, scuro, rx, ry) => tela(256, 512, (g, w, h) => venature(g, 0, 0, w, h, base, scuro), rx, ry);
const parquet = (toni, scuro) => tela(1024, 1024, (g, w, h) => {
  const n = 8, q = w / n; for (let i = 0; i < n; i++) { let y = -rnd() * 300; while (y < h) { const l = 300 + rnd() * 340; venature(g, i * q, y, q, l, toni[Math.floor(rnd() * toni.length)], scuro); g.fillStyle = 'rgba(20,8,2,.45)'; g.fillRect(i * q, y, q, 2); g.fillRect(i * q, y, 1.6, l); y += l; } }
}, 1, 1);
const intonaco = col => tela(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const r = 14 + rnd() * 60, x = rnd() * w, y = rnd() * h, k = g.createRadialGradient(x, y, 0, x, y, r), v = rnd() > .5 ? 255 : 0; k.addColorStop(0, `rgba(${v},${v},${v},.028)`); k.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, 2, 1);
const pietra = (base, vena) => tela(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.strokeStyle = vena; g.globalAlpha = .08 + rnd() * .3; g.lineWidth = .5 + rnd() * 2.4; let x = rnd() * w, y = 0; g.beginPath(); g.moveTo(x, y); while (y < h) { x += rnd() * 70 - 28; y += 12 + rnd() * 34; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1; });
const stoffa = col => tela(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = rnd() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${rnd() * .09})`; g.fillRect(x, y, 2, 1); } }, 5, 5);

/* rumore per le montagne */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const rum = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (hash(a, b) * (1 - s) + hash(a + 1, b) * s) * (1 - t) + (hash(a, b + 1) * (1 - s) + hash(a + 1, b + 1) * s) * t; };
const creste = (x, y) => { let s = 0, a = .5, f = 1, p = 1; for (let i = 0; i < 6; i++) { let n = 1 - Math.abs(rum(x * f + i * 19, y * f - i * 7) * 2 - 1); n *= n; s += n * a * p; p = n; a *= .52; f *= 2.05; } return s; };
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function suolo(x, z) {
  const dx = Math.max(0, Math.abs(x) - 9), dz = z < END - 5 ? END - 5 - z : Math.max(0, z - 30), d = Math.hypot(dx, dz);
  const cima = Math.exp(-(((x + 8) / 85) ** 2) - (((z + 245) / 95) ** 2)) * 30;
  return liscio(4, 40, d) * (rum(x * .03, z * .03) * 3 - 1.2) + liscio(48, 210, d) * creste(x * .0088 + 3.1, z * .0088 + 1.7) * 74 + cima * liscio(40, 160, d) - .02;
}

export function creaScena(canvas, { fermo }) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.06;
  r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(48, 1, .08, 900);
  s.fog = new T.Fog('#cfa79a', 20, 330);
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();

  const mat = (color, rough = .8, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, ...extra });
  const mt = (map, rough = .8, extra = {}) => new T.MeshStandardMaterial({ map, roughness: rough, ...extra });
  const add = (geo, m, x, y, z, o = {}) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); if (o.ry) q.rotation.y = o.ry; if (o.rx) q.rotation.x = o.rx; if (o.rz) q.rotation.z = o.rz; q.castShadow = o.cast ?? true; q.receiveShadow = true; s.add(q); return q; };
  const tetto = new T.Group(); s.add(tetto); const su = q => { tetto.add(q); return q; };
  const box = (w, h, d, m, x, y, z, o) => add(new T.BoxGeometry(w, h, d), m, x, y, z, o);
  const soft = (w, h, d, m, x, y, z, o = {}) => add(new RoundedBoxGeometry(w, h, d, 4, o.r ?? Math.min(w, h, d) * .32), m, x, y, z, o);
  const cil = (a, b, h, m, x, y, z, o = {}) => add(new T.CylinderGeometry(a, b, h, o.n ?? 28, 1, !!o.open), m, x, y, z, o);
  const palla = (q, m, x, y, z, o) => add(new T.SphereGeometry(q, 24, 16), m, x, y, z, o);

  /* cielo */
  const cu = { top: { value: new T.Color() }, hor: { value: new T.Color() }, sole: { value: new T.Vector3() }, sc: { value: new T.Color() }, notte: { value: 0 } };
  const cielo = new T.Mesh(new T.SphereGeometry(700, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: cu,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,hor,sole,sc;uniform float notte;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.14+n(p*8.7)*.08;}
      void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.72));float a=max(dot(q,normalize(sole)),0.);c+=sc*(pow(a,14.)*.28+pow(a,300.)*.8)*(1.-notte);
      vec2 u=q.xz/(q.y+.22)*1.5;float k=smoothstep(.5,.82,fb(u*vec2(.8,1.9)))*smoothstep(.02,.2,y);c=mix(c,mix(hor*1.12,vec3(1.),.25*(1.-notte)),k*.5*(1.-notte*.8));
      vec2 g=q.xz/(q.y+.3)*130.;float st=step(.9965,h(floor(g)))*smoothstep(.45,.0,length(fract(g)-.5));c+=st*notte*smoothstep(.05,.3,y);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  cielo.renderOrder = -2; s.add(cielo);

  /* terra e montagne */
  const N = 230, tg = new T.PlaneGeometry(860, 860, N, N); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -110);
  const tp = tg.attributes.position, tc = new Float32Array(tp.count * 3), col = new T.Color(), prato = new T.Color('#4f6345'), bosco = new T.Color('#31453d'), roccia = new T.Color('#6f6a6c'), neve = new T.Color('#eef0f2');
  for (let i = 0; i < tp.count; i++) { let x = tp.getX(i), z = tp.getZ(i); const y = suolo(x, z); tp.setY(i, y); const m = rum(x * .06, z * .06) * 9; col.copy(prato).lerp(bosco, liscio(2, 13, y + m * .3)).lerp(roccia, liscio(22, 40, y + m)).lerp(neve, liscio(46, 60, y + m)); tc.set([col.r, col.g, col.b], i * 3); }
  tg.setAttribute('color', new T.BufferAttribute(tc, 3)); tg.computeVertexNormals();
  const terra = new T.Mesh(tg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .5 })); terra.receiveShadow = true; s.add(terra);

  /* le quattro lettere, grandi, dietro la montagna */
  const lettere = [...'LIFE'].map((ch, i) => {
    const t = tela(512, 640, (g, w, h) => { g.font = '300 620px Jost, "Century Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(ch, w / 2, h / 2 + 26); });
    const q = new T.Mesh(new T.PlaneGeometry(1, 1.25), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false, toneMapped: false })); q.renderOrder = -1; q.userData.i = i; s.add(q); return q;
  });

  /* abeti */
  const ab = new T.InstancedMesh(new T.ConeGeometry(1, 3.4, 7), mat('#2d4038', 1, { envMapIntensity: .4 }), 340); { const o = new T.Object3D(); let k = 0, giri = 0; while (k < 340 && giri++ < 9000) { const x = rnd() * 260 - 130, z = 40 - rnd() * 210; if (Math.abs(x) < 8.5 && z > END - 7) continue; if (Math.abs(x) < 15 && z > -1) continue; if (Math.abs(x) > 20 && rum(x * .045, z * .045) < .47) continue; const y = suolo(x, z); if (y > 26) continue; const g = .9 + rnd() * 1.5; o.position.set(x, y + g * 1.4, z); o.scale.set(g * .82, g, g * .82); o.updateMatrix(); ab.setMatrixAt(k++, o.matrix); } ab.count = k; } s.add(ab);
  /* bosco attorno alla casa: chiome tonde a gruppi, e abeti */
  { const chioma = new T.IcosahedronGeometry(1, 2), cpq = chioma.attributes.position; for (let i = 0; i < cpq.count; i++) { const x = cpq.getX(i), y = cpq.getY(i), z = cpq.getZ(i), q = .84 + rum(x * 2.4 + 9, y * 2.4 + z * 2.1 + 5) * .34; cpq.setXYZ(i, x * q, y * q * .86, z * q); } chioma.computeVertexNormals();
    const n = 96, a = new T.InstancedMesh(chioma, mat('#ffffff', 1, { envMapIntensity: .45, flatShading: true }), n * 3), tr = new T.InstancedMesh(new T.CylinderGeometry(.09, .15, 2, 6), mat('#4b382b', 1), n), o = new T.Object3D(), c = new T.Color(); let k = 0;
    for (let i = 0; i < n; i++) { const lato = i % 2 ? 1 : -1; let x = lato * (7.6 + rnd() ** 1.4 * 17), z = 0 - rnd() * 44; if (i % 9 === 0) { x = rnd() * 30 - 15; z = END - 7 - rnd() * 9; if (Math.abs(x) < 4) x += 8; } const g = 1 + rnd() * 1.1, y = suolo(x, z), tono = .19 + rnd() * .1; o.rotation.set(0, 0, 0); o.position.set(x, y + .9 * g, z); o.scale.setScalar(g); o.updateMatrix(); tr.setMatrixAt(i, o.matrix);
      for (let j = 0; j < 3; j++) { const b = rnd() * 6.3, d = j ? .62 * g : 0; o.position.set(x + Math.cos(b) * d, y + (1.95 + (j ? -.2 + rnd() * .3 : .25)) * g, z + Math.sin(b) * d); o.scale.setScalar(g * (j ? .72 : 1)); o.rotation.set(0, rnd() * 6, 0); o.updateMatrix(); a.setMatrixAt(k, o.matrix); a.setColorAt(k++, c.setHSL(tono, .34 + rnd() * .12, .11 + rnd() * .07)); } }
    for (const q of [a, tr]) { q.castShadow = q.receiveShadow = true; s.add(q); } }
  /* erba vicino alla casa */
  let erba; { const g = new T.PlaneGeometry(.035, .34); g.translate(0, .17, 0); const e = new T.InstancedMesh(g, mat('#7c8d5c', 1, { side: T.DoubleSide, envMapIntensity: .6 }), 9000), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < 9000; i++) { let x, z; do { x = rnd() * 34 - 17; z = 26 - rnd() * 64; } while (Math.abs(x) < 4.4 && z < 3.6 && z > END - 1.2 || (Math.abs(x - 1.2) < .9 && z > 0)); o.position.set(x, suolo(x, z), z); o.rotation.set(rnd() * .5 - .25, rnd() * 6, rnd() * .5 - .25); o.scale.setScalar(.55 + rnd()); o.updateMatrix(); e.setMatrixAt(i, o.matrix); e.setColorAt(i, c.setHSL(.2 + rnd() * .06, .22 + rnd() * .14, .34 + rnd() * .22)); } s.add(e); erba = e; }
  /* passi in pietra */
  for (let i = 0; i < 8; i++) soft(1.25, .1, .78, mat('#9b938a', .95), 1.2 + Math.sin(i * 1.3) * .16, .03, 4.4 + i * 1.25, { r: .04 });

  /* ---------- la casa ---------- */
  const pPar = parquet(['#8a5a38', '#7d4f31', '#94643f', '#74492d'], '#2b1408'); pPar.repeat.set(2.4, 11);
  const mPar = mt(pPar, .42, { envMapIntensity: .75 }), cls = mat('#d9d2c6', .92), esterno = mt(legno('#4d3a2e', '#160c06', 26, 1), .85), nero = mat('#1d1e1e', .5), ottone = mat('#b98f55', .32, { metalness: .85 });
  const muri = ['#7d8d78', '#a56f4c', '#6b3a34', '#33495c'].map(c => mt(intonaco(c), .94, { envMapIntensity: .5 }));
  box(2 * W + 1.6, .2, -END + 3.4, mat('#8f877d', .95), 0, -.1, END / 2 + .9);
  box(2 * W, .03, -END, mPar, 0, .015, END / 2, { cast: false });
  su(box(2 * W + 1.5, .3, -END + 3.2, mat('#3b3431', .9), 0, H + .15, END / 2 + .8));
  su(box(2 * W, .04, -END, cls, 0, H - .02, END / 2, { cast: false }));
  for (let i = 0; i < 34; i++) su(box(.05, .1, 2.6, esterno, -3.4 + i * .206, H - .08, 1.35, { cast: false }));
  box(.24, H, -END + .3, esterno, -W - .14, H / 2, END / 2);
  for (let i = 0; i < 4; i++) {
    const m = muri[i], z = zc(i); box(.05, H, L, m, -W + .01, H / 2, z);
    /* parete destra con una finestra grande */
    const fw = i === 3 ? 2.6 : 4.2, b = .55, a = 2.5, lato = (L - fw) / 2;
    box(.22, b, L, m, W + .1, b / 2, z); box(.22, H - a, L, m, W + .1, (H + a) / 2, z);
    for (const k of [-1, 1]) box(.22, a - b, lato, m, W + .1, (a + b) / 2, z + k * (fw + lato) / 2);
    for (const k of [-1, 0, 1]) box(.07, a - b, .06, nero, W + .06, (a + b) / 2, z + k * fw / 2);
    for (const k of [b, a]) box(.07, .06, fw, nero, W + .06, k, z);
    /* parete di fondo con il passaggio */
    const zf = -L * (i + 1); if (i < 3) { const m2 = m; box(2.9, H, .16, m2, -W + 1.45, H / 2, zf); box(.55, H, .16, m2, W - .275, H / 2, zf); box(2.6, .5, .16, m2, 1.15, H - .25, zf); for (const x of [-.12, 2.44]) box(.05, H - .5, .24, nero, x, (H - .5) / 2, zf); box(2.6, .05, .24, nero, 1.16, H - .5, zf); }
    /* zoccolino e ombre negli angoli */
    box(.03, .1, L, mat('#2a211c', .7), -W + .05, .06, z, { cast: false });
  }
  /* facciate di vetro davanti e dietro */
  const vetro = new T.MeshStandardMaterial({ color: '#bcd3d6', roughness: .06, metalness: .1, transparent: true, opacity: .1, envMapIntensity: 1.4 });
  for (const [z, pass] of [[0, true], [END, true]]) { for (const x of [-3, -1.5, -.1, 2.45, 3]) box(.07, H, .07, nero, x, H / 2, z); box(6, .07, .07, nero, 0, .04, z); box(6, .07, .07, nero, 0, H - .05, z); if (pass) for (const [x, w] of [[-2.25, 1.4], [-.8, 1.3], [2.72, .5]]) box(w, H, .02, vetro, x, H / 2, z, { cast: false }); }

  /* ombre morbide dipinte: danno peso a mobili e angoli */
  const om = tela(128, 128, (g, w, h) => { const k = g.createRadialGradient(64, 64, 6, 64, 64, 64); k.addColorStop(0, 'rgba(0,0,0,.72)'); k.addColorStop(.55, 'rgba(0,0,0,.36)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h); });
  const gra = tela(8, 128, (g, w, h) => { const k = g.createLinearGradient(0, h, 0, 0); k.addColorStop(0, 'rgba(0,0,0,.5)'); k.addColorStop(.35, 'rgba(0,0,0,.16)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h); });
  const mo = new T.MeshBasicMaterial({ map: om, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), mg = new T.MeshBasicMaterial({ map: gra, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const ombra = (x, z, w, d, y = .034) => { const q = new T.Mesh(new T.PlaneGeometry(w, d), mo); q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); s.add(q); };
  const bordo = (w, h, x, y, z, rx, ry, rz = 0) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), mg); q.rotation.set(rx, ry, rz, 'YXZ'); q.position.set(x, y, z); s.add(q); };
  for (let i = 0; i < 4; i++) { const z = zc(i); bordo(L, .9, -W + .04, .45, z, 0, Math.PI / 2); bordo(L, .7, -W + .04, H - .37, z, 0, Math.PI / 2, Math.PI); bordo(L, 1.1, -W + .56, .035, z, -Math.PI / 2, Math.PI / 2); if (i < 3) { const zf = -L * (i + 1) + .085; bordo(2.85, .8, -W + 1.45, .4, zf, 0, 0); bordo(2.85, .6, -W + 1.45, H - .32, zf, 0, 0, Math.PI); } }

  /* luci */
  const lampade = [], bagliori = [];
  const alone = tela(128, 128, g => { const k = g.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, 'rgba(255,214,160,.85)'); k.addColorStop(.25, 'rgba(255,190,120,.3)'); k.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
  const acc = new T.MeshStandardMaterial({ color: '#fff1da', emissive: '#ffca8a', emissiveIntensity: 2.2, roughness: .6 });
  const luce = (x, y, z, f, dist = 7.5, a = .9) => { lampade.push({ p: new T.Vector3(x, y, z), f, dist, r: Math.min(ROOMS - 1, Math.floor(-z / L)) }); if (a) { const sp = new T.Sprite(new T.SpriteMaterial({ map: alone, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.position.set(x, y, z); sp.scale.setScalar(a); s.add(sp); bagliori.push(sp); } };
  const hemi = new T.HemisphereLight('#dfe8ee', '#8b6a50', .6); s.add(hemi);
  const sole = new T.DirectionalLight('#fff', 4); sole.castShadow = true; sole.shadow.mapSize.set(2048, 2048); sole.shadow.bias = -.0004; sole.shadow.normalBias = .035; Object.assign(sole.shadow.camera, { left: -21, right: 21, top: 14, bottom: -14, near: 1, far: 130 }); sole.target.position.set(0, 1, END / 2); s.add(sole, sole.target);

  /* ---------- cucina ---------- */
  { const z = zc(0), lg = mt(legno('#5b3b29', '#1c0d06', 1, 1), .5), top = mt(pietra('#d8d1c5', '#7c6f63'), .28, { envMapIntensity: 1 }), ant = mt(legno('#6a4632', '#200f07', 1, 1), .5);
    box(.66, .86, 4.3, lg, -2.66, .46, z + .75); for (let i = 0; i < 6; i++) { box(.025, .76, .69, ant, -2.32, .47, z - 1.02 + i * .715); box(.02, .02, .4, ottone, -2.3, .8, z - 1.02 + i * .715, { cast: false }); }
    box(.72, .05, 4.4, top, -2.64, .915, z + .75); box(.03, 1.0, 4.4, top, -2.965, 1.44, z + .75, { cast: false });
    for (const y of [1.62, 2.12]) { box(.3, .035, 3.2, lg, -2.83, y, z + 1.2); const st = new T.Mesh(new T.BoxGeometry(.03, .015, 3.1), acc); st.position.set(-2.93, y - .03, z + 1.2); s.add(st); }
    const vetri = ['#7e9b8c', '#c9a06a', '#a8563c', '#e4dccb', '#5a7480', '#d5c08a'].map(c => mat(c, .25, { envMapIntensity: 1.2 }));
    for (const y of [1.64, 2.14]) for (let i = 0; i < 13; i++) { const h = .12 + rnd() * .17, q = .035 + rnd() * .03, zz = z - .25 + i * .235; if (rnd() < .3) { cil(q * 1.7, q * 1.1, .07, vetri[3], -2.83, y + .035, zz); cil(q * 1.7, q * 1.1, .07, vetri[3], -2.83, y + .075, zz); } else { cil(q, q, h, vetri[i % 6], -2.83, y + h / 2, zz); cil(q * .4, q * .4, .06, vetri[i % 6], -2.83, y + h + .03, zz); } }
    /* frigorifero */
    const fr = mat('#c8cdc6', .34, { metalness: .35 }); soft(.78, 2.15, 1.0, fr, -2.6, 1.1, z - 2.3, { r: .05 }); box(.012, .012, .98, nero, -2.205, 1.36, z - 2.3, { cast: false }); for (const [y, h] of [[1.72, .5], [.95, .6]]) cil(.014, .014, h, ottone, -2.17, y, z - 1.9);
    box(.008, .24, .17, mat('#f4efe2', .9), -2.2, 1.62, z - 2.45, { rx: .05 }); box(.008, .15, .15, mat('#e9d763', .9), -2.2, 1.86, z - 2.26, { rx: -.08 }); palla(.016, mat('#a8433a'), -2.19, 1.73, z - 2.45);
    /* isola */
    box(1.0, .84, 2.0, mt(legno('#6a4632', '#200f07', 3, 1), .5), -.62, .45, z - .35); box(1.14, .06, 2.16, top, -.62, .9, z - .35); ombra(-.62, z - .35, 1.9, 3);
    for (const k of [-.55, .3]) { cil(.17, .17, .05, mt(stoffa('#9c5a3c'), .95), .32, .68, z + k); for (const a of [0, 1.57, 3.14, 4.71]) cil(.012, .016, .66, nero, .32 + Math.cos(a) * .13, .33, z + k + Math.sin(a) * .13); ombra(.32, z + k, .6, .6); }
    cil(.2, .11, .1, mat('#e8e0d0', .5), -.7, .98, z - .05, { open: false }); const lim = mat('#ead23f', .5); for (const [a, b, c] of [[-.77, 1.05, -.1], [-.63, 1.05, -.09], [-.7, 1.06, .04], [-.71, 1.12, -.05]]) { const q = palla(.055, lim, a, b, z + c); q.scale.z = 1.25; }
    box(.36, .025, .5, mt(legno('#a87446', '#4a2510', 1, 1), .6), -.55, .945, z - .82, { ry: .3 }); for (const k of [0, .1, .19]) palla(.045, mat('#b3402f', .4), -.6 + k, .995, z - .85 + k * .4); const fo = mat('#5f7f4a', .8, { side: T.DoubleSide }); for (let i = 0; i < 9; i++) { const q = palla(.05, fo, -.42 + rnd() * .1, .99 + rnd() * .04, z - .7 + rnd() * .12); q.scale.set(1, .25, .6); q.rotation.y = rnd() * 6; }
    for (const k of [-.85, .15]) { cil(.006, .006, 1.05, nero, -.62, 2.45, z + k); cil(.05, .19, .2, ottone, -.62, 1.86, z + k, { open: true }); const l = palla(.05, acc, -.62, 1.8, z + k, { cast: false }); l.receiveShadow = false; luce(-.62, 1.74, z + k, 3.2, 6, .75); }
    luce(-2.6, 1.9, z + 1.2, 1.7, 3.2, 0);
  }
  /* ---------- studio ---------- */
  { const z = zc(1), nc = mt(legno('#7a4d2f', '#25120a', 1, 1), .45), chiaro = mat('#efe7d8', .9);
    box(.85, .05, 2.2, nc, -2.3, .77, z - .75); for (const [a, b] of [[-2.65, -1.78], [-1.95, -1.78], [-2.65, .28], [-1.95, .28]]) box(.045, .76, .045, nero, a, .38, z + b); ombra(-2.2, z - .75, 1.7, 3);
    box(.03, .46, .8, nero, -2.55, 1.2, z - 1.1, { ry: .06 }); box(.012, .42, .76, new T.MeshStandardMaterial({ color: '#15262b', emissive: '#6fb0ad', emissiveIntensity: .22, roughness: .25 }), -2.53, 1.2, z - 1.1, { ry: .06, cast: false }); cil(.02, .02, .2, nero, -2.55, .9, z - 1.1); cil(.11, .11, .012, nero, -2.5, .803, z - 1.1);
    /* blocco con le cose da fare */
    const bl = tela(256, 360, (g, w, h) => { g.fillStyle = '#f7f2e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3230'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.strokeRect(28, 40 + i * 50, 22, 22); g.globalAlpha = .6; g.beginPath(); g.moveTo(68, 52 + i * 50); g.lineTo(130 + rnd() * 90, 52 + i * 50); g.stroke(); g.globalAlpha = 1; } }); const qb = box(.26, .012, .36, [chiaro, chiaro, mt(bl, .9), chiaro, chiaro, chiaro], -2.05, .802, z - .62, { ry: 1.45 }); qb.castShadow = false; cil(.006, .006, .17, mat('#c94f35'), -1.86, .81, z - .85, { rx: 1.57, ry: .4 });
    cil(.045, .038, .1, mat('#d9cdbb', .6), -2.42, .845, z - .2);
    /* calendario */
    const ca = tela(512, 640, (g, w, h) => { g.fillStyle = '#f6f0e3'; g.fillRect(0, 0, w, h); g.fillStyle = '#b4472f'; g.fillRect(0, 0, w, 116); for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { const a = 34 + x * 64, b = 160 + y * 92; g.fillStyle = 'rgba(50,40,36,.13)'; g.fillRect(a, b, 54, 80); if (hash(x, y) > .62) { g.fillStyle = ['#c9793b', '#5b7f73', '#33495c'][(x + y) % 3]; g.fillRect(a + 7, b + 46, 40, 10); } if (hash(y, x) > .72) { g.fillStyle = '#5b7f73'; g.fillRect(a + 7, b + 61, 28, 10); } } g.strokeStyle = '#b4472f'; g.lineWidth = 6; g.strokeRect(34 + 3 * 64, 160 + 2 * 92, 54, 80); }); box(.02, .9, .72, [mt(ca, .9), chiaro, chiaro, chiaro, chiaro, chiaro], -2.95, 1.75, z + .1);
    /* libreria */
    const sc = mt(legno('#5d3a25', '#1c0d06', 1, 1), .55); for (const y of [.1, .55, 1.0, 1.45, 1.9, 2.35]) box(.34, .035, 1.7, sc, -2.8, y, z + 2.35); for (const k of [1.5, 3.2]) box(.34, 2.3, .035, sc, -2.8, 1.23, z + k); const cl = ['#8e3f33', '#c79a5b', '#44615f', '#e2d6c0', '#31404e', '#7a5a45'].map(c => mat(c, .85)); for (const y of [.12, .57, 1.02, 1.47, 1.92]) { let q = 1.56; while (q < 3.05) { const w = .025 + rnd() * .04, h = .22 + rnd() * .14; if (rnd() > .1) box(.2 + rnd() * .05, h, w, cl[Math.floor(rnd() * 6)], -2.78, y + h / 2, z + q + w / 2, { cast: false }); q += w + .004; if (rnd() < .07) q += .16; } }
    /* sedia */
    const st = mt(stoffa('#46615c'), .95); soft(.5, .09, .5, st, -1.45, .48, z - .8, { r: .04 }); soft(.07, .5, .48, st, -1.2, .82, z - .8, { r: .035, rz: -.12 }); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) cil(.013, .016, .45, nc, -1.45 + a, .23, z - .8 + b); ombra(-1.45, z - .8, 1, 1);
    cil(.09, .1, .02, ottone, -2.5, .805, z + .2); cil(.01, .01, .42, ottone, -2.5, 1.0, z + .2); cil(.06, .14, .16, ottone, -2.42, 1.24, z + .16, { open: true, rz: .35 }); palla(.04, acc, -2.4, 1.21, z + .16, { cast: false }); luce(-2.3, 1.16, z + .12, 2.8, 5, .6); luce(-.6, 2.5, z - .2, 2.2, 6, 0);
    box(2.6, .012, 3.6, mt(stoffa('#b98c63'), 1), -1.2, .037, z - .6, { cast: false });
  }
  /* ---------- soggiorno ---------- */
  { const z = zc(2), di = mt(stoffa('#c6b49b'), .97), cu1 = mt(stoffa('#a14e35'), .97), cu2 = mt(stoffa('#56716a'), .97), nc = mt(legno('#6b4129', '#200f07', 1, 1), .4);
    box(3.5, .02, 3.9, mt(tela(512, 512, (g, w, h) => { g.fillStyle = '#d9cbb2'; g.fillRect(0, 0, w, h); g.fillStyle = '#7d3a2e'; for (const y of [30, 44, 456, 470]) g.fillRect(0, y, w, 7); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { g.save(); g.translate(28 + i * 57, 94 + j * 54); g.rotate(.785); g.globalAlpha = .55; g.fillStyle = (i + j) % 2 ? '#7d3a2e' : '#4c625c'; g.fillRect(-9, -9, 18, 18); g.restore(); } }), 1), -.95, .04, z - .4, { cast: false });
    soft(1.02, .3, 2.9, di, -2.32, .3, z - .5, { r: .1 }); soft(.3, .66, 2.9, di, -2.72, .56, z - .5, { r: .13 }); for (const k of [-1.55, 1.55]) soft(1.0, .48, .28, di, -2.32, .42, z - .5 + k, { r: .12 }); for (const k of [-.94, 0, .94]) { soft(.8, .19, .92, di, -2.18, .52, z - .5 + k, { r: .08 }); soft(.22, .46, .9, di, -2.5, .78, z - .5 + k, { r: .1, rz: .16 }); }
    soft(.16, .42, .44, cu1, -2.28, .8, z + .5, { r: .08, rz: .35, ry: .25 }); soft(.16, .4, .42, cu2, -2.22, .79, z - 1.45, { r: .08, rz: .4, ry: -.3 }); ombra(-2.2, z - .5, 1.9, 4.1);
    cil(.5, .5, .05, nc, -.5, .42, z - .45, { n: 48 }); cil(.045, .3, .4, nc, -.5, .2, z - .45); ombra(-.5, z - .45, 1.7, 1.7, .053);
    const bu = tela(200, 280, (g, w, h) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#44615f'; g.fillRect(18, 20, 74, 16); g.fillStyle = 'rgba(40,34,30,.5)'; for (let i = 0; i < 7; i++) g.fillRect(18, 62 + i * 20, 90 + rnd() * 74, 5); g.fillStyle = '#b4472f'; g.fillRect(110, 226, 72, 24); }), pc = mat('#fbf8f0', .95); [[-.38, .447, -.62, .4], [-.46, .452, -.5, -.25]].forEach(([a, b, c, q]) => box(.2, .004, .28, [pc, pc, mt(bu, .95), pc, pc, pc], a, b, z + c, { ry: 1.57 + q })); cil(.045, .04, .09, mat('#6d8a80', .5), -.68, .49, z - .25); box(.2, .03, .27, mat('#8e3f33', .8), -.72, .46, z - .62, { ry: .5 });
    /* quadro */
    box(.04, 1.0, 1.5, nero, -2.96, 1.85, z - .5); box(.01, .92, 1.42, [mt(tela(568, 368, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#e6b58b'); k.addColorStop(.6, '#cf7a55'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#f3dfb4'; g.beginPath(); g.arc(390, 130, 52, 0, 7); g.fill(); [['#a4563f', 200], ['#6a3a38', 250], ['#2f4650', 305]].forEach(([c, y], n) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, y - Math.abs(Math.sin(x * .009 + n * 1.7)) * 74 + Math.sin(x * .03 + n) * 9); g.lineTo(w, h); g.fill(); }); }), .85), nero, nero, nero, nero, nero], -2.935, 1.85, z - .5, { cast: false });
    /* lampada e pianta */
    cil(.16, .17, .025, nero, -2.55, .04, z + 1.75); cil(.012, .012, 1.5, ottone, -2.55, .78, z + 1.75); const pa = new T.MeshStandardMaterial({ color: '#f3dcb8', emissive: '#ffb86c', emissiveIntensity: .9, side: T.DoubleSide, roughness: 1 }); cil(.15, .24, .32, pa, -2.55, 1.62, z + 1.75, { open: true, cast: false }); luce(-2.5, 1.6, z + 1.75, 5.4, 7, 1.7);
    cil(.2, .15, .36, mat('#b98a66', .9), -2.45, .2, z - 2.75); ombra(-2.45, z - 2.75, .9, .9); const fg = new T.SphereGeometry(.17, 12, 8); fg.scale(.55, .07, 1.5); fg.translate(0, 0, .24); const fm = mat('#47694a', .6); for (let i = 0; i < 26; i++) { const q = add(fg, fm, -2.45, .55 + i * .034, z - 2.75); q.rotation.set(-.75 + rnd() * .7, i * 2.4, 0, 'YXZ'); } cil(.02, .025, 1.1, mat('#5b4633'), -2.45, .8, z - 2.75);
  }
  /* ---------- camera ---------- */
  { const z = zc(3), le = mt(stoffa('#e3dccf'), .98), co = mt(stoffa('#7e97a0'), .98), nc = mt(legno('#5c3a27', '#1c0d06', 1, 1), .5);
    for (let i = 0; i < 30; i++) box(.05, 1.35, .075, nc, -2.95, .75, z - 2.35 + i * .118, { cast: false });
    box(2.15, .22, 1.8, nc, -1.88, .2, z - .55); soft(2.05, .26, 1.7, le, -1.88, .42, z - .55, { r: .1 }); soft(1.42, .17, 1.84, co, -1.55, .53, z - .55, { r: .075 }); soft(.3, .19, 1.82, le, -2.2, .55, z - .55, { r: .08 }); for (const k of [-.42, .42]) { soft(.42, .17, .66, le, -2.62, .63, z - .55 + k, { r: .08, rz: .3 }); soft(.3, .14, .46, co, -2.42, .69, z - .55 + k, { r: .065, rz: .55 }); } ombra(-1.85, z - .55, 3, 2.9);
    for (const k of [.72, -1.82]) { box(.42, .4, .42, nc, -2.72, .32, z + k); ombra(-2.7, z + k, .9, .9); } cil(.05, .07, .16, mat('#a8674a', .7), -2.74, .6, z + .72); const pa = new T.MeshStandardMaterial({ color: '#f3dcb8', emissive: '#ffb06a', emissiveIntensity: 1, side: T.DoubleSide, roughness: 1 }); cil(.09, .15, .19, pa, -2.74, .78, z + .72, { open: true, cast: false }); luce(-2.62, .84, z + .74, 3.4, 5.5, 1.1); box(.16, .025, .22, mat('#8e3f33'), -2.66, .535, z - 1.82, { ry: .3 }); cil(.03, .027, .1, vetro, -2.72, .58, z - 1.68);
    box(2.4, .014, 2.9, mt(stoffa('#a79c8c'), 1), -.9, .037, z - .5, { cast: false });
    /* tende */
    const tn = mat('#d8cfc0', 1, { side: T.DoubleSide }); for (const k of [-1, 1]) for (let i = 0; i < 9; i++) cil(.05, .055, 2.6, tn, 2.8 + (i % 2) * .05, 1.35, z + k * (1.4 + i * .075), { n: 10 });
  }

  /* quattro luci vere, spostate dove serve: leggere anche sul telefono */
  const riserva = [0, 1, 2, 3].map(() => { const p = new T.PointLight('#ffc48a', 0, 7, 1.7); p.userData = { q: 0, l: null }; s.add(p); return p; });
  const vuole = r => r < 0 ? [0, 1, 2, 3].map(i => lampade.filter(x => x.r === i).sort((a, b) => b.f - a.f)[0]) : lampade.filter(x => x.r === r).slice(0, 4);

  /* la stanza sotto il dito si accende */
  const velo = new T.Mesh(new T.PlaneGeometry(2 * W + .3, L - .1), new T.MeshBasicMaterial({ color: '#ff8a5c', transparent: true, opacity: 0, depthWrite: false, fog: false })); velo.rotation.x = -Math.PI / 2; velo.position.y = H + .06; s.add(velo); let acceso = -1;

  /* ---------- il telefono da girare ---------- */
  const s2 = new T.Scene(), cam2 = new T.PerspectiveCamera(30, 1, .1, 60), tel = new T.Group(); s2.environment = s.environment; s2.environmentIntensity = .75; s2.add(tel);
  s2.background = tela(16, 512, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#22342e'); k.addColorStop(.6, '#5b4a40'); k.addColorStop(1, '#a5694c'); g.fillStyle = k; g.fillRect(0, 0, w, h); });
  { const k = new T.DirectionalLight('#ffd3ad', 3); k.position.set(4, 5, 6); s2.add(k); const k2 = new T.DirectionalLight('#8fb7c4', 1.6); k2.position.set(-6, 2, -4); s2.add(k2); }
  const sago = (w, h, q) => { const f = new T.Shape(), x = -w / 2, y = -h / 2; f.moveTo(x + q, y); f.lineTo(x + w - q, y); f.quadraticCurveTo(x + w, y, x + w, y + q); f.lineTo(x + w, y + h - q); f.quadraticCurveTo(x + w, y + h, x + w - q, y + h); f.lineTo(x + q, y + h); f.quadraticCurveTo(x, y + h, x, y + h - q); f.lineTo(x, y + q); f.quadraticCurveTo(x, y, x + q, y); const g = new T.ShapeGeometry(f, 14), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
  const metti = (g, m, x, y, z, ry = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = ry; tel.add(q); return q; };
  { const f = new T.ExtrudeGeometry(new T.Shape(sagomaPunti(1.52, 2.9, .24)), { depth: .1, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 5, curveSegments: 14 }); f.translate(0, 0, -.05); metti(f, new T.MeshStandardMaterial({ color: '#39443f', metalness: .85, roughness: .28 }), 0, 0, 0);
    metti(sago(1.5, 2.88, .23), new T.MeshBasicMaterial({ color: '#07080b' }), 0, 0, .0765); metti(sago(1.5, 2.88, .23), new T.MeshStandardMaterial({ color: '#4c5a53', roughness: .5, metalness: .3 }), 0, 0, -.0765, Math.PI);
    const c = metti(new RoundedBoxGeometry(.62, .62, .06, 4, .03), new T.MeshStandardMaterial({ color: '#3f4b45', roughness: .4, metalness: .4 }), .36, 1.02, -.095); c.updateMatrix();
    for (const [x, y] of [[.21, 1.17], [.21, .87], [.51, 1.02]]) { const q = metti(new T.CylinderGeometry(.115, .115, .05, 32), new T.MeshStandardMaterial({ color: '#0b0d0e', roughness: .08, metalness: .6 }), x, y, -.13); q.rotation.x = Math.PI / 2; } }
  const schermo = metti(sago(1.42, 2.8, .19), new T.MeshBasicMaterial({ color: '#fff', toneMapped: false }), 0, 0, .079), foto = {}, carica = new T.TextureLoader();
  let suTel = false, giro = 0, giroV = 0, inclina = 0;
  carica.load('./img/logo.png', x => { x.colorSpace = T.SRGBColorSpace; const a = x.image.width / x.image.height; metti(new T.PlaneGeometry(.5 * Math.min(1, a), .5 / Math.max(1, a)), new T.MeshBasicMaterial({ map: x, transparent: true, opacity: .85 }), 0, -.2, -.079, Math.PI); });
  function telefono(id) {
    suTel = !!id; if (!id) return; giro = -.42; giroV = 0; inclina = 0;
    const usa = x => { schermo.material.map = x; schermo.material.needsUpdate = true; };
    if (foto[id]) usa(foto[id]); else carica.load(`./img/${id}.webp`, x => { x.colorSpace = T.SRGBColorSpace; x.anisotropy = r.capabilities.getMaxAnisotropy(); foto[id] = x; usa(x); });
  }

  /* ---------- muoversi ---------- */
  const v3 = a => new T.Vector3(...a), pos = new T.Vector3(), look = new T.Vector3(), tmp = new T.Vector3(), bianco = new T.Color('#fff'), solePrima = new T.Vector3(1e3, 0, 0);
  let ora = 'alba', da = null, inizio = 0, durata = 0, stretto = 0, mx = 0, my = 0, yaw = 0, pit = 0, yawT = 0, pitT = 0, su1 = 0, tettoPrima = -1, qual = 1, lento = 0, primo = 0;
  const L0 = LUCI.alba, lu = { top: L0.top.clone(), hor: L0.hor.clone(), fog: L0.fog.clone(), sun: L0.sun.clone(), sd: L0.sd.clone(), si: L0.si, amb: L0.amb, lamp: L0.lamp, notte: 0 };
  const posa = n => { const v = VISTE[n], a = v.largo, b = v.stretto, k = stretto > .5 ? b : a; return { p: v3(k[0]), l: v3(k[1]), t: v.tetto }; };
  const copia = o => ({ top: o.top.clone(), hor: o.hor.clone(), fog: o.fog.clone(), sun: o.sun.clone(), sd: o.sd.clone(), si: o.si, amb: o.amb, lamp: o.lamp, notte: o.notte });
  function vai(n, t) { if (n === ora && !da) return 0; da = { p: pos.clone(), l: look.clone(), t: su1, lu: copia(lu), da: ora }; ora = n; inizio = t; yawT = pitT = 0; durata = fermo ? 1 : (VISTE[n].r >= 0 && VISTE[da.da].r >= 0 ? 2300 : 2900); return durata; }
  function misura() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; r.setPixelRatio(Math.min(devicePixelRatio, 1.6) * qual); r.setSize(w, h, false); cam.aspect = cam2.aspect = w / h; stretto = liscio(1.25, .5, cam.aspect); cam.fov = 48 + stretto * 14; cam.updateProjectionMatrix(); cam2.position.z = Math.max(7.6, 4.4 / cam.aspect); cam2.updateProjectionMatrix(); }
  function disegna(t) {
    if (primo && t - primo < 200) { lento += ((t - primo) - lento) * .05; if (lento > 34 && qual > .55 && t > 5000) { qual -= .15; lento = 20; misura(); } } primo = t;
    if (suTel) {
      giro += giroV; giroV *= .94; tel.rotation.y = giro + (fermo ? 0 : Math.sin(t * .0007) * .07); tel.rotation.x = inclina;
      /* al centro sul computer, un po' in alto sul telefono */
      tel.position.y = stretto > .5 ? .42 : .08; tel.scale.setScalar(stretto > .5 ? .8 : .94); r.render(s2, cam2); return;
    }
    const m = posa(ora); let k = 1; if (da) { k = Math.min(1, (t - inizio) / durata); if (k >= 1) da = null; }
    const e = k < .5 ? 4 * k ** 3 : 1 - ((-2 * k + 2) ** 3) / 2;
    if (da) {
      pos.lerpVectors(da.p, m.p, e); look.lerpVectors(da.l, m.l, e);
      if (VISTE[da.da].r >= 0 && VISTE[ora].r >= 0) { const c = Math.sin(e * Math.PI); pos.x -= c * .75; look.x += c * 2.6; }
      /* il tetto si alza subito e si richiude solo quando si è già dentro */
      su1 = m.t ? da.t + (1 - da.t) * liscio(0, .55, k) : da.t * (1 - liscio(.8, 1, k));
    } else { pos.copy(m.p); look.copy(m.l); su1 = m.t; }
    const A = da ? da.lu : LUCI[ora], B = LUCI[ora], mm = (x, y) => x + (y - x) * e;
    for (const c of ['top', 'hor', 'fog', 'sun']) lu[c].copy(A[c]).lerp(B[c], e); lu.sd.copy(A.sd).lerp(B.sd, e); for (const c of ['si', 'amb', 'lamp', 'notte']) lu[c] = mm(A[c], B[c]);
    tetto.position.y = su1 * 34; tetto.visible = su1 < .985; erba.visible = pos.y < 12;
    yaw += (yawT - yaw) * .1; pit += (pitT - pit) * .1;
    cam.position.copy(pos); if (!fermo) { const q = ora === 'alto' ? (stretto > .5 ? 0 : .8) : ora === 'alba' ? .5 : .12; cam.position.x += mx * q; cam.position.y += my * -q * .4 + Math.sin(t * .0006) * .012; }
    cam.lookAt(look); cam.rotateY(yaw); cam.rotateX(pit);
    cu.top.value.copy(lu.top); cu.hor.value.copy(lu.hor); cu.sc.value.copy(lu.sun); cu.sole.value.copy(lu.sd); cu.notte.value = lu.notte; s.fog.color.copy(lu.fog); sole.color.copy(lu.sun); sole.intensity = lu.si;
    if (lu.sd.distanceTo(solePrima) > .5 || Math.abs(su1 - tettoPrima) > .01) { sole.position.copy(sole.target.position).addScaledVector(tmp.copy(lu.sd).normalize(), 62); solePrima.copy(lu.sd); tettoPrima = su1; r.shadowMap.needsUpdate = true; }
    hemi.intensity = lu.amb * 1.5; hemi.color.copy(lu.top).lerp(bianco, .55); s.environmentIntensity = lu.amb * .62;
    const w = vuole(VISTE[ora].r); riserva.forEach((p, i) => { const o = p.userData, x = w[i] ?? null; if (o.l !== x) { o.q -= fermo ? 1 : .05; if (o.q <= 0) { o.q = 0; o.l = x; if (x) { p.position.copy(x.p); p.distance = x.dist; } } } else if (x) o.q = Math.min(1, o.q + (fermo ? 1 : .03)); p.intensity = o.l ? o.l.f * o.q * lu.lamp : 0; });
    for (const x of bagliori) x.material.opacity = Math.min(1, lu.lamp * .75) * (1 - su1);
    velo.material.opacity += ((acceso >= 0 && ora === 'alto' ? .34 : 0) - velo.material.opacity) * .16; velo.visible = velo.material.opacity > .01; if (acceso >= 0) velo.position.z = zc(acceso);
    cielo.position.copy(cam.position);
    /* le lettere si aprono quando si parte */
    const via = ora === 'alba' ? (da ? 1 - e : 0) : da && da.da === 'alba' ? e : 1, vis = 1 - liscio(.1, .55, via), dist = 300, alt = 2 * dist * Math.tan(cam.fov * Math.PI / 360), lar = alt * cam.aspect, g = Math.min(lar * .27, alt * .34);
    for (const x of lettere) { x.visible = vis > 0; if (!x.visible) continue; const n = x.userData.i - 1.5; tmp.set(n * g * (.78 + via * 1.5), alt * (stretto > .5 ? .25 : .25), -dist); x.position.copy(tmp.applyQuaternion(cam.quaternion)).add(cam.position); x.quaternion.copy(cam.quaternion); x.scale.setScalar(g); x.material.opacity = vis * .94; }
    r.render(s, cam);
  }
  function trascina(dx, dy) { if (suTel) { giro += dx * .009; giroV = dx * .004; inclina = Math.max(-.5, Math.min(.5, inclina + dy * .004)); } else if (VISTE[ora].r >= 0) { yawT = Math.max(-.75, Math.min(.75, yawT + dx * .0026)); pitT = Math.max(-.3, Math.min(.3, pitT + dy * .002)); } }
  const suSchermo = v => { tmp.copy(v).project(cam); return { x: (tmp.x + 1) / 2, y: (1 - tmp.y) / 2, ok: tmp.z < 1 && Math.abs(tmp.x) < .97 && Math.abs(tmp.y) < .95 }; };
  misura(); pos.copy(posa('alba').p); look.copy(posa('alba').l);
  return { misura, disegna, vai, telefono, trascina, suSchermo, evidenzia: i => { acceso = i; }, inViaggio: () => !!da, mouse: (x, y) => { mx += (x - mx) * .06; my += (y - my) * .06; } };
}
/* contorno arrotondato come elenco di punti, per dare spessore al telefono */
function sagomaPunti(w, h, q) { const o = []; for (const [cx, cy, a] of [[w / 2 - q, h / 2 - q, 0], [-w / 2 + q, h / 2 - q, 1], [-w / 2 + q, -h / 2 + q, 2], [w / 2 - q, -h / 2 + q, 3]]) for (let i = 0; i <= 10; i++) { const b = (a + i / 10) * Math.PI / 2; o.push(new T.Vector2(cx + Math.cos(b) * q, cy + Math.sin(b) * q)); } return o; }
