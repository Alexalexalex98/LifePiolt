import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SCRIPTS } from '../src/lib/guideScripts.ts';
import { VARIANTS } from '../src/lib/guideVariants.ts';
import { GUIDE_SEC } from '../src/lib/mindGuideSec.ts';
import { BEDS, TRACKS, VOICE_LUFS, bedFor } from '../src/lib/mindBeds.ts';
import { LENGTHS, PROGRAMS, SESSIONS, SESSION_BY_ID, atLength, sessionSeconds } from '../src/lib/mindSessions.ts';

const say = (l) => (typeof l === 'string' ? l : l[0]);
test('48 esercizi, ogni frase ha la sua registrazione', () => {
  assert.equal(Object.keys(SCRIPTS).length, 48);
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
test('breve dice meno, lunga racconta di più: cambiano le frasi, non le pause', () => {
  const words = (s, len) => atLength(s, len).beats.filter((b) => b.say).map((b) => b.say);
  assert.deepEqual(Object.keys(VARIANTS).sort(), Object.keys(SCRIPTS).sort());
  const used = {};
  for (const [id, sc] of Object.entries(SCRIPTS)) {
    const s = SESSION_BY_ID[id]; const own = sc.lines.map(say); const [b, n, l] = LENGTHS.map((x) => words(s, x));
    const mix = VARIANTS[id].normale; // i nove misti: frasi nuove più frasi già registrate
    assert.deepEqual(n.filter((x) => own.includes(x)), own, id); if (!mix) assert.equal(n.length, own.length, id);
    assert.ok(b.length <= n.length * 0.8 && b.length >= 4 && l.length >= n.length + 3, `${id}: ${b.length}/${n.length}/${l.length}`);
    assert.ok(b.every((x) => (mix ? n : own).includes(x)), id); if (mix) assert.ok(n.every((x) => l.includes(x)) && own.length >= n.length * 0.6, id); assert.deepEqual(l.filter((x) => own.includes(x)), own, `${id}: la lunga tiene tutto il copione, in ordine`);
    for (const x of [b, n, l]) { assert.equal(new Set(x).size, x.length, `${id}: frase detta due volte`); assert.equal(x[0], own[0]); assert.ok(own.slice(-2).includes(x.at(-1)), `${id}: manca il saluto finale`); }
    const from = {};
    for (const r of VARIANTS[id].lunga) if (typeof r === 'string') { const f = r.split(':')[0]; assert.equal(SCRIPTS[f].voice, sc.voice, `${id}: voce diversa in ${r}`); from[f] = (from[f] ?? 0) + 1; used[r] = (used[r] ?? 0) + 1; }
    assert.ok(Math.max(...Object.values(from)) <= 4, `${id}: troppe frasi dallo stesso esercizio`);
    assert.ok((l.length - own.length) / l.length <= (mix ? 0.54 : 0.41), `${id}: troppe frasi prese da fuori`);
    LENGTHS.forEach((len, i) => { const x = atLength(s, len); assert.equal(sessionSeconds(x), s.lengths[i], `${id} ${len}`); x.beats.forEach((q) => assert.ok(q.say || (q.pause >= 3 && q.pause <= 20), `${id} ${len}: ${q.pause}`)); });
  }
  assert.ok(Math.max(...Object.values(used)) <= 5, JSON.stringify(Object.entries(used).filter(([, v]) => v > 5)));
});
test('nessun esercizio senza sottofondo: musica propria, partenza prima della voce, volume che si sente ma sotto la voce', () => {
  for (const s of SESSIONS) {
    assert.ok(BEDS[s.id], `${s.id} senza musica`); assert.ok(!BEDS[s.id][0].startsWith('natura'), s.id);
    assert.ok(s.beats[0].pause >= 2, s.id);
    for (const l of bedFor(s)) {
      assert.ok(fs.existsSync(`assets/sounds/${l.id}.mp3`), l.id); assert.ok(l.to - l.from > 40, l.id);
      const db = (v) => 20 * Math.log10(v) + TRACKS[l.id].lufs - VOICE_LUFS;
      assert.ok(db(l.under) <= -15 && db(l.between) > db(l.under) + 3 && db(l.between) >= -26, `${s.id} ${l.id}: ${db(l.under).toFixed(0)} / ${db(l.between).toFixed(0)}`);
    }
  }
  for (const p of PROGRAMS) p.sessions.slice(1).forEach((id, i) => assert.notEqual(BEDS[id][0], BEDS[p.sessions[i]][0], `${p.id}: ${id} ha la stessa musica di quello prima`));
});
test('dopo ogni «stringi» arriva sempre il «lascia andare», in tutte e tre le durate', () => {
  for (const id of ['a5-pmr', 'a8-rabbia', 'l5-spalle', 's2-pmr']) for (const len of LENGTHS) { const b = atLength(SESSION_BY_ID[id], len).beats; b.forEach((x, i) => { if (x.hold) { assert.ok(x.pause <= 5); assert.match(b[i + 1].say, /lasci|apri|smetti|distende/i, `${id} ${len}: ${b[i + 1].say}`); } }); }
});
test('tutti e 48 si trovano in un programma, senza ripetizioni', () => {
  const listed = PROGRAMS.flatMap((p) => p.sessions);
  assert.equal(new Set(listed).size, listed.length);
  for (const id of Object.keys(SCRIPTS)) assert.ok(listed.includes(id), id);
});
