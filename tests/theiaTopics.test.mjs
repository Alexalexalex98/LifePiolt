import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { FAQ, matchFaq } from '../src/lib/helpFaq.ts';
import { classify, early, tells, unsure } from '../src/lib/theia/classify.ts';
import { CAT_LABEL, TOPICS } from '../src/lib/theia/topics.ts';
import { READY } from '../src/lib/theia/readyAnswers.ts';

const lines = (f) => fs.readFileSync(new URL(`./fixtures/${f}`, import.meta.url), 'utf8').trim().split('\n').map((l) => l.split('|'));
test('argomenti: id unici, esempi, una sola fonte di risposta, pagine vere', () => {
  const ids = new Set(), ex = new Map();
  for (const t of TOPICS) {
    assert.ok(!ids.has(t.id), t.id); ids.add(t.id);
    assert.ok(CAT_LABEL[t.cat] && t.ex.length >= 3, t.id);
    assert.equal([t.ready, t.text, t.ask].filter(Boolean).length, 1, t.id);
    if (t.ready) assert.ok(READY.some((r) => r.id === t.ready), t.id);
    if (t.page) assert.ok(fs.existsSync(new URL(`../src/app/(tabs)/${t.page}.tsx`, import.meta.url)), `${t.id}: ${t.page}`);
    if (t.text) { assert.ok(t.text.length < 480, `${t.id} ${t.text.length}`); assert.doesNotMatch(t.text, /\p{Extended_Pictographic}|—|–/u, t.id); }
    for (const e of t.ex) { assert.ok(!ex.has(e), `doppione: ${e}`); ex.set(e, t.id); assert.equal(classify(e)?.topic?.id, t.id, e); }
  }
});
test('frasi mai messe negli esempi: quasi sempre l\'argomento giusto, quasi mai quello sbagliato', () => {
  const known = new Set(TOPICS.flatMap((t) => t.ex.map((e) => e.toLowerCase())));
  let n = 0, sure = 0, asked = 0, wrong = 0;
  for (const [want, q] of lines('theia-frasi.txt')) {
    assert.ok(!known.has(q.toLowerCase()), `non deve stare negli esempi: ${q}`);
    const g = classify(q);
    if (want === '-') { assert.equal(g, null, `non doveva scattare: ${q}`); continue; }
    n++;
    if (g?.kind === 'sure') { if (g.topic.id === want) sure++; else wrong++; } else if (g?.options.some((o) => o.id === want)) asked++;
  }
  assert.ok(sure / n > 0.75, `sicure ${sure}/${n}`);
  assert.ok((sure + asked) / n > 0.92, `sicure o chieste ${sure + asked}/${n}`);
  assert.ok(wrong / n < 0.03, `sbagliate ${wrong}/${n}`);
});
test('errori di battitura', () => {
  for (const [q, w] of [['come risparmoi di più', 'risparmio'], ['ho la febre alta e la nausaea', 'sintomi'], ['mi prepari per un coloquio di lavoro', 'colloquio']]) { const g = classify(q); assert.ok(g?.topic?.id === w || g?.options?.some((o) => o.id === w), `${q}: ${JSON.stringify(g)?.slice(0, 200)}`); }
});
test('farmaci e urgenze: sempre la risposta prudente', () => {
  for (const q of ['posso bere vino con gli antibiotici', 'quante tachipirine al giorno', 'che pastiglie prendo per dormire']) assert.equal(classify(q)?.topic?.id, 'farmaci', q);
  assert.match(TOPICS.find((t) => t.id === 'urgenza').text, /112/);
});
test('veloce anche su un telefono lento', () => {
  classify('avvio'); const t0 = performance.now();
  for (let i = 0; i < 200; i++) classify(`come posso organizzare meglio la mia giornata ${i}`);
  assert.ok((performance.now() - t0) / 200 < 10);
});
test('prima dei comandi: solo pareri e sfoghi, mai ordini, dati tuoi o cose da segnare', () => {
  for (const [q, w] of [['il mio gatto è morto ieri', 'lutto'], ['oggi mi viene solo da piangere', 'tristezza'], ['ho 38 di febbre che faccio', 'sintomi'], ['bere caffè dopo cena fa male?', 'caffe'], ['quante volte devo andare in palestra', 'allenarsi'], ['dopo cinque anni mi ha lasciato', 'rottura']]) assert.equal(early(q)?.id, w, q);
  for (const q of ['palestra domani alle 18', 'colloquio venerdì', 'aggiungi colloquio domani', 'ho speso 20 franchi ieri', 'ho dormito 6 ore', 'ho bevuto un bicchiere d\'acqua', 'quanto ho speso in ristoranti?', 'come ho dormito?', 'come va il mio umore?', 'quante calorie ha una banana?', 'apri il budget', 'budget', 'sono a casa', 'crea un task: comprare il regalo per Anna', 'ho pollo e riso, cosa posso cucinare?', 'come aggiungo una bolletta?', 'quanta acqua ho bevuto oggi?', 'devo comprare un regalo', 'voglio un hotel dove dormire bene a Milano', 'dentista domani']) assert.equal(early(q), null, `${q} -> ${early(q)?.id}`);
  for (const f of FAQ) for (const q of f.questions) assert.ok(matchFaq(q).score >= 0.85, q);
});
test('un racconto non è un «no» e non finisce in agenda', () => {
  for (const q of ['non riesco a spegnere il cervello', 'mi hanno rubato la bici ieri']) assert.ok(tells(q), q);
  for (const q of ['no', 'non lo so', 'mi aggiungi una riunione domani', 'riunione domani', 'non cancellare la riunione di domani', 'mi vedo con Anna alle 18']) assert.ok(!tells(q), q);
});
test('frase dubbia: si chiede, non si mette in agenda', () => {
  assert.ok(unsure('bevo ogni sera, è un problema?'));
  for (const q of ['ho pollo e riso, cosa posso cucinare?', 'riunione con Marco domani?', 'mi serve un idraulico', 'sono libero giovedì?', 'non spostare la riunione']) assert.ok(!unsure(q), q);
});
