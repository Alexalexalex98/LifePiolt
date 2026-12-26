import test from 'node:test';
import assert from 'node:assert/strict';
import { findPaper, fullQuad, mapPoint, orderQuad, pageSize, pageToPhoto, validQuad } from '../src/lib/paperFind.ts';

/** Una foto finta: tavolo scuro, foglio chiaro con righe di testo, dentro i quattro angoli dati. */
function photo(w, h, quad, bg = [110, 75, 45], paper = [240, 232, 210]) {
  const px = new Uint8Array(w * h * 4); const inside = (x, y) => quad.every((a, i) => { const b = quad[(i + 1) % 4]; return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) >= 0; });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = inside(x, y) ? (y % 9 === 0 && x % 5 < 3 ? [40, 40, 45] : paper) : bg; const n = ((x * 7 + y * 13) % 11) - 5; px.set([c[0] + n, c[1] + n, c[2] + n, 255], (y * w + x) * 4); }
  return px;
}
const P = (...a) => a.map(([x, y]) => ({ x, y }));
test('trova lo scontrino: dritto, storto, lungo e stretto', () => {
  for (const q of [P([50, 30], [125, 38], [135, 205], [40, 195]), P([80, 22], [152, 78], [84, 195], [16, 135]), P([72, 10], [108, 12], [112, 230], [68, 228])]) {
    const f = findPaper(photo(180, 240, q), 180, 240); assert.ok(f);
    for (const p of f) assert.ok(Math.min(...q.map((t) => Math.hypot(p.x - t.x, p.y - t.y))) < 5, JSON.stringify([f, q]));
  }
});
test('se il foglio non si distingue lo dice, invece di ritagliare a caso', () => {
  assert.equal(findPaper(photo(180, 240, P([50, 30], [125, 38], [135, 205], [40, 195]), [236, 230, 212]), 180, 240), null);
  assert.equal(findPaper(new Uint8Array(180 * 240 * 4).fill(255), 180, 240), null);
});
test('la pagina raddrizzata: gli angoli vanno sugli angoli, la misura segue il foglio', () => {
  const q = P([50, 30], [125, 38], [135, 205], [40, 195]); const s = pageSize(q); const m = pageToPhoto(q, s.w, s.h);
  [[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]].forEach(([x, y], i) => { const p = mapPoint(m, x, y); assert.ok(Math.hypot(p.x - q[i].x, p.y - q[i].y) < 1e-6); });
  assert.ok(s.h > s.w * 1.8); assert.ok(Math.max(...Object.values(pageSize(q.map((p) => ({ x: p.x * 99, y: p.y * 99 }))))) <= 2000);
  assert.deepEqual(orderQuad([q[2], q[0], q[3], q[1]]), q); assert.ok(validQuad(fullQuad(100, 100, 0.1), 100, 100)); assert.equal(validQuad([q[0], q[2], q[1], q[3]], 180, 240), false);
});
