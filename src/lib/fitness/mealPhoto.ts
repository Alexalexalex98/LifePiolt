/** Foto del piatto (modulo PURO): prompt per la lettura esterna, lettura della risposta e abbinamento agli alimenti del database. */
import { searchFoods, type Food } from './nutrition.ts';

export const MEAL_PROMPT = 'Guarda la foto del piatto e riconosci ogni alimento visibile (anche condimenti, salse, pane, bevande). Conta con attenzione ogni singolo prodotto, anche se è dentro una scatola, aperto, parzialmente coperto o in secondo piano; se ci sono più pezzi uguali (per esempio due panini) scrivi una voce sola con i grammi totali e il numero nel nome, come «Big Mac x2». Descrivi ogni voce nel nome con il massimo dettaglio utile (ingredienti visibili, tipo di cottura o preparazione, condimenti e salse, tipo di pane o impasto, formato della porzione), per esempio «Croissant salato con insalata, pomodoro, zucchine e semi misti» invece di «Croissant». Non scambiare un alimento per un altro: il liquido bianco in una ciotola di cereali e’ latte (non yogurt, a meno che sia denso e a cucchiaiate), un liquido scuro in tazza e’ caffe’ o te’, cio’ che sembra panna o salsa va nominato per quello che e’ visto; riconosci prima il piatto nel suo insieme (colazione con cereali, pasta, insalata, panino...) e poi le parti, e scrivi SOLO cio’ che vedi davvero, senza aggiungere alimenti che non si vedono. Il peso del contenitore non conta. Stima i grammi di ciascuno nella porzione mostrata e i suoi valori nutrizionali per quella porzione (non per 100 g), compresi grassi saturi, zuccheri, fibre e sale in grammi. Rispondi SOLO con un elenco JSON del tipo [{"nome":"Riso bianco cotto","grammi":150,"kcal":195,"proteine":4,"carboidrati":42,"grassi":0.5,"grassi_saturi":0.1,"zuccheri":0.1,"fibre":0.4,"sale":0.01}], con nomi comuni in italiano e senza altro testo. Se una voce è un piatto cucinato o composto da più alimenti (pasta condita, frittata, panino, insalata mista, pizza...) aggiungi alla voce anche "ingredienti", cioè gli ingredienti principali da comprare (massimo 6) con i grammi da crudi usati per quella porzione, per esempio "ingredienti":[{"nome":"pasta","grammi":80},{"nome":"passata di pomodoro","grammi":100}]; per gli alimenti semplici non metterlo. Se è un prodotto di una catena, indica la sua porzione standard. Se non vedi cibo rispondi [].';

export type Est = { kcal: number; p: number; c: number; f: number; sat?: number; sug?: number; fib?: number; salt?: number };
/** Un ingrediente di un piatto, pesato da crudo */
export type Part = { name: string; grams: number };
export type Detected = { name: string; grams: number; est?: Est; /** ingredienti visti nel piatto, per scalarli dal frigo */ parts?: Part[] };
/** `source`: 'db' = valori del nostro database, 'ai' = stima dell'AI per quella porzione */
export type Resolved = Detected & { food: Food | null; source?: 'db' | 'ai' };

const num = (v: unknown): number | null => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };
function readEst(x: Record<string, unknown>): Est | undefined {
  const kcal = num(x.kcal ?? x.calorie), p = num(x.proteine ?? x.protein ?? x.p), c = num(x.carboidrati ?? x.carbs ?? x.c), f = num(x.grassi ?? x.fat ?? x.f);
  if (kcal === null || kcal <= 0 || kcal > 4000) return undefined;
  const o = (v: number | null) => (v === null ? {} : { v: Math.round(v * 10) / 10 });
  const opt = (v: unknown) => (v === undefined || v === null || v === '' ? null : num(v));
  const sat = o(opt(x.grassi_saturi ?? x.saturi)).v, sug = o(opt(x.zuccheri ?? x.sugars)).v, fib = o(opt(x.fibre ?? x.fiber)).v, salt = o(opt(x.sale ?? x.salt)).v;
  return { kcal: Math.round(kcal), p: Math.round((p ?? 0) * 10) / 10, c: Math.round((c ?? 0) * 10) / 10, f: Math.round((f ?? 0) * 10) / 10, ...(sat !== undefined ? { sat } : {}), ...(sug !== undefined ? { sug } : {}), ...(fib !== undefined ? { fib } : {}), ...(salt !== undefined ? { salt } : {}) };
}

