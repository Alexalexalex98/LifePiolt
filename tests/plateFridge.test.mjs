import test from 'node:test';
import assert from 'node:assert/strict';
import { addStock, newlyLow, parseTypedList, syncShopping } from '../src/lib/fitness/pantry.ts';
import { parseMealReply, resolveItems } from '../src/lib/fitness/mealPhoto.ts';
import { putBack, recipeOf, takeFromFridge, usedText } from '../src/lib/fitness/plateFridge.ts';
import { LOW_ACTION, lowIds } from '../src/lib/lowStockAction.ts';
import { routeFor } from '../src/lib/notifyLinks.ts';

const fridge = (txt) => parseTypedList(txt).reduce((a, l) => addStock(a, l, l.name, 0), []);
const F = fridge('1000 g fusilli, 700 g passata, 1500 g petto di pollo, 400 g lattuga, 250 g mozzarella, 6 uova, 500 g zucchine');
const eat = (name, grams, items = F) => takeFromFridge(resolveItems([{ name, grams, est: { kcal: 300, p: 1, c: 1, f: 1 } }]).map((x) => ({ foodId: x.food.id, name: x.food.name, grams: x.grams })), items).used;
const has = (used, n) => used.find((u) => u.name === n);

test('foto del piatto: gli ingredienti letti si scalano dal frigo', () => {
  const found = resolveItems(parseMealReply('[{"nome":"Fusilli saltati della casa","grammi":300,"kcal":450,"proteine":14,"carboidrati":80,"grassi":8,"ingredienti":[{"nome":"pasta","grammi":90},{"nome":"passata di pomodoro","grammi":100},{"nome":"olio","grammi":10}]}]'));
  assert.equal(found[0].parts.length, 3);
  const r = takeFromFridge(found.map((x) => ({ foodId: x.food.id, name: x.food.name, grams: x.grams, parts: x.parts })), F);
  assert.equal(has(r.used, 'fusilli').qty, 90); assert.equal(has(r.used, 'passata').qty, 100); assert.equal(r.used.length, 2);
  assert.equal(r.items.find((x) => x.name === 'fusilli').qty, 910);
});
test('la salsa di pomodoro del piatto si toglie dalla passata in frigo', () => {
  const r = takeFromFridge([{ foodId: 'x', name: 'Spaghetti', grams: 250, parts: [{ name: 'spaghetti', grams: 100 }, { name: 'salsa di pomodoro', grams: 80 }] }], F);
  assert.equal(has(r.used, 'passata').qty, 80); assert.equal(has(r.used, 'fusilli').qty, 100);
});
test('piatto scelto per nome: vale la ricetta, con il peso da crudo', () => {
  const u = eat('pasta al pomodoro', 280);
  assert.ok(has(u, 'passata')); const g = has(u, 'fusilli').qty; assert.ok(g > 50 && g < 110, String(g));
  assert.ok(has(eat('pollo alla griglia con insalata', 300), 'petto di pollo'));
  assert.ok(has(eat('frittata di zucchine', 250), 'uova'));
});
test('petto di pollo alla griglia: cotto pesa meno, e non diventa un’insalata composta', () => {
  const u = eat('petto di pollo alla griglia', 150);
  assert.deepEqual(u.map((x) => x.name), ['petto di pollo']); assert.equal(u[0].qty, 200);
});
test('piatto che non si riconosce: non si toglie niente a caso', () => {
  assert.deepEqual(eat('big mac', 215), []); assert.equal(recipeOf('qwxzy'), undefined);
});
test('mai sotto zero, i pezzi si contano a metà', () => {
  const r = takeFromFridge([{ foodId: 'uova-strapazzate', name: 'Uova strapazzate', grams: 110 }], F);
  assert.equal(r.used[0].qty % 0.5, 0);
  const z = takeFromFridge([{ foodId: 'uova-strapazzate', name: 'Uova strapazzate', grams: 5000 }], F);
  assert.equal(z.items.find((x) => x.name === 'uova').qty, 0); assert.equal(z.used[0].qty, 6);
});
test('annullando torna tutto com’era', () => {
  const r = takeFromFridge([{ foodId: 'uova-strapazzate', name: 'x', grams: 110 }, { foodId: 'pasta-sugo', name: 'Pasta al pomodoro', grams: 280 }], F);
  assert.deepEqual(putBack(r.items, r.used), F); assert.match(usedText(r.used), /fusilli \d+/);
});
test('sta finendo: un avviso solo, quando scende sotto la scorta, e non se è già in lista', () => {
  const low = F.map((x) => (x.name === 'passata' ? { ...x, qty: 100 } : x));
  assert.deepEqual(newlyLow(F, low, []).map((x) => x.name), ['passata']);
  assert.equal(newlyLow(low, low.map((x) => (x.name === 'passata' ? { ...x, qty: 50 } : x)), []).length, 0);
  assert.equal(newlyLow(F, low, syncShopping([], low, () => 'a').shop).length, 0);
  assert.equal(newlyLow([], low, []).length, 0);
});
test('avviso: il tasto porta gli id e apre la lista', () => {
  assert.equal(LOW_ACTION, 'low-add'); assert.deepEqual(lowIds({ low: 'a,b' }), ['a', 'b']); assert.deepEqual(lowIds(null), []);
  assert.deepEqual(routeFor('reminder:list').params, { tab: 'lista' }); assert.equal(routeFor('reminder:low').page, 'fitnessFridge');
});
