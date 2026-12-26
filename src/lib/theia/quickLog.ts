/**
 * Frasi con cui racconti una cosa già successa («ho speso 25 franchi al supermercato», «ho dormito 6 ore»): si segnano da sole (modulo PURO).
 * null = la frase dice altro (una domanda, un dato incompleto): si prosegue con la via normale, senza inventare.
 */
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
const QUESTION = /\?\s*$|^(quant|come |quando |perche |cosa |che |dove |se )/;

const CUR: [RegExp, string][] = [[/^(franchi|franco|fr\.?|chf)$/, 'CHF'], [/^(euro|eur|€)$/, 'EUR'], [/^(dollari|dollaro|usd|\$)$/, 'USD']];
export type Spent = { amount: number; currency?: string; label: string };
export function parseSpent(text: string): Spent | null {
  const n = norm(text).replace(/[.!]+$/, '');
  if (QUESTION.test(n)) return null;
  const m = /^(?:oggi |stamattina |stasera |adesso |ora )?(?:ho |abbiamo )?(?:speso|pagato|segna(?:mi)? (?:una )?spesa di|registra (?:una )?spesa di|aggiungi (?:una )?spesa di) (?:circa )?(\d+(?:[.,]\d{1,2})?) ?(franchi|franco|fr\.?|chf|euro|eur|€|dollari|dollaro|usd|\$)?(?= |$)(.*)$/.exec(n);
  if (!m) return null;
  const amount = Number(m[1]!.replace(',', '.'));
  if (!(amount > 0) || amount > 1_000_000) return null;
  const rest = m[3]!.trim();
  /* «ho pagato 3 bollette», «ho speso 2 ore»: il numero non è una cifra di denaro */
  if (!m[2] && rest && !/^(al|allo|alla|ai|agli|alle|all'|da|dal|dalla|di|in|per|nel|nella|a) ?/.test(rest)) return null;
  const what = rest.replace(/^(?:al|allo|alla|ai|agli|alle|all'|dal|dallo|dalla|dall'|da|di|in|per|nel|nella|a)\s*/, '').replace(/^(?:il|lo|la|i|gli|le|l'|un|una|uno)\s*(?=\S)/, (x) => (/['\s]$/.test(x) ? '' : x)).replace(/\b(oggi|stamattina|stasera)\b/g, '').trim();
  if (/\b(ieri|domani|settimana|mese scorso)\b/.test(what)) return null; // un altro giorno: si fa dalla pagina, con la data giusta
  const label = what ? what[0]!.toUpperCase() + what.slice(1, 60) : 'Spesa';
  return { amount, ...(m[2] ? { currency: CUR.find(([re]) => re.test(m[2]!))?.[1] } : {}), label };
}

const W: Record<string, number> = { quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, tre: 3, due: 2 };
/** Ore dormite stanotte. «Ieri» no: la notte sarebbe un'altra. */
export function parseSlept(text: string): number | null {
  const n = norm(text).replace(/[.!]+$/, '');
  if (QUESTION.test(n) || /\bieri\b(?! sera| notte)/.test(n)) return null;
  const m = /^(?:oggi |stanotte |questa notte )?(?:ho dormito|segna che ho dormito|dormito) (?:solo |circa |quasi |appena )?(\d{1,2}(?:[.,]\d)?|due|tre|quattro|cinque|sei|sette|otto|nove|dieci) or[ea]( e mezz[ao])?(?: stanotte| questa notte)?$/.exec(n);
  if (!m) return null;
  const h = (W[m[1]!] ?? Number(m[1]!.replace(',', '.'))) + (m[2] ? 0.5 : 0);
  return h > 0 && h <= 16 ? h : null;
}

/** «quante calorie ha una banana?»: il nome dell'alimento. */
export function parseFoodKcal(text: string): string | null {
  const m = /\b(?:quante|che) (?:calorie|kcal) (?:ha|hanno|ci sono in|contiene|contengono|c'e in) (?:un |una |uno |un' ?|il |lo |la |l' ?|i |gli |le |100 g(?:rammi)? di )?([a-z' ]{3,40})\??$/.exec(norm(text));
  return m ? m[1]!.trim() : null;
}
