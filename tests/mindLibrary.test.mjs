import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_EXERCISES, CATS, filterExercises, metaOf, narrationPlan, exerciseById } from '../src/lib/mindLibrary.ts';
import { bedForCat } from '../src/lib/mindBeds.ts';
import { recommend } from '../src/lib/mindRecommend.ts';

test('almeno 100 esercizi, id unici, ogni esercizio ha passi e categoria', () => {
  assert.ok(ALL_EXERCISES.length >= 100, String(ALL_EXERCISES.length));
  assert.equal(new Set(ALL_EXERCISES.map((e) => e.id)).size, ALL_EXERCISES.length);
  const cats = new Set(CATS.map((c) => c.id));
  for (const e of ALL_EXERCISES) { assert.ok(e.steps.length > 0 && e.title && e.closing, e.id); assert.ok(cats.has(metaOf(e.id).cat), e.id); assert.equal(new Set(e.steps.map((s) => s.id)).size, e.steps.length, e.id); }
});
test('ogni categoria ha esercizi base', () => { for (const c of CATS) assert.ok(filterExercises({ cat: c.id, level: 'base' }).length > 0, c.id); });
test('copione per ascoltare: finisce con la voce e non lascia vuoti lunghi', () => {
  for (const e of ALL_EXERCISES) {
    const plan = narrationPlan(e, 'Mettiti comodo.'); const gaps = plan.filter((p) => p.kind === 'pause').map((p) => p.ms / 1000);
    assert.equal(plan.at(-1).kind, 'say'); assert.ok(Math.max(...gaps) <= 30, e.id);
    if (!e.steps.some((s) => s.kind === 'breath') && !['movimento', 'focus'].includes(metaOf(e.id).cat)) assert.ok(Math.max(...gaps) <= 15, e.id);
  }
});
test('ogni categoria ha la sua musica di sottofondo', () => { for (const c of CATS) { const l = bedForCat(c.id); assert.ok(l.length > 0 && l[0].under > 0.02 && l[0].between > l[0].under, c.id); } });
test('consigli personalizzati: sera, sonno corto, umore giù; senza ripetere', () => {
  const a = recommend({ weak: [{ id: 'sonno', why: 'Dormi poco' }, { id: 'tensione', why: 'Tensione alta' }], sleepAvg: 5.5, mood: 2, hour: 22, recent: [], seed: 1 });
  assert.equal(a[0].exId, 's-winddown'); assert.equal(a.length, 3); assert.equal(new Set(a.map((x) => x.exId)).size, 3);
  assert.ok(a.every((x) => x.reason.length > 5));
  const b = recommend({ weak: [], hour: 9, recent: ['r-box'], seed: 1 });
  assert.equal(b.length, 3); assert.ok(!b.some((x) => x.exId === 'r-box'));
  assert.deepEqual(recommend({ weak: [], hour: 9, recent: [], seed: 4 }), recommend({ weak: [], hour: 9, recent: [], seed: 4 }));
});
import { voiceStyleFor, VOICE_STYLES } from '../src/lib/mindLibrary.ts';
test('la voce cambia con il tipo di esercizio', () => {
  assert.equal(voiceStyleFor('s-winddown'), VOICE_STYLES.sonno); assert.equal(voiceStyleFor('st-stop'), VOICE_STYLES.calma);
  assert.equal(voiceStyleFor('g-tre'), VOICE_STYLES.calda); assert.equal(voiceStyleFor('f-un-compito'), VOICE_STYLES.vivace);
});
