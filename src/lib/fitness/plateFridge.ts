/** Dal piatto al frigo (modulo PURO): scompone un piatto nei suoi ingredienti e li toglie dalle scorte, tenendo nota di cosa è stato tolto per poterlo rimettere. */
import { COMPOSED_PARTS, RECIPES, type Recipe } from './foodDb.ts';
import { cookedYield, matchGrocery, wordsOf } from './foodKin.ts';
import { haveOf } from './cooking.ts';
import { FOOD } from './nutrition.ts';
import { consume, stockGrams, type PantryItem, type Unit } from './pantry.ts';

export type PlateItem = { foodId: string; name?: string; grams: number; /** ingredienti visti nella foto, da crudi */ parts?: { name: string; grams: number }[] };
/** Quanto è uscito dal frigo per un pasto */
export type Used = { id: string; name: string; qty: number; unit: Unit };
type Need = { foodId?: string; name: string; grams: number };

const r1 = (n: number) => Math.round(n * 10) / 10;
/** Come si cuoce non dice con cosa è fatto: «alla piastra» e «alla griglia» sono lo stesso piatto. */
const COOKING = new Set(['griglia', 'grigliato', 'grigliata', 'grigliati', 'piastra', 'forno', 'padella', 'vapore', 'ferri', 'lesso', 'bollito', 'cotto', 'cotta', 'casa', 'fatta', 'ricetta', 'piatto', 'porzione', 'alle', 'allo', 'agli', 'dal', 'dalla', 'sul', 'sulla'].flatMap(wordsOf));
const SHAPES = new Set(['spaghetti', 'penne', 'fusilli', 'rigatoni', 'farfalle', 'maccheroni', 'linguine', 'tagliatelle', 'bucatini'].flatMap(wordsOf));
const PASTA = wordsOf('pasta')[0]!;
const dishWords = (name: string) => new Set(wordsOf(name).filter((w) => !COOKING.has(w)).map((w) => (SHAPES.has(w) ? PASTA : w)));
const BOOK = RECIPES.map((r) => ({ r, w: dishWords(r.name) }));
/** Piatti detti in breve: la ricetta giusta. */
const SHORT: Record<string, string> = { 'pasta-sugo': 'ric-spaghetti-al-pomodoro', carbonara: 'ric-spaghetti-alla-carbonara' };

/** La ricetta di un piatto, solo se il nome coincide: meglio non togliere niente che togliere gli ingredienti di un altro piatto. */
export function recipeOf(name: string): Recipe | undefined {
  const w = dishWords(name);
  if (!w.size) return undefined;
  let best: { r: Recipe; n: number } | undefined;
  for (const x of BOOK) {
    if (!x.w.size || ![...x.w].every((k) => w.has(k))) continue;
    if (x.w.size !== w.size && x.w.size < 2) continue;
    if (!best || x.w.size > best.n) best = { r: x.r, n: x.w.size };
  }
  return best?.r;
}

const LIQUID = /^(acqua|brodo)/;
/** Gli ingredienti di una ricetta per i grammi che si sono mangiati (nel piatto il peso è da cotto, nella ricetta da crudo). */
function scaled(parts: { foodId: string; grams: number }[], grams: number): Need[] {
  const raw = parts.reduce((a, p) => a + p.grams, 0);
  const served = parts.reduce((a, p) => a + (LIQUID.test(p.foodId) ? 0 : p.grams * cookedYield(p.foodId)), 0);
  const k = Math.abs(grams - raw) <= raw * 0.02 ? 1 : grams / (served || raw || 1);
  return parts.map((p) => ({ foodId: p.foodId, name: FOOD(p.foodId)?.name ?? p.foodId, grams: p.grams * k }));
}

