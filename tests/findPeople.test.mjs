import test from 'node:test';
import assert from 'node:assert/strict';
import { helloProblem, parseClues, stem, whyText } from '../src/lib/findPeople.ts';
import { routeFor } from '../src/lib/notifyLinks.ts';

test('singolare e plurale danno la stessa radice', () => {
  for (const [a, b] of [['canguri', 'canguro'], ['montagna', 'montagne'], ['giochi', 'gioco'], ['fotografia', 'fotografie'], ['cavallo', 'cavalli']]) assert.equal(stem(a), stem(b), a);
  assert.equal(stem('yoga'), 'yoga'); assert.equal(stem('cane'), 'cane');
});
test('capisce gli indizi scritti come parla una persona', () => {
  const w = (t) => parseClues(t).map((c) => c.w);
  assert.deepEqual(w('le piacciono i canguri, vive a Lugano'), ['cangur', 'lugan']); assert.deepEqual(w('ha detto che ama i canguri e lo yoga'), ['cangur', 'yoga']);
  assert.deepEqual(w('canguri, canguro'), ['cangur']); assert.deepEqual(w(' , di e '), []); assert.equal(parseClues('aaa1,bbb2,ccc3,ddd4,eee5,fff6,ggg7').length, 6);
  const [k] = parseClues('canguri'); assert.ok(k.near.includes('animal') && k.near.includes('australi')); assert.ok(k.near.length <= 12);
});
test('spiega perché e controlla il saluto', () => {
  assert.equal(whyText({ matched: ['canguri', 'lugano'], near: ['zoo'], common: 1 }), 'Corrisponde: canguri, lugano · Ci va vicino: zoo · 1 contatto in comune'); assert.equal(whyText({}), '');
  assert.equal(helloProblem('Ci siamo visti allo zoo sabato, alle 15.30. It was nice.Ciao'), null); for (const x of ['', ' ', 'x'.repeat(301), 'vai su sito.com', 'www.x', 'https://a']) assert.ok(helloProblem(x), x);
});
test('le notifiche di saluti e incroci aprono la pagina giusta', () => { assert.equal(routeFor('people').page, 'people'); assert.equal(routeFor('chats').page, 'messagesPage'); });
