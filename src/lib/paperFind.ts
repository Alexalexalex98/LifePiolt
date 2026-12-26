/**
 * Trova un foglio (scontrino, fattura, garanzia) in una foto e calcola come raddrizzarlo. Tutto sul telefono, modulo PURO.
 * Idea: il foglio è la macchia grande, chiara e poco colorata; i suoi quattro angoli diventano gli angoli della pagina.
 */
export type Pt = { x: number; y: number };
/** Gli angoli in ordine: alto-sinistra, alto-destra, basso-destra, basso-sinistra. */
export type Quad = [Pt, Pt, Pt, Pt];
const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
const area = (p: Pt[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a.x * b.y - b.x * a.y; }, 0)) / 2;
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

export function orderQuad(p: Pt[]): Quad {
  const c = { x: p.reduce((s, a) => s + a.x, 0) / 4, y: p.reduce((s, a) => s + a.y, 0) / 4 };
  const r = [...p].sort((a, b) => Math.atan2(a.y - c.y, a.x - c.x) - Math.atan2(b.y - c.y, b.x - c.x)); // in senso orario sullo schermo
  let k = 0; r.forEach((q, i) => { if (q.x + q.y < r[k]!.x + r[k]!.y) k = i; });
  return [0, 1, 2, 3].map((i) => r[(k + i) % 4]!) as Quad;
}
/** Il ritaglio ha senso: quattro angoli distinti che formano un quadrilatero convesso e non minuscolo. */
export function validQuad(q: Quad, w: number, h: number): boolean {
  const s = q.map((_, i) => Math.sign(cross(q[i]!, q[(i + 1) % 4]!, q[(i + 2) % 4]!)));
  return s[0] !== 0 && s.every((x) => x === s[0]) && area(q) > w * h * 0.01;
}
export const fullQuad = (w: number, h: number, inset = 0): Quad => [{ x: w * inset, y: h * inset }, { x: w * (1 - inset), y: h * inset }, { x: w * (1 - inset), y: h * (1 - inset) }, { x: w * inset, y: h * (1 - inset) }];

function hull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a.x - b.x || a.y - b.y); const half = (l: Pt[]) => { const o: Pt[] = []; for (const q of l) { while (o.length > 1 && cross(o[o.length - 2]!, o[o.length - 1]!, q) <= 0) o.pop(); o.push(q); } o.pop(); return o; };
  return [...half(p), ...half([...p].reverse())];
}
/** Dal contorno a quattro lati: si toglie un lato alla volta, quello che allargando i vicini aggiunge meno superficie. */
function toQuad(h: Pt[]): Pt[] | null {
  let p = [...h];
  while (p.length > 4) {
    let best = -1; let cost = Infinity; let at: Pt = p[0]!;
    for (let i = 0; i < p.length; i++) {
      const a = p[(i - 1 + p.length) % p.length]!; const b = p[i]!; const c = p[(i + 1) % p.length]!; const d = p[(i + 2) % p.length]!;
      const den = (b.x - a.x) * (c.y - d.y) - (b.y - a.y) * (c.x - d.x); if (Math.abs(den) < 1e-9) continue;
      const t = ((c.x - a.x) * (c.y - d.y) - (c.y - a.y) * (c.x - d.x)) / den; if (t < 1) continue; // i lati vicini non si incontrano fuori
      const x = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }; const k = area([b, x, c]);
      if (k < cost) { cost = k; best = i; at = x; }
    }
    if (best < 0) return null;
    const j = (best + 1) % p.length; p = p.map((q, i) => (i === best ? at : q)).filter((_, i) => i !== j);
  }
  return p.length === 4 ? p : null;
}

