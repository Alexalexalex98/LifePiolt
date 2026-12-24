/** Alimenti della spesa (modulo PURO): riconosce l'ingrediente scritto su uno scontrino e dice quali alimenti del database sono «lo stesso» (crudo e cotto, varietà). */
import { FOOD, FOODS, type Food } from './nutrition.ts';

/**
 * Nomi della spesa che il solo confronto di parole sbaglia: marche, abbreviazioni da scontrino e plurali. La spesa è cruda, non cucinata.
 * Vince la prima regola che va bene. `null` = si tiene in frigo ma non si collega a nessun alimento.
 */
const RULES: [RegExp, string | null][] = [
  [/\b(kinder|happy hippo|duplo|riegel|twix|snickers|kitkat|ovomaltine riegel)\b/, 'snack-al-cioccolato'],
  [/\bchoco\w* (peanut|erdnuss)|\bpeanut choco/, 'snack-al-cioccolato'],
  [/\btortilla chips\b|\bnachos\b/, 'tortilla-chips'],
  [/\bchips\b.*\bpap(ri|ri[ck]a)?\b/, 'patatine-paprika'],
  [/\bchips\b|\bpatatine\b(?!.*(surgel|forno))/, 'patatine-in-sacchetto'],
  [/\bphiladelphia\b/, 'philadelphia'],
  [/^pasta (sfoglia|frolla|brise\w*|per pizza|pizza)\b/, null],
  [/^latte\b.*\b(drink|parz\w*)\b/, 'latte-parzialmente-scremato'],
  [/^latte\b(?!.*(cocco|soia|avena|mandorl|riso|capra|condens|polver|screm|lattos|macchiat|cioccol))/, 'latte-intero'],
  [/\buov[ao]\b(?!.*(sod|quaglia|pasqua|salmon|kinder|cioccol))/, 'uovo-di-gallina-intero'],
  [/\b(affettat\w*|smok\w*|affumicat\w*)\b.*\bpollo\b|\bpollo\b.*\b(affettat\w*|smok\w*|affumicat\w*)\b/, 'affettato-di-pollo'],
  [/\bpetto\b.*\bpollo\b(?!.*(impan|cott|piastra|less))|\bpouletbrust\b/, 'petto-di-pollo-crudo'],
  [/\b(hot ?dogs?|wurstel|wienerli)\b/, 'wurstel'],
  [/\b(passata|polpa di pomodoro|pelati)\b/, 'passata-di-pomodoro'],
  [/\bpomodor\w*\b.*\b(cherry|ciliegin\w*|datterin\w*|dat)\b|\b(pomodorini|datterini)\b/, 'pomodori-ciliegino'],
  [/\b(pasta|spaghetti|penne|fusilli|rigatoni|farfalle|maccheroni|linguine|tagliatelle)\b.*\bintegral\w*\b/, 'pasta-integrale-cruda'],
  [/\b(pasta|spaghetti|penne|fusilli|rigatoni|farfalle|maccheroni|linguine)\b(?!.*(uovo|cott|sfoglia|frolla|brise|pizza|sugo|pomodoro|pesto|tonno))/, 'pasta-di-semola-cruda'],
  [/\briso\b(?!.*(latte|gallett|soffiat|farina|integral|venere|rosso|basmati|insalata|bevanda|bollit|cott))/, 'riso-bianco-crudo'],
  [/^cipoll[ae]\b(?!.*(ross|tropea|caramell))/, 'cipolla'],
  [/\btortillas?\b(?!.*(mais|patat))|\bwraps?\b/, 'tortilla-di-grano'],
  [/\b(pane|toast)\b.*\b(toast|cassetta)\b|\bpancarre\b|\btoast ?brot\b/, 'pane'],
  [/^cetri\w{0,4}\b(?!ol\w*in)(?!.*(aceto|vasetto))/, 'cetrioli'],
];
const STOP = new Set(['di', 'da', 'del', 'della', 'dei', 'delle', 'al', 'alla', 'ai', 'per', 'con', 'in', 'il', 'la', 'lo', 'le', 'gli', 'un', 'una', 'bio', 'conf', 'kg', 'gr', 'ml', 'cl', 'lt', 'pz', 'prix', 'garantie', 'ips']);
const clean = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\b\w*\d\w*\b/g, ' ').replace(/\s+/g, ' ').trim();
const stem = (w: string) => (w.length > 3 ? w.replace(/[aeio]$/, '').replace(/h$/, '') : w);
export const wordsOf = (s: string) => clean(s).split(' ').filter((w) => w.length >= 3 && !STOP.has(w)).map(stem);

/** I piatti pronti e le ricette non sono cose che si mettono in frigo dallo scontrino («zucchine» non è «frittata di zucchine»). */
const SHOPPABLE = FOODS.filter((f) => !f.recipe && !/^(ric|mix)-/.test(f.id)).map((f) => ({ f, name: wordsOf(f.name), tags: wordsOf(f.tags ?? '') }));