function readParts(v: unknown): Part[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out: Part[] = [];
  for (const x of v.slice(0, 8) as (Record<string, unknown> | null)[]) {
    const name = String(x?.nome ?? x?.name ?? '').trim().slice(0, 60); const g = num(x?.grammi ?? x?.grams ?? x?.g);
    if (name && g) out.push({ name, grams: Math.min(2000, Math.round(g)) });
  }
  return out.length ? out : undefined;
}

/** Legge la risposta: JSON (anche dentro un blocco di codice) oppure righe «Nome: 120 g». */
export function parseMealReply(text: string): Detected[] {
  const t = (text ?? '').trim();
  if (!t) return [];
  const json = t.match(/\[[\s\S]*\]/);
  if (json) {
    try {
      const arr = JSON.parse(json[0]) as unknown;
      if (Array.isArray(arr)) {
        const out: Detected[] = [];
        for (const x of arr as Record<string, unknown>[]) {
          const name = String(x?.nome ?? x?.name ?? x?.alimento ?? '').trim();
          const g = Number(String(x?.grammi ?? x?.grams ?? x?.g ?? '').replace(',', '.'));
          if (name && Number.isFinite(g) && g > 0) { const est = readEst(x); const parts = readParts(x.ingredienti ?? x.ingredients); out.push({ name, grams: Math.min(2000, Math.round(g)), ...(est ? { est } : {}), ...(parts ? { parts } : {}) }); }
        }
        return out;
      }
    } catch { /* si prova con le righe */ }
  }
  const out: Detected[] = [];
  for (const line of t.split('\n')) {
    const m = line.replace(/^[\s\-*•\d.)]+/, '').match(/^(.{2,60}?)\s*[:\-–(]\s*(?:circa|ca\.?|~)?\s*(\d{1,4}(?:[.,]\d+)?)\s*(?:g|gr|grammi)\b/i);
    if (m) out.push({ name: m[1].trim(), grams: Math.min(2000, Math.round(Number(m[2].replace(',', '.')))) });
  }
  return out;
}

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const words = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
/** Il database vale solo se il nome coincide davvero (tutte le parole del nome rilevato sono nell'alimento): altrimenti meglio la stima dell'AI. */
const solidMatch = (name: string, f: Food) => { const w = words(name); const h = words(f.name + ' ' + (f.tags ?? '')); return w.length > 0 && w.every((x) => h.some((y) => y.startsWith(x) || x.startsWith(y))); };

/** Un prodotto composto («Insalata di radicchio con petto di pollo») vale solo se il nome dice tutto: «petto di pollo» non è quell'insalata. */
const fair = (name: string, f: Food) => { if (!f.id.startsWith('mix-')) return true; const w = words(name); return words(f.name).every((x) => w.some((y) => y.startsWith(x) || x.startsWith(y))); };

/** Alimento ricavato dalla stima dell'AI (valori per 100 g, con id stabile per poterlo ritrovare in diario). */
export function foodFromEstimate(d: Detected): Food | null {
  if (!d.est || d.grams <= 0) return null;
  const k = 100 / d.grams, r1 = (n: number) => Math.round(n * 10) / 10;
  return { id: `ai-${slug(d.name)}-${Math.round(d.est.kcal * k)}`, name: d.name, kcal: Math.round(d.est.kcal * k), p: r1(d.est.p * k), c: r1(d.est.c * k), f: r1(d.est.f * k), portion: d.grams, ...(d.est.sat !== undefined ? { sat: r1(d.est.sat * k) } : {}), ...(d.est.sug !== undefined ? { sug: r1(d.est.sug * k) } : {}), ...(d.est.fib !== undefined ? { fib: r1(d.est.fib * k) } : {}), ...(d.est.salt !== undefined ? { salt: r1(d.est.salt * k) } : {}) };
}

/** Abbina ogni nome all'alimento del database se coincide; altrimenti usa la stima dell'AI; senza niente `food` e' null e sceglie l'utente. */
export function resolveItems(list: Detected[]): Resolved[] {
  return list.map((d) => {
    const hit = searchFoods(d.name, 8).find((f) => solidMatch(d.name, f) && fair(d.name, f));
    if (hit) return { ...d, food: hit, source: 'db' as const };
    const ai = foodFromEstimate(d);
    if (ai) return { ...d, food: ai, source: 'ai' as const };
    const loose = searchFoods(d.name, 8).find((f) => fair(d.name, f)) ?? null;
    return { ...d, food: loose, ...(loose ? { source: 'db' as const } : {}) };
  });
}
