/** Ricerca di una persona dal nome e da quello che ti ricordi (modulo PURO, nessun alias '@/'). Gli indizi si preparano qui, il punteggio lo dà il server guardando solo ciò che ognuno ha scelto di mostrare. */
/** l = come l'hai scritto, w = radice da cercare, near = argomenti vicini (valgono meno) */
export type Clue = { l: string; w: string; near: string[] };

const FOLD: Record<string, string> = { ø: 'o', ß: 's' };
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[øß]/g, (c) => FOLD[c]!).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set(('a ad al allo alla ai agli alle anche ama amava anni aveva che ci con cosa credo da dal dalla dei del della delle detto di dice diceva due e ed era fa faceva fare forse gli ha il in io la lavora le lei li lo lui ma mi molto nel nella non o parlava per piace piaceva piacciono piacevano qualcosa si sono studia su sua sue sui suo suoi tanto ti un una uno va viene vive viveva abita gioca giocava tifa tipo').split(' '));

/** Argomenti vicini: chi ha scritto «animali» può essere la persona dei canguri. */
const TOPICS: string[][] = [
  ['animal', 'cangur', 'cane', 'cani', 'gatt', 'cavall', 'uccell', 'zoo', 'veterinar', 'koala', 'pesci', 'conigl'],
  ['australi', 'cangur', 'koala'],
  ['montagn', 'trekking', 'escursion', 'arrampicat', 'camminat', 'alpinism', 'boulder', 'rifug'],
  ['mare', 'surf', 'nuoto', 'vela', 'immersion', 'spiagg', 'snorkel'],
  ['palestr', 'fitness', 'pesi', 'crossfit', 'allenament', 'bodybuilding', 'calisthenics'],
  ['corsa', 'running', 'maraton', 'triathlon', 'correre'],
  ['yoga', 'pilates', 'meditazion', 'mindfulness', 'benesser'],
  ['calcio', 'futsal', 'calcett', 'tifos', 'juventus', 'milan', 'inter'],
  ['tennis', 'padel', 'ping pong', 'badminton', 'squash'],
  ['sci', 'snowboard', 'neve'],
  ['bici', 'ciclism', 'mountain bike', 'mtb'],
  ['cucin', 'cibo', 'ricett', 'dolci', 'pasticc', 'pizza', 'ristorant', 'vino', 'cuoc'],
  ['music', 'chitarr', 'pianofort', 'concert', 'cantar', 'canto', 'batteria', 'violin', 'rap', 'techno', 'dj'],
  ['ball', 'danza', 'salsa', 'bachata', 'tango', 'hip hop'],
  ['libr', 'lettur', 'legger', 'poesia', 'romanz', 'scrittur', 'fantasy'],
  ['film', 'cinema', 'serie tv', 'netflix', 'anime', 'manga'],
  ['videogioc', 'gaming', 'gamer', 'playstation', 'nintendo', 'xbox'],
  ['viagg', 'backpack', 'aere', 'vacanz'],
  ['art', 'disegn', 'pittur', 'muse', 'fotograf', 'illustraz', 'ceramic'],
  ['programmaz', 'informatic', 'tecnolog', 'computer', 'intelligenza artificial', 'startup', 'robot'],
  ['auto', 'motor', 'formula 1', 'moto'],
  ['giardin', 'piante', 'fiori', 'orto', 'natur', 'boschi'],
  ['moda', 'vestit', 'sneaker', 'trucco', 'makeup'],
];

/** «canguri» e «canguro» → «cangur»; «giochi» → «gioc». Le parole corte restano intere. */
export function stem(word: string): string {
  if (word.length < 5) return word;
  const s = word.replace(/[aeiou]{1,2}$/, '').replace(/([cg])h$/, '$1');
  return s.length >= 4 ? s : word;
}
const near = (w: string): string[] => [...new Set(TOPICS.filter((t) => t.some((x) => x.startsWith(w) || w.startsWith(x))).flat())].filter((x) => x !== w);

/** «le piacciono i canguri, vive a Lugano» → due indizi: canguri, lugano. */
export function parseClues(text: string): Clue[] {
  const out: Clue[] = [];
  for (const part of text.split(/[,;.\n]+|\s+e\s+/i)) {
    const words = norm(part).split(' ').filter((w) => w.length >= 3 && !STOP.has(w));
    if (!words.length) continue;
    const main = [...words].sort((a, b) => b.length - a.length)[0]!; const w = stem(main);
    if (out.some((c) => c.w === w)) continue;
    out.push({ l: words.join(' ').slice(0, 40), w, near: [...new Set([...words.filter((x) => x !== main).map(stem), ...near(w)])].slice(0, 12) });
  }
  return out.slice(0, 6);
}

/** Perché compare questa persona: «Corrisponde: canguri, lugano · 2 contatti in comune». */
export function whyText(c: { matched?: string[]; near?: string[]; common?: number }): string {
  const n = c.common ?? 0;
  return [c.matched?.length ? `Corrisponde: ${c.matched.join(', ')}` : '', c.near?.length ? `Ci va vicino: ${c.near.join(', ')}` : '', n ? `${n} ${n === 1 ? 'contatto' : 'contatti'} in comune` : ''].filter(Boolean).join(' · ');
}

/** Il primo saluto: 1-300 caratteri, senza link (le stesse regole le applica il server). */
export function helloProblem(t: string): string | null {
  const s = t.trim();
  if (!s) return 'Scrivi un saluto';
  if (s.length > 300) return 'Al massimo 300 caratteri';
  if (/(https?:|www\.|[a-z0-9-]+\.(com|net|org|io|it|ch|me|app|ru|xyz|info|link)(?![a-z0-9_]))/i.test(s)) return 'Nel primo saluto non si possono mettere link';
  return null;
}