/** Ciò che serve prendere dal frigo per una voce del piatto. */
export function needsOf(it: PlateItem, items: PantryItem[]): Need[] {
  const food = FOOD(it.foodId);
  const name = it.name || food?.name || it.foodId;
  const self: Need = { foodId: it.foodId, name, grams: it.grams };
  /* se in frigo c'è proprio quello (una lasagna pronta, un'insalata), si toglie quello */
  if (haveOf(it.foodId, items).grams > 0) return [self];
  if (it.parts?.length) return it.parts.map((p) => {
    const id = matchGrocery(p.name)?.id;
    /* in casa la salsa di pomodoro si fa con la passata: se in frigo c'è solo quella, si toglie quella */
    const sauce = /\b(salsa|sugo)\b.*\bpomodor/i.test(p.name) && !(id && haveOf(id, items).grams > 0);
    return { foodId: sauce ? 'passata-di-pomodoro' : id, name: p.name, grams: p.grams };
  });
  const own = RECIPES.find((r) => r.id === (SHORT[it.foodId] ?? it.foodId))?.items ?? COMPOSED_PARTS.get(it.foodId);
  if (own) return scaled(own, it.grams);
  const r = recipeOf(name);
  if (r) return scaled(r.items, it.grams);
  /* un alimento solo, detto con la cottura: «petto di pollo alla griglia» */
  if (!/\s(con|e|al|alla|ai)\s/i.test(name.replace(/\sall[ae]\s(griglia|piastra)\b|\s(ai ferri|al forno|al vapore)\b/gi, ' '))) {
    const g = matchGrocery(name);
    if (g) return [{ foodId: g.id, name, grams: it.grams / cookedYield(g.id) }];
  }
  return [self];
}

/** Un ingrediente senza riscontro nel database si cerca in frigo per nome («fontina» → «Fontina DOP»). */
function byName(items: PantryItem[], n: Need): PantryItem | undefined {
  const w = wordsOf(n.name);
  return w.length ? items.find((x) => { const h = wordsOf(x.name); return x.qty > 0 && h[0] === w[0] && w.every((k) => h.includes(k)); }) : undefined;
}

/** Toglie dal frigo tutto ciò che c'è nel piatto. `used` = solo ciò che in frigo c'era davvero. */
export function takeFromFridge(plate: PlateItem[], before: PantryItem[]): { items: PantryItem[]; used: Used[] } {
  let items = before;
  for (const it of plate) {
    if (!(it.grams > 0)) continue;
    for (const n of needsOf(it, before)) {
      if (n.foodId && haveOf(n.foodId, items).grams > 0) { items = consume(items, n.foodId, n.grams); continue; }
      const x = byName(items, n);
      if (x) { const left = x.unit === 'pz' ? x.qty - n.grams / stockGrams({ ...x, qty: 1 }) : x.qty - n.grams; items = items.map((y) => (y.id === x.id ? { ...y, qty: Math.max(0, r1(left)) } : y)); }
    }
  }
  const used: Used[] = [];
  items = items.map((x, i) => {
    const had = before[i]!.qty; let took = had - x.qty;
    if (took <= 0) return x;
    /* i pezzi si contano a metà: «1,8 uova» non esiste */
    if (x.unit === 'pz' && took >= 0.25) took = Math.min(had, Math.max(0.5, Math.round(took * 2) / 2));
    took = r1(took);
    if (took > 0) used.push({ id: x.id, name: x.name, qty: took, unit: x.unit });
    return { ...x, qty: Math.max(0, r1(had - took)) };
  });
  return { items, used };
}

/** Rimette in frigo ciò che era uscito per un pasto (pasto cancellato, corretto o segnato per sbaglio). */
export const putBack = (items: PantryItem[], used: Used[]): PantryItem[] => items.map((x) => { const q = used.filter((u) => u.id === x.id && u.unit === x.unit).reduce((a, u) => a + u.qty, 0); return q ? { ...x, qty: r1(x.qty + q) } : x; });

/** «Pasta 80 g, Uova 2 pz» */
export const usedText = (used: Used[]): string => used.map((u) => `${u.name} ${String(u.qty).replace('.', ',')} ${u.unit}`).join(', ');
