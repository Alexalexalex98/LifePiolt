import test from 'node:test';
import assert from 'node:assert/strict';
import { addStock, consume, matchFood, tidyReceiptLine } from '../src/lib/fitness/pantry.ts';
import { cookable, isStaple } from '../src/lib/fitness/cooking.ts';
import { kinFactor } from '../src/lib/fitness/foodKin.ts';
import { rankForYou } from '../src/lib/fitness/cookFor.ts';
import { RECIPES } from '../src/lib/fitness/foodDb.ts';

const id = (n) => matchFood(n)?.id;
test('scontrino: gli ingredienti restano ingredienti, non diventano piatti pronti o altri alimenti', () => {
  assert.equal(id('Philadelphia natura'), 'philadelphia');
  assert.equal(id('Zucchine'), 'zucchine'); assert.equal(id('Zucchina'), 'zucchine');
  assert.equal(id('Uova imp.allev.suol'), 'uovo-di-gallina-intero');
  assert.equal(id('Riso'), 'riso-bianco-crudo'); assert.equal(id('Cipolle'), 'cipolla');
  assert.equal(id('Fusilli'), 'pasta-di-semola-cruda'); assert.equal(id('Petto di pollo'), 'petto-di-pollo-crudo');
  assert.equal(id('ZW.Chips papri.'), 'patatine-paprika'); assert.equal(id('Happy Hippo'), 'snack-al-cioccolato');
  assert.equal(id('Latte drink UHT'), 'latte-parzialmente-scremato'); assert.equal(id('Latte di cocco'), 'latte-di-cocco-bevanda');
  for (const n of ['Detersivo', 'Pasta sfoglia', 'Borsa di carta']) assert.equal(id(n), undefined, n);
});
test('tutti gli alimenti collegati esistono', () => {
  for (const n of ['Kinder', 'Choco Peanuts', 'Tortilla chips', 'Patatine', 'Affettato di pollo', 'Hot dog', 'Passata', 'Pomodorini', 'Pasta integrale', 'Tortillas', 'Pane per toast', 'Cetri', 'Latte']) assert.ok(id(n), n);
});
test('crudo e cotto: mangiare pollo cotto o uova sode toglie dal frigo quelli crudi', () => {
  let items = addStock([], { name: 'Petto di pollo', qty: 400, unit: 'g' }, 'a', 1);
  items = addStock(items, { name: 'Uova', qty: 6, unit: 'pz' }, 'b', 1);
  items = consume(items, 'petto-di-pollo-alla-piastra', 150);
  assert.equal(items.find((x) => x.id === 'a').qty, 200);
  items = consume(items, 'uova-sode', 120); assert.equal(items.find((x) => x.id === 'b').qty, 4);
  items = consume(items, 'pollo', 9999); assert.equal(items.find((x) => x.id === 'a').qty, 0);
  assert.equal(kinFactor('latte-di-cocco-bevanda', 'latte-intero'), 0);
});
test('i peperoni non sono pepe: vanno comprati', () => {
  assert.equal(isStaple('peperoni'), false); assert.equal(isStaple('pepe-nero'), true); assert.equal(isStaple('olio-extravergine-d-oliva'), true);
});
const spesa = [['Lattuga iceberg', 400, 'g'], ['Pane per toast', 750, 'g'], ['Mozzarella', 2, 'pz'], ['Philadelphia natura', 1, 'pz'], ['Uova', 6, 'pz'], ['Petto di pollo', 766, 'g'], ['Pomodori Cherry Dat', 2, 'pz'], ['Passata Rustica', 700, 'g'], ['Fusilli', 1000, 'g'], ['Avocado', 1, 'pz'], ['Zucchine', 2, 'pz']];
const frigo = () => spesa.reduce((a, l, i) => addStock(a, tidyReceiptLine(...l), `i${i}`, 1), []);
test('con la spesa vera: pollo con insalata sì, pasta al tonno no', () => {
  const now = cookable(RECIPES, frigo()).now.map((x) => x.r.name);
  assert.ok(now.includes('Pollo alla piastra con insalata')); assert.ok(!now.some((n) => /tonno/i.test(n)), now.join());
});
const body = (goal) => ({ sex: 'm', age: 28, weightKg: 75, heightCm: 178, activity: 'media', goal });
test('consigliati: seguono l\'obiettivo e dicono il perché con i numeri', () => {
  const rs = cookable(RECIPES, frigo()).now.map((x) => x.r);
  const today = { kcal: 813, p: 41, c: 90, f: 28 };
  const massa = rankForYou(rs, { body: body('massa'), today });
  assert.equal(massa[0].r.name, 'Pollo alla piastra con insalata');
  assert.deepEqual(massa[0].why[0], { id: 'proteine', n: [Math.round(massa[0].m.p), 94] });
  const magro = rankForYou(rs, { body: body('dimagrire'), today });
  assert.ok(magro[0].why.some((w) => w.id === 'leggero')); assert.ok(magro.every((x) => x.why.length >= 1 && x.why.length <= 2));
  /* già tutte le proteine: non si dice che mancano */
  assert.ok(!rankForYou(rs, { body: body('massa'), today: { ...today, p: 200 } }).some((x) => x.why.some((w) => w.id === 'proteine')));
});
test('consigliati: poche fibre negli ultimi giorni fanno salire i piatti che ne hanno', () => {
  const rs = cookable(RECIPES, frigo()).now.map((x) => x.r); const today = { kcal: 600, p: 100, c: 60, f: 20 };
  const trend = { days: 5, asked: 7, avg: { kcal: 2000, p: 130, c: 200, f: 60, fib: 8, sat: 10, salt: 3 }, mealsPerDay: 3, waterMl: null, waterDays: 0 };
  const pos = (l) => l.reduce((a, x) => a + (x.m.fib ?? 0), 0);
  assert.ok(pos(rankForYou(rs, { body: body('mantenere'), today, trend })) >= pos(rankForYou(rs, { body: body('mantenere'), today })));
});
test('scontrino: 0.766 nella colonna quantità sono 766 g; 2 pezzi restano 2 pezzi', () => {
  assert.deepEqual(tidyReceiptLine('Petto di pollo', 0.766, 'pz'), { name: 'Petto di pollo', qty: 766, unit: 'g' });
  assert.deepEqual(tidyReceiptLine('Petto di pollo', 0.1, 'g'), { name: 'Petto di pollo', qty: 100, unit: 'g' });
  assert.deepEqual(tidyReceiptLine('Mozzarella', 2, 'pz'), { name: 'Mozzarella', qty: 2, unit: 'pz' });
  assert.deepEqual(tidyReceiptLine('Avocado', 0.5, 'pz'), { name: 'Avocado', qty: 0.5, unit: 'pz' });
});
test('merendine diverse restano righe diverse; lo stesso pollo comprato in due vaschette si somma', () => {
  let l = addStock([], { name: 'Happy Hippo', qty: 100, unit: 'g' }, 'a', 1); l = addStock(l, { name: 'Choco Peanuts', qty: 375, unit: 'g' }, 'b', 1);
  assert.equal(l.length, 2);
  l = addStock(addStock(l, { name: 'Petto di pollo', qty: 766, unit: 'g' }, 'c', 1), { name: 'Petto di pollo', qty: 737, unit: 'g' }, 'd', 1);
  assert.equal(l.length, 3); assert.equal(l[0].qty, 1503);
});