/** L'alimento comprato, o nulla se non c'è un riscontro serio: meglio non collegare che collegare a un alimento sbagliato. */
export function matchGrocery(name: string): Food | undefined {
  const q = clean(name);
  if (q.length < 3) return undefined;
  for (const [re, id] of RULES) if (re.test(q)) return id ? FOOD(id) : undefined;
  const words = wordsOf(name);
  const head = words[0];
  if (!head) return undefined;
  const same = (a: string, w: string) => a === w || (w.length >= 5 && a.startsWith(w));
  let best: { f: Food; score: number } | undefined;
  for (const x of SHOPPABLE) {
    /* la prima parola dice cos'è il prodotto: deve essere anche la prima del nome (o una parola collegata) */
    const first = !!x.name[0] && same(x.name[0], head);
    if (!first && !x.tags.some((t) => t === head)) continue;
    const hits = words.filter((w) => x.name.some((a) => same(a, w)) || x.tags.includes(w)).length;
    const score = hits * 10 + (first ? 4 : 0) - Math.max(0, x.name.length - hits);
    if (!best || score > best.score) best = { f: x.f, score };
  }
  return best?.f;
}

/** Gruppi di alimenti intercambiabili in cucina. `raw` = peso da crudo; `yield` = quanti grammi cotti escono da 1 g crudo. */
const KIN: { ids: string[]; raw?: string[]; yield?: number }[] = [
  { ids: ['uova', 'uova-sode', 'uovo-di-gallina-intero', 'uovo-alla-coque', 'uovo-fritto', 'uova-strapazzate', 'uova-in-camicia'] },
  { ids: ['pollo', 'petto-di-pollo-crudo', 'petto-di-pollo-alla-piastra', 'petto-di-pollo-lesso', 'straccetti-di-pollo'], raw: ['petto-di-pollo-crudo'], yield: 0.75 },
  { ids: ['pasta', 'pasta-di-semola-cruda', 'pasta-di-semola-cotta', 'spaghetti-cotti', 'penne-cotte', 'fusilli-cotti', 'pasta-integrale-cruda', 'pasta-integrale-cotta'], raw: ['pasta-di-semola-cruda', 'pasta-integrale-cruda'], yield: 2.3 },
  { ids: ['riso', 'riso-bianco-crudo', 'riso-bianco-bollito', 'riso-integrale-crudo', 'riso-integrale-bollito', 'riso-basmati-cotto'], raw: ['riso-bianco-crudo', 'riso-integrale-crudo'], yield: 2.5 },
  { ids: ['pomodori-da-insalata', 'pomodori-ciliegino'] },
  { ids: ['pane', 'pane-bianco', 'pane-integrale', 'pane-tostato', 'pane-in-cassetta', 'pane-casereccio'] },
  { ids: ['mozzarella', 'mozzarella-di-vacca'] },
  { ids: ['latte', 'latte-intero', 'latte-parzialmente-scremato', 'latte-scremato', 'latte-senza-lattosio'] },
  { ids: ['insalata', 'insalata-mista', 'lattuga', 'lattuga-romana'] },
  { ids: ['zucchine', 'zucchine-grigliate'] },
  { ids: ['carote-crude', 'carote-lessate'] },
  { ids: ['tortilla-di-grano', 'wrap-integrale', 'piadina-romagnola', 'piadina-integrale', 'piadina-confezionata'] },
  { ids: ['philadelphia', 'formaggio-spalmabile', 'formaggio-spalmabile-light'] },
  { ids: ['tonno', 'tonno-al-naturale', 'tonno-sott-olio-sgocciolato', 'tonno-in-scatola-con-olio-d-oliva', 'tonno-in-scatolette-multipack'] },
  { ids: ['yogurt', 'yogurt-greco-0', 'yogurt-greco-intero'] },
  { ids: ['patate', 'patate-crude', 'patate-lesse', 'patate-al-forno'] },
  { ids: ['cipolla', 'cipolla-rossa-di-tropea'] },
  { ids: ['passata-di-pomodoro', 'passata-di-pomodoro-in-bottiglia', 'polpa-di-pomodoro', 'pomodori-pelati'] },
];
const KIN_OF = new Map(KIN.flatMap((k) => k.ids.map((id) => [id, k] as const)));

const AS = new Map<string, string>();
/** Un ingrediente creato dall'AI per un piano («ai-passata-di-pomodoro») è lo stesso che sta in frigo con il suo nome del database. */
export function groceryId(id: string): string {
  if (!id.startsWith('ai-')) return id;
  const known = AS.get(id);
  if (known) return known;
  const name = id.slice(3).replace(/-/g, ' ');
  const r = / (con|e) /.test(name) ? id : matchGrocery(name)?.id ?? id;
  AS.set(id, r);
  return r;
}
/** Quanti grammi di `want` si ricavano da 1 g di `have`; 0 se non sono lo stesso alimento. */
export function kinFactor(have: string, want: string): number {
  if (have === want) return 1;
  const k = KIN_OF.get(have);
  if (!k || !k.ids.includes(want)) return 0;
  const a = !!k.raw?.includes(have), b = !!k.raw?.includes(want);
  return a === b ? 1 : a ? k.yield ?? 1 : 1 / (k.yield ?? 1);
}

/** Quanti grammi cotti escono da 1 g di questo alimento; 1 se non è un alimento che cambia peso in cottura. */
export const cookedYield = (id: string): number => { const k = KIN_OF.get(id); return k?.raw?.includes(id) ? k.yield ?? 1 : 1; };
