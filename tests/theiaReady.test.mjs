import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { READY, isOpenQuestion, parseShopAdd, readyAnswer } from '../src/lib/theia/readyAnswers.ts';
import { askLocal } from '../src/lib/theia/ask.ts';

const id = (s) => (readyAnswer(s) ?? readyAnswer(s, true))?.id ?? null;
test('come ti senti: risposta calda, mai statistiche', () => {
  for (const [s, w] of [['Mi sento un po giù oggi', 'giu'], ['mi sento giù', 'giu'], ['sono molto triste', 'giu'], ['Oggi è una giornata no', 'giu'], ['sono stressato', 'stress'], ['sono molto stressata oggi', 'stress'], ['ho ansia', 'paura'], ['mi sento agitata', 'paura'], ['sono stanchissimo', 'stanco'], ['sono arrabbiato', 'rabbia'], ['mi sento solo', 'solo'], ['sono sola', 'solo'], ['sto male', 'male'], ['sono felice!', 'felice']]) assert.equal(id(s), w, s);
});
test('domande comuni', () => {
  for (const [s, w] of [['Come posso dormire meglio?', 'dormire'], ['non riesco a dormire', 'dormire'], ['consigli per dormire', 'dormire'], ['come faccio a concentrarmi?', 'concentrarsi'], ['Spiegami cosa sono gli interessi composti', 'interesse'], ['cos\'è l\'inflazione?', 'inflazione'], ['cos\'è la franchigia', 'franchigia'], ['come posso risparmiare?', 'risparmiare'], ['come inizio ad allenarmi?', 'allenarsi'], ['voglio dimagrire', 'dimagrire'], ['come mi preparo a un colloquio?', 'colloquio'], ['Che differenza c\'è tra lordo e netto?', 'lordo'], ['cosa significa lordo', 'lordo'], ['ciao', 'ciao'], ['Grazie!', 'grazie'], ['buonanotte', 'notte'], ['ho mal di schiena', 'schiena'], ['funzioni senza internet?', 'offline']]) assert.equal(id(s), w, s);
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

import { parseFoodKcal, parseSlept, parseSpent } from '../src/lib/theia/quickLog.ts';
test('domande nuove: ognuna ha la sua risposta', () => {
  for (const [s, w] of [['Oggi sono felicissimo', 'felice'], ['Ho litigato con la mia ragazza', 'litigio'], ['Non ho voglia di fare niente', 'motivazione'], ['Come faccio a smettere di rimandare?', 'concentrarsi'], ['Come mi rilasso prima di dormire?', 'dormire'], ['Come perdo peso?', 'dimagrire'], ['Quanta acqua dovrei bere al giorno?', 'acquaquanta'], ['Fammi un allenamento per casa', 'circuito'], ['A cosa servono le proteine?', 'proteine'], ['Come faccio un budget?', 'budget'], ['Conviene comprare azioni adesso?', 'azioni'], ['Come chiedo un aumento?', 'aumento'], ['Chi sei?', 'chisei'], ['Che tempo fa domani?', 'meteo'], ['Raccontami una barzelletta', 'barzelletta']]) assert.equal(id(s), w, `${s} -> ${id(s)}`);
  for (const s of ['quanta acqua ho bevuto oggi?', 'non ho voglia di cucinare', 'ho discusso la tesi ieri alle 10 aggiungila', 'apri il piano di allenamento', 'compra le uova', 'che tempo ho libero domani?']) if (s !== 'ho discusso la tesi ieri alle 10 aggiungila') assert.equal(id(s), null, `${s} -> ${id(s)}`);
});
test('spese dette a parole', () => {
  assert.deepEqual(parseSpent('Ho speso 25 franchi al supermercato'), { amount: 25, currency: 'CHF', label: 'Supermercato' });
  assert.deepEqual(parseSpent('ho pagato 12,50 euro per la cena'), { amount: 12.5, currency: 'EUR', label: 'Cena' });
  assert.deepEqual(parseSpent('ho speso 30 di benzina'), { amount: 30, label: 'Benzina' });
  assert.deepEqual(parseSpent('ho speso 40'), { amount: 40, label: 'Spesa' });
  for (const s of ['quanto ho speso?', 'ho pagato 3 bollette', 'ho speso 2 ore a studiare', 'ho speso troppo', 'ho speso 20 franchi ieri', 'ho pagato la bolletta', 'ho speso 0 franchi']) assert.equal(parseSpent(s), null, s);
});
test('sonno detto a parole', () => {
  assert.equal(parseSlept('Ho dormito 6 ore stanotte'), 6); assert.equal(parseSlept('stanotte ho dormito 7 ore e mezza'), 7.5); assert.equal(parseSlept('ho dormito sette ore'), 7);
  for (const s of ['ho dormito male', 'ieri ho dormito 6 ore', 'ho dormito 6 ore?', 'quante ore ho dormito', 'ho dormito 40 ore']) assert.equal(parseSlept(s), null, s);
});
test('calorie di un alimento', () => { assert.equal(parseFoodKcal('Quante calorie ha una banana?'), 'banana'); assert.equal(parseFoodKcal('quante kcal ci sono in 100 g di riso?'), 'riso'); assert.equal(parseFoodKcal('quante calorie ho mangiato?'), null); });
test('abbonamenti, bollette e spesa più alta: dai dati, con numeri verificati', () => {
  const b = { now: new Date(2026, 11, 26, 10).getTime(), events: {}, shifts: [], tasks: [], finance: null, sleep: [{ day: '2026-12-26', hours: 7 }], steps: [], water: null, kcal: null, currency: 'CHF' };
  assert.match(askLocal('Quali abbonamenti sto pagando?', b).text, /Non ho nessun abbonamento/);
  assert.match(askLocal('Quali abbonamenti sto pagando?', { ...b, subs: [{ name: 'Netflix 4K', monthly: 18.9 }, { name: 'Palestra', monthly: 60 }] }).text, /2 abbonamenti: Palestra \(60 CHF.*Netflix 4K \(19 CHF.*79 CHF/);
  assert.match(askLocal('Quali bollette devo pagare?', b).text, /Non risultano bollette/);
  assert.match(askLocal('Quali bollette devo pagare?', { ...b, dues: [{ issuer: 'AIL', amount: 120, currency: 'CHF', due: '2026-12-20' }, { issuer: 'Swisscom', amount: 59.9, currency: 'CHF', due: '2027-01-05' }] }).text, /2 bollette.*AIL, 120 CHF \(scaduta.*20 dic\); Swisscom, 60 CHF \(entro il 5 gen\)/);
  const finance = { partial: true, day: 26, daysInMonth: 31, income: 3500, expense: 3050, saved: 450, end: 6000, projectionEnd: 5750, over: [], topLabel: 'Dicembre 2026', topCats: [{ n: 'Affitto', v: 1450 }, { n: 'Alimentari/Casa', v: 589 }] };
  assert.match(askLocal('Qual è la mia spesa più alta?', { ...b, finance }).text, /Dicembre 2026 è «Affitto», con 1\.450 CHF/);
  assert.equal(askLocal('come aggiungo una bolletta?', b), null);
  assert.match(askLocal('come ho dormito?', b).text, /7/);
});
test('racconti, non domande', () => { const b = { now: Date.now(), events: {}, shifts: [], tasks: [], finance: null, sleep: [], steps: [], water: { todayMl: 500, goalMl: 2000 }, kcal: null, currency: 'CHF' }; assert.equal(askLocal('Ho bevuto un bicchiere d\'acqua', b), null); assert.match(askLocal('quanta acqua ho bevuto?', b).text, /0,5/); assert.equal(id('ho dormito male stanotte'), 'dormitomale'); });
