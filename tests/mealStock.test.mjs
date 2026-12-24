import test from 'node:test';
import assert from 'node:assert/strict';
import { missingForMeal, upcomingMealAlerts, haveGrams, DEFAULT_MEAL_ALERT } from '../src/lib/fitness/mealStock.ts';
import { parsePlanReply, readWholePlan, splitPlanDays, looksLikeDietPlan, PLAN_PDF_PROMPT } from '../src/lib/fitness/planPdf.ts';
import { parseAiPlan, mergePlan, shoppingList } from '../src/lib/fitness/aiPlan.ts';
import { planHave } from '../src/lib/fitness/cooking.ts';
import { addStock, parseTypedList } from '../src/lib/fitness/pantry.ts';

const items = [{ id: '1', name: 'Yogurt greco', qty: 500, unit: 'g', min: 50, addedAt: 0 }];
const plan = mergePlan(null, parseAiPlan({ giorni: [{ g: 0, pasti: [{ s: 'colazione', n: 'Yogurt e avena', i: [{ n: 'yogurt greco', g: 170, k: 100, p: 9, c: 4, f: 5 }, { n: 'fiocchi di avena', g: 40, k: 370, p: 13, c: 60, f: 7 }] }] }] }).days);

test('manca solo ciò che non c\'è in frigo (anche per nome simile)', () => {
  const m = plan[0][0];
  const miss = missingForMeal(m, items);
  assert.equal(miss.length, 1); assert.match(miss[0].toLowerCase(), /avena/);
  assert.ok(haveGrams(m.items[0].foodId, items) >= 170);
});
test('avvisi: solo pasti futuri con ingredienti mancanti e frigo non vuoto', () => {
  const now = new Date(2026, 9, 26, 6, 0); // lunedì 26/10/2026 06:00
  const a = upcomingMealAlerts(plan, items, now, DEFAULT_MEAL_ALERT, 1);
  assert.equal(a.length, 1); assert.equal(a[0].at.getHours(), 7); assert.equal(a[0].slot, 'colazione');
  assert.equal(upcomingMealAlerts(plan, [], now, DEFAULT_MEAL_ALERT, 1).length, 0);
  assert.equal(upcomingMealAlerts(plan, items, now, { ...DEFAULT_MEAL_ALERT, on: false }, 1).length, 0);
  assert.equal(upcomingMealAlerts(plan, items, new Date(2026, 9, 26, 7, 30), DEFAULT_MEAL_ALERT, 1).length, 0);
});
test('PDF del nutrizionista: riconoscimento e lettura della risposta', () => {
  assert.equal(looksLikeDietPlan('Piano alimentare. Colazione: 200 g yogurt. Pranzo: 80 g pasta. Cena: pesce 150 g. Spuntino: frutta'), true);
  assert.equal(looksLikeDietPlan('Fattura n. 123 importo 50 CHF'), false);
  assert.ok(parsePlanReply('```json\n{"giorni":[]}\n```')); assert.equal(parsePlanReply('niente'), null);
  const r = parsePlanReply('TITOLO|Piano di prova\nKCAL|2000\n0|colazione|Yogurt e avena|yogurt greco;170;59;10;4;0|avena;40;370;13;60;7\n0|pranzo|Riso e pollo|riso integrale;80;350;8;74;3|petto di pollo;150;110;23;0;1\n1|cena|Salm');
  assert.equal(r.titolo, 'Piano di prova'); assert.equal(r.kcal, 2000); assert.equal(r.giorni.length, 1);
  assert.deepEqual(r.giorni[0].pasti.map((m) => [m.s, m.i.length]), [['colazione', 2], ['pranzo', 2]]); assert.equal(r.giorni[0].pasti[1].i[0].g, 80);
  assert.match(PLAN_PDF_PROMPT('xyz'), /TESTO DEL PIANO:\nxyz/);
});
test('spesa dal piano del nutrizionista: ciò che è già in frigo non si ricompra', () => {
  const r = parseAiPlan(parsePlanReply('0|pranzo|Riso e pollo|patate;200;70;2;17;0|passata di pomodoro;100;18;1;4;0|zucchine;200;17;1;3;0|salmone;150;180;20;0;10'));
  const day = r.days.get(0), fridge = parseTypedList('1 kg patate, 500 g passata, 100 g zucchine').reduce((a, l) => addStock(a, l, l.name, 0), []);
  const ids = day.flatMap((m) => m.items.map((i) => i.foodId));
  const have = new Map(ids.map((id) => [id, planHave(id, fridge).grams]));
  const list = shoppingList([day], 0, 1, 1, have);
  assert.deepEqual(list.map((x) => x.grams).sort(), [100, 150]);
});
test('piano lungo tagliato dall\'AI: i giorni persi si richiedono', async () => {
  const day = { 1: '1|pranzo|C|pasta;80;350;12;70;2\n1|cena|D|uova;100;155;12;1;11\nFINE', 2: '2|cena|E|riso;80;350;8;74;3\n1|cena|D|uova;100;155;12;1;11\nFINE' }; const asked = [];
  const r = parsePlanReply(await readWholePlan('P', async (p) => { asked.push(p); const d = /SOLO il giorno (\d)/.exec(p); return !d ? 'TITOLO|Prova\n0|pranzo|A|riso;80;350;8;74;3\n0|cena|B|salmone;150;180;20;0;10\n1|pranzo|C|pasta;80;350;12;70;2\n1|cena|D|uo\n\nFonti: x' : day[d[1]] ?? 'FINE'; }));
  assert.equal(asked.length, 7); assert.equal(r.titolo, 'Prova');
  assert.deepEqual(r.giorni.map((d) => [d.g, d.pasti.length]), [[0, 2], [1, 2], [2, 1]]);
});
test('piano diviso per giorni: ogni giorno si legge da solo e nessuno si perde', async () => {
  const txt = 'Studio Rossi, 2000 kcal\nLunedì\nPranzo: riso integrale 80 g, pollo 150 g, zucchine\nMartedì\nPranzo: pasta di semola 80 g, passata 100 g, parmigiano\nMercoledì\nCena: salmone 150 g, patate 200 g, insalata 80 g';
  assert.deepEqual(splitPlanDays(txt).map((x) => x.d), [0, 1, 2]); assert.match(splitPlanDays(txt)[1].text, /^Martedì[^]*parmigiano$/);
  assert.equal(splitPlanDays(txt.replace('Lunedì', 'L u n e d ì').replace('Martedì', 'M ar t edì')).length, 3);
  assert.equal(splitPlanDays('Lunedì Martedì Mercoledì\ntabella').length, 0);
  const asked = []; const r = parsePlanReply(await readWholePlan(txt, async (p) => { asked.push(p); return 'TITOLO|T\n0|pranzo|A|riso;80;350;8;74;3\nFINE'; }));
  assert.equal(asked.length, 3); assert.ok(!asked[1].includes('Lunedì')); assert.deepEqual(r.giorni.map((d) => d.g), [0, 1, 2]);
});
