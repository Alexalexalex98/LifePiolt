import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SCRIPTS } from '../src/lib/guideScripts.ts';
import { GUIDE_SEC } from '../src/lib/mindGuideSec.ts';
import { LENGTHS, PROGRAMS, SESSION_BY_ID, atLength, sessionSeconds } from '../src/lib/mindSessions.ts';

const say = (l) => (typeof l === 'string' ? l : l[0]);
test('28 esercizi, ogni frase ha la sua registrazione', () => {
  assert.equal(Object.keys(SCRIPTS).length, 28);
  const manifest = fs.readFileSync('src/lib/voice/guideManifest.ts', 'utf8');
  let n = 0;
  for (const [id, s] of Object.entries(SCRIPTS)) {
    assert.equal(GUIDE_SEC[id]?.length, s.lines.length, id);
    s.lines.forEach((_, i) => { const f = `assets/guide/${id}-${i + 1}.mp3`; assert.ok(fs.statSync(f).size > 3000, f); assert.ok(manifest.includes(f), f); n++; });
  }
  assert.equal(fs.readdirSync('assets/guide').length, n);
});
test('nessuna frase uguale in due esercizi: la registrazione si trova dal testo', () => {
  const all = Object.values(SCRIPTS).flatMap((s) => s.lines.map(say));
  assert.equal(new Set(all).size, all.length);
});
test('il ritmo di ogni registrazione corrisponde alla lunghezza della frase (taglio al punto giusto)', () => {
  for (const [id, s] of Object.entries(SCRIPTS)) s.lines.forEach((l, i) => {
    const r = say(l).length / GUIDE_SEC[id][i]; assert.ok(r > 5 && r < 22, `${id}-${i + 1}: ${r.toFixed(1)} caratteri al secondo`);
  });
});
test('breve, normale e lunga durano davvero quanto scritto e dicono le stesse frasi', () => {
  for (const id of Object.keys(SCRIPTS)) {
    const s = SESSION_BY_ID[id]; assert.ok(s?.voice && s.lengths, id);
    const base = s.beats.filter((b) => b.say).map((b) => b.say).join('|');
    LENGTHS.forEach((len, i) => {
      const x = atLength(s, len);
      assert.ok(Math.abs(sessionSeconds(x) - s.lengths[i] * 60) < 12, `${id} ${len}: ${sessionSeconds(x)} s invece di ${s.lengths[i] * 60}`);
      assert.equal(x.beats.filter((b) => b.say).map((b) => b.say).join('|'), base);
      x.beats.filter((b) => b.pause != null && !b.hold).forEach((b) => assert.ok(b.pause >= 1 && b.pause <= 180, `${id} ${len}: pausa ${b.pause}`));
      assert.deepEqual(atLength(x, 'normale').beats.map((b) => b.pause != null), s.beats.map((b) => b.pause != null));
    });
  }
});
test('i muscoli restano contratti sempre lo stesso tempo, anche nella versione lunga', () => {
  const holds = (len) => atLength(SESSION_BY_ID['a5-pmr'], len).beats.filter((b) => b.hold).map((b) => b.pause);
  assert.deepEqual(holds('breve'), holds('lunga')); assert.ok(holds('lunga').filter((p) => p === 5).length === 7);
});
test('tutti e 28 si trovano in un programma, senza ripetizioni', () => {
  const listed = PROGRAMS.flatMap((p) => p.sessions);
  assert.equal(new Set(listed).size, listed.length);
  for (const id of Object.keys(SCRIPTS)) assert.ok(listed.includes(id), id);
});