/** Cerca il foglio in un'immagine piccola (RGBA, circa 240 pixel di lato). null = non si distingue: gli angoli li mette la persona. */
export function findPaper(px: Uint8Array | Uint8ClampedArray, w: number, h: number): Quad | null {
  const n = w * h; const v = new Uint8Array(n); const hist = new Array<number>(256).fill(0);
  for (let i = 0; i < n; i++) {
    const r = px[i * 4]!; const g = px[i * 4 + 1]!; const b = px[i * 4 + 2]!; const max = Math.max(r, g, b); const min = Math.min(r, g, b);
    v[i] = Math.max(0, Math.round((r * 3 + g * 6 + b) / 10 - (max - min) * 0.7)); hist[v[i]!]!++;
  }
  let sum = 0; hist.forEach((c, i) => { sum += c * i; }); let wb = 0; let sb = 0; let best = 0; let th = 128; // soglia di Otsu
  for (let i = 0; i < 256; i++) { wb += hist[i]!; if (!wb || wb === n) continue; sb += i * hist[i]!; const d = sb / wb - (sum - sb) / (n - wb); const s = wb * (n - wb) * d * d; if (s > best) { best = s; th = i; } }
  let lo = 0; let nl = 0; let hi = 0; for (let i = 0; i < n; i++) { if (v[i]! > th) hi += v[i]!; else { lo += v[i]!; nl++; } }
  if (!nl || nl === n || hi / (n - nl) - lo / nl < 35) return null; // foglio e sfondo troppo simili
  const seen = new Uint8Array(n); let top: number[] = [];
  for (let s = 0; s < n; s++) {
    if (seen[s] || v[s]! <= th) continue;
    const q = [s]; seen[s] = 1;
    for (let k = 0; k < q.length; k++) { const c = q[k]!; const x = c % w; for (const m of [x > 0 ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (m >= 0 && m < n && !seen[m] && v[m]! > th) { seen[m] = 1; q.push(m); } }
    if (q.length > top.length) top = q;
  }
  if (top.length < n * 0.04) return null;
  /* contorno: per ogni riga il primo e l'ultimo punto, ignorando le righe quasi vuote (fili di luce attaccati al foglio) */
  const L = new Array<number>(h).fill(w); const R = new Array<number>(h).fill(-1); const N = new Array<number>(h).fill(0);
  for (const c of top) { const x = c % w; const y = (c - x) / w; if (x < L[y]!) L[y] = x; if (x > R[y]!) R[y] = x; N[y]!++; }
  const pts: Pt[] = []; for (let y = 0; y < h; y++) if (N[y]! >= 2) pts.push({ x: L[y]!, y }, { x: R[y]! + 1, y }, { x: L[y]!, y: y + 1 }, { x: R[y]! + 1, y: y + 1 });
  if (pts.length < 8) return null;
  const hu = hull(pts); const ha = area(hu); if (top.length / ha < 0.68) return null; // non è un foglio: forma bucata o irregolare
  const q4 = toQuad(hu); if (!q4 || area(q4) / ha > 1.25) return null;
  const q = orderQuad(q4.map((p) => ({ x: Math.max(0, Math.min(w, p.x)), y: Math.max(0, Math.min(h, p.y)) })));
  if (!validQuad(q, w, h) || area(q) > n * 0.97) return null;
  const c = { x: q.reduce((s, p) => s + p.x, 0) / 4, y: q.reduce((s, p) => s + p.y, 0) / 4 }; // un filo più dentro, per non prendere il bordo del tavolo
  return q.map((p) => { const d = dist(p, c) || 1; return { x: p.x + ((c.x - p.x) / d) * 1.6, y: p.y + ((c.y - p.y) / d) * 1.6 }; }) as Quad;
}

/** Misura della pagina raddrizzata: la media dei lati opposti, al massimo `max` pixel. */
export function pageSize(q: Quad, max = 2000): { w: number; h: number } {
  const w = (dist(q[0], q[1]) + dist(q[3], q[2])) / 2; const h = (dist(q[1], q[2]) + dist(q[0], q[3])) / 2; const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}
/** La trasformazione prospettica: da un punto della pagina (0..w, 0..h) al punto della foto. Nove numeri, per righe. */
export function pageToPhoto(q: Quad, w: number, h: number): number[] {
  const [a, b, c, d] = q; const dx1 = b.x - c.x; const dx2 = d.x - c.x; const sx = a.x - b.x + c.x - d.x; const dy1 = b.y - c.y; const dy2 = d.y - c.y; const sy = a.y - b.y + c.y - d.y;
  const det = dx1 * dy2 - dx2 * dy1; const g = (sx * dy2 - dx2 * sy) / det; const k = (dx1 * sy - sx * dy1) / det;
  return [(b.x - a.x + g * b.x) / w, (d.x - a.x + k * d.x) / h, a.x, (b.y - a.y + g * b.y) / w, (d.y - a.y + k * d.y) / h, a.y, g / w, k / h, 1];
}
export const mapPoint = (m: number[], x: number, y: number): Pt => { const z = m[6]! * x + m[7]! * y + m[8]!; return { x: (m[0]! * x + m[1]! * y + m[2]!) / z, y: (m[3]! * x + m[4]! * y + m[5]!) / z }; };

/** Il bianco della carta dentro il ritaglio (0..1 per canale), per togliere ombre e luce gialla. */
export function paperWhite(px: Uint8Array | Uint8ClampedArray, w: number, h: number, q: Quad): [number, number, number] {
  const m = pageToPhoto(q, 1, 1); const s: [number, number, number][] = [];
  for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) { const p = mapPoint(m, i / 24, j / 24); const k = (Math.min(h - 1, Math.max(0, Math.floor(p.y))) * w + Math.min(w - 1, Math.max(0, Math.floor(p.x)))) * 4; s.push([px[k]!, px[k + 1]!, px[k + 2]!]); }
  s.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); const t = s[Math.floor(s.length * 0.7)]!;
  return t.map((x) => Math.max(0.35, x / 255)) as [number, number, number];
}
/** Raddrizza e schiarisce: ogni punto della pagina prende il colore dal punto giusto della foto, la carta torna bianca e l'inchiostro scuro. */
export const FLATTEN_SKSL = `
uniform shader image;
uniform float3 r0; uniform float3 r1; uniform float3 r2; uniform float3 white;
half4 main(float2 p) {
  float3 q = float3(p, 1.0); float z = dot(r2, q);
  float3 c = image.eval(float2(dot(r0, q), dot(r1, q)) / z).rgb / white;
  c = clamp((c - 0.12) / 0.80, 0.0, 1.0);
  return half4(half3(c), 1.0);
}`;
