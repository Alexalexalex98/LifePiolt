import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { READY, isOpenQuestion, parseShopAdd, readyAnswer } from '../src/lib/theia/readyAnswers.ts';
import { askLocal } from '../src/lib/theia/ask.ts';

const id = (s) => (readyAnswer(s) ?? readyAnswer(s, true))?.id ?? null;
test('come ti senti: risposta calda, mai statistiche', () => {
  for (const [s, w] of [['Mi sento un po giù oggi', 'giu'], ['mi sento giù', 'giu'], ['sono molto triste', 'giu'], ['Oggi è una giornata no', 'giu'], ['sono stressato', 'stress'], ['sono molto stressata oggi', 'stress'], ['ho l\'ansia', null], ['ho ansia', 'paura'], ['mi sento agitata', 'paura'], ['sono stanchissimo', 'stanco'], ['sono arrabbiato', 'rabbia'], ['mi sento solo', 'solo'], ['sono sola', 'solo'], ['sto male', 'male'], ['sono felice!', 'felice']]) if (w) assert.equal(id(s), w, s);
});
test('domande comuni', () => {
  for (const [s, w] of [['Come posso dormire meglio?', 'dormire'], ['non riesco a dormire', 'dormire'], ['consigli per dormire', 'dormire'], ['come faccio a concentrarmi?', 'concentrarsi'], ['Spiegami cosa sono gli interessi composti', 'interesse'], ['cos\'è l\'inflazione?', 'inflazione'], ['cos\'è la franchigia', 'franchigia'], ['come posso risparmiare?', 'risparmiare'], ['come inizio ad allenarmi?', 'allenarsi'], ['voglio dimagrire', 'dimagrire'], ['come mi preparo a un colloquio?', 'colloquio'], ['differenza tra lordo e netto', null], ['cosa significa lordo', 'lordo'], ['ciao', 'ciao'], ['Grazie!', 'grazie'], ['buonanotte', 'notte'], ['ho mal di schiena', 'schiena'], ['funzioni senza internet?', 'offline']]) if (w) assert.equal(id(s), w, s);
});
test('non ruba comandi e dati veri', () => {
  for (const s of ['quanto ho speso questo mese?', 'come ho dormito?', 'quanto ho dormito stanotte', 'come va il mio umore?', 'cosa ho oggi in agenda?', 'aggiungi un impegno domani alle 9', 'sono a casa', 'sono solo le 9', 'cosa posso cucinare stasera?', 'apri la spesa', 'ho bevuto 500 ml', 'sono in ritardo, avvisa Marco', 'aggiungi colloquio domani alle 15', 'voglio un hotel dove dormire bene a Milano', 'ho pagato 20 franchi', 'crea un budget di 300 per la spesa', 'quanti interessi ho pagato?', 'come faccio a cancellare un impegno?', 'come sto di salute', 'analizza il mio umore', 'cosa devo fare oggi?', 'sto male, dov\'è l\'ospedale']) assert.equal(id(s), null, `${s} -> ${id(s)}`);
});
test('testi: corti, pagine vere, niente emoji né promesse mediche', () => {
  const ids = new Set();
  for (const r of READY) {
    assert.ok(!ids.has(r.id)); ids.add(r.id);
    assert.ok(r.text.length < 560, `${r.id} ${r.text.length}`);
    assert.ok(!/\p{Extended_Pictographic}/u.test(r.text), r.id);
    assert.ok(!/guarisc|cura |garantit/i.test(r.text), r.id);
    if (r.page) assert.ok(fs.existsSync(new URL(`../src/app/(tabs)/${r.page}.tsx`, import.meta.url)), r.page);
  }
});
test('lista della spesa', () => {
  const n = (s) => parseShopAdd(s)?.map((x) => x.name + (x.qty ? `|${x.qty}${x.unit}` : '')) ?? null;
  assert.deepEqual(n('Aggiungi latte alla lista della spesa'), ['Latte']);
  assert.deepEqual(n('aggiungi latte, uova e pane alla lista della spesa'), ['Latte', 'Uova', 'Pane']);
  assert.deepEqual(n('metti dell\'olio nella lista della spesa'), ['Olio']);
  assert.deepEqual(n('puoi aggiungere il pane alla mia lista della spesa?'), ['Pane']);
  assert.deepEqual(n('metti nella lista della spesa: 2 litri di latte e mezzo pollo'), ['Latte|2000ml', 'Mezzo pollo']);
  assert.deepEqual(n('aggiungi 500 g di pasta e 6 uova alla lista spesa'), ['Pasta|500g', 'Uova|6pz']);
  assert.deepEqual(n('aggiungi lattuga alla lista della spesa'), ['Lattuga']);
  for (const s of ['aggiungi una spesa di 20 franchi', 'svuota la lista della spesa', 'cosa manca nella lista della spesa', 'metti quello che manca nella lista della spesa', 'aggiungi gli ingredienti del piano alla lista della spesa', 'aggiungi latte al frigo', 'lista della spesa']) assert.equal(n(s), null, s);
});
test('il consiglio sul sonno non diventa un numero, ma i dati restano', () => {
  const now = new Date('2026-12-26T10:00:00').getTime();
  const s = { now, sleep: [{ day: '2026-12-26', hours: 7 }, { day: '2026-12-25', hours: 7 }], tasks: [], events: {}, shifts: [], currency: 'CHF' };
  assert.equal(askLocal('Come posso dormire meglio?', s), null);
  assert.equal(askLocal('non riesco a dormire, come faccio', s), null);
});
test('domande aperte', () => { assert.ok(isOpenQuestion('Perché il cielo è blu?')); assert.ok(isOpenQuestion('spiegami la fotosintesi')); assert.ok(!isOpenQuestion('aggiungi un task')); });
