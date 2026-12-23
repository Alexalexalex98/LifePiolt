/**
 * «Consigliati per te» (modulo PURO): mette in ordine i piatti che si possono fare con il frigo secondo l'obiettivo
 * (dimagrire, mantenere, massa), ciò che manca oggi e l'andamento degli ultimi giorni, e dice il perché con i numeri.
 * Regole fisse, senza AI. Sono stime generali, non un consiglio medico o dietetico.
 */
import type { RecipeLike } from './cooking.ts';
import type { Stats } from './mealInsights.ts';
import { FOOD, dailyTargets, macrosFor, sumMacros, type Body, type Macros } from './nutrition.ts';

export type Why = { id: 'proteine' | 'proteine-poche' | 'leggero' | 'energia' | 'fibre' | 'saturi' | 'sale' | 'kcal'; /** numeri da mostrare nella frase */ n: number[] };
export type Pick = { r: RecipeLike; m: Macros; score: number; why: Why[] };
export type CookCtx = { body: Body; /** già mangiato oggi */ today: Macros; /** medie degli ultimi giorni, se ce ne sono */ trend?: Stats | null };

export const recipeMacros = (r: RecipeLike): Macros => sumMacros(r.items.flatMap((i) => { const f = FOOD(i.foodId); return f ? [macrosFor(f, i.grams)] : []; }));

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function rankForYou(recipes: RecipeLike[], ctx: CookCtx, max = 3): Pick[] {
  const tg = dailyTargets(ctx.body); const goal = ctx.body.goal;
  const leftK = Math.max(0, tg.kcal - ctx.today.kcal), leftP = Math.max(0, Math.round(tg.protein - ctx.today.p));
  /* un pasto principale: circa un terzo della giornata, senza superare di molto ciò che resta */
  const ideal = Math.max(250, Math.min(tg.kcal * 0.33, leftK || 250));
  const t = ctx.trend && ctx.trend.days >= 2 ? ctx.trend.avg : null;
  const lowFib = !!t && (t.fib ?? 0) < tg.fibre * 0.7, highSat = !!t && (t.sat ?? 0) > tg.satMax, highSalt = !!t && (t.salt ?? 0) > tg.saltMax, lowProt = !!t && t.p < tg.protein * 0.8;
  const wP = (goal === 'massa' ? 40 : goal === 'dimagrire' ? 30 : 20) + (lowProt ? 10 : 0);
  return recipes.map((r): Pick => {
    const m = recipeMacros(r);
    const over = m.kcal / ideal;
    const fit = over > 1 ? clamp(1 - (over - 1) / (goal === 'massa' ? 1.2 : 0.6)) : clamp(goal === 'dimagrire' ? 0.5 + over / 2 : over);
    const prot = leftP > 0 ? clamp(m.p / Math.max(20, Math.min(leftP, tg.protein * 0.35))) : 0.5;
    let score = wP * prot + 30 * fit;
    if (goal === 'dimagrire') score += 15 * clamp((m.p * 4) / Math.max(1, m.kcal) / 0.35);
    score += (lowFib ? 14 : 5) * clamp((m.fib ?? 0) / 8);
    score -= (highSat ? 16 : 7) * clamp((m.sat ?? 0) / tg.satMax);
    score -= (highSalt ? 10 : 3) * clamp((m.salt ?? 0) / 2.5);
    score -= 12 * clamp(((m.sug ?? 0) - 10) / 25);
    const why: Why[] = [];
    if (m.p >= 20 && leftP >= 10) why.push({ id: 'proteine', n: [Math.round(m.p), leftP] });
    if (lowProt && m.p >= 20) why.push({ id: 'proteine-poche', n: [Math.round(t!.p), tg.protein] });
    if (lowFib && (m.fib ?? 0) >= 4) why.push({ id: 'fibre', n: [Math.round(m.fib ?? 0)] });
    if (highSat && (m.sat ?? 0) <= tg.satMax * 0.2) why.push({ id: 'saturi', n: [Math.round(m.sat ?? 0)] });
    if (highSalt && (m.salt ?? 0) <= 1) why.push({ id: 'sale', n: [Math.round((m.salt ?? 0) * 10) / 10] });
    if (goal === 'dimagrire' && m.kcal <= 450 && m.kcal <= leftK) why.push({ id: 'leggero', n: [m.kcal] });
    if (goal === 'massa' && m.kcal >= 450 && m.kcal <= leftK) why.push({ id: 'energia', n: [m.kcal] });
    if (!why.length) why.push({ id: 'kcal', n: [m.kcal, leftK] });
    return { r, m, score, why: why.slice(0, 2) };
  }).sort((a, b) => b.score - a.score || (a.r.id < b.r.id ? -1 : 1)).slice(0, max);
}
