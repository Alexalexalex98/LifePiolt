/** Piano alimentare da un PDF del nutrizionista (modulo PURO): prompt per l'AI e lettura della risposta. Il resto lo fa lo stesso lettore dei piani di Theia. */
export const PLAN_PDF_PROMPT = (text: string): string => `Questo e' il testo di un piano alimentare scritto da un nutrizionista. Trascrivilo FEDELMENTE in JSON, senza inventare niente e senza giudicarlo: tutti i pasti (colazione, spuntino, pranzo, merenda, cena), tutti gli alimenti e le quantita' in grammi. Se una quantita' e' in cucchiai, pezzi o porzioni convertila in grammi con valori normali. Se il piano ha opzioni alternative per lo stesso pasto (opzione A, B, C) o piu' settimane, distribuiscile sui 7 giorni in modo che ogni giorno abbia un'opzione diversa, partendo dalla prima. Se il piano non distingue i giorni, usa gli stessi pasti ripetuti variando le opzioni. Per ogni ingrediente dai anche i valori per 100 g (kcal, proteine, carboidrati, grassi). Rispondi SOLO con righe di testo in questo formato, niente altro, una riga per ogni pasto:\nTITOLO|nome del piano\nKCAL|calorie al giorno se indicate\nNOTE|indicazioni generali del nutrizionista in 1-2 frasi (acqua, cotture, cibi da limitare)\ng|tipo di pasto|nome del piatto|ingrediente;grammi;kcal per 100 g;proteine per 100 g;carboidrati per 100 g;grassi per 100 g|altro ingrediente;...\ncon g da 0 (lunedi') a 6 (domenica) e tipo di pasto uno tra colazione, spuntino, pranzo, merenda, cena. Esempio:\n0|pranzo|Riso con pollo|riso integrale;80;350;8;74;3|petto di pollo;150;110;23;0;1\nQuando hai scritto l'ultimo pasto dell'ultimo giorno, chiudi con una riga che dice solo FINE.\n\nTESTO DEL PIANO:\n${text.slice(0, 14000)}`;

const n = (s?: string): number | undefined => { const v = parseFloat((s ?? '').replace(',', '.').replace(/[^\d.]/g, '')); return Number.isFinite(v) ? v : undefined; };
/** Le righe della risposta: un pasto per riga. Una riga rovinata o tagliata si perde da sola, senza far perdere tutto il piano. */
function parseLines(reply: string): unknown | null {
  const days = new Map<number, unknown[]>(); const meta: Record<string, unknown> = {};
  for (const raw of reply.split('\n')) {
    const c = raw.replace(/^[\s`*-]+/, '').split('|').map((x) => x.trim());
    const k = c[0]!.toLowerCase();
    if (k === 'titolo') meta.titolo = c[1]; else if (k === 'kcal') meta.kcal = n(c[1]); else if (k === 'note') meta.note = c.slice(1).join(' ').trim();
    if (!/^[0-6]$/.test(k) || c.length < 4) continue;
    const i = c.slice(3).map((x) => x.split(';').map((y) => y.trim())).filter((x) => x[0] && n(x[1]) != null).map((x) => ({ n: x[0], g: n(x[1]), k: n(x[2]), p: n(x[3]), c: n(x[4]), f: n(x[5]) }));
    if (i.length) days.set(+k, [...(days.get(+k) ?? []), { s: c[1]!.toLowerCase(), n: c[2], i }]);
  }
  return days.size ? { ...meta, giorni: [...days].map(([g, pasti]) => ({ g, pasti })) } : null;
}
/** Il piano nella risposta: a righe oppure, se l'AI risponde così, in JSON (anche dentro un blocco di codice). */
export function parsePlanReply(reply: string): unknown | null {
  const m = /\{[\s\S]*\}/.exec(reply ?? '');
  if (m) { try { return JSON.parse(m[0]); } catch { /* si prova a righe */ } }
  return parseLines(reply ?? '');
}

/** Le righe buone di una risposta. Senza la riga FINE la risposta e' stata tagliata: l'ultima riga non e' affidabile e si riscrive. */
export function planRows(reply: string): { rows: string[]; done: boolean } {
  const all = reply.split('\n').map((x) => x.replace(/^[\s`*-]+/, '').trim());
  const rows = all.filter((x) => /^(titolo|kcal|note|[0-6])\s*\|/i.test(x));
  const done = all.some((x) => /^fine\W*$/i.test(x));
  return { rows: done ? rows : rows.slice(0, -1), done };
}
const GIORNI = ["lunedi'", "martedi'", "mercoledi'", "giovedi'", "venerdi'", 'sabato', 'domenica'];
/** Il testo diviso per giorno, se il piano ha i giorni della settimana come titoli. Vuoto se non si capisce (per esempio una tabella con i giorni in riga). */
export function splitPlanDays(text: string): { d: number; text: string }[] {
  const t = text.normalize('NFC');
  /* certi PDF staccano le lettere: «L u n e d ì» */
  const at = ['luned', 'marted', 'mercoled', 'gioved', 'venerd', 'sabato', 'domenica'].map((g, d) => ({ d, i: t.search(new RegExp(`\\b${[...g].join(' ?')}`, 'i')) })).filter((x) => x.i >= 0).sort((x, y) => x.i - y.i);
  if (at.length < 2 || at.some((x, k) => k > 0 && x.d < at[k - 1]!.d)) return [];
  const out = at.map((x, k) => ({ d: x.d, text: t.slice(x.i, at[k + 1]?.i ?? t.length).trim() }));
  return out.some((x) => x.text.length < 40) ? [] : out;
}
const onlyDay = (rows: string[], d: number) => rows.filter((x) => /^[0-6]/.test(x)).map((x) => `${d}${x.slice(1)}`);
/** Un piano lungo non sta in una risposta sola: si legge un giorno alla volta, cosi' nessun giorno si perde. `ask` manda la richiesta e torna la risposta. */
export async function readWholePlan(text: string, ask: (p: string) => Promise<string>): Promise<string> {
  const parts = splitPlanDays(text);
  if (parts.length) {
    const head = text.normalize('NFC').slice(0, Math.max(0, text.normalize('NFC').indexOf(parts[0]!.text))).slice(0, 1200);
    const got = await Promise.all(parts.map(async (x, k) => {
      const a = planRows(await ask(PLAN_PDF_PROMPT(`${k ? '' : `${head}\n`}${x.text}`) + `\n\nQui c'e' UN SOLO giorno (${GIORNI[x.d]}): scrivi ${x.d} all'inizio di ogni riga e non inventare altri giorni.`));
      return [...(k ? [] : a.rows.filter((r) => !/^[0-6]/.test(r))), ...onlyDay(a.rows, x.d)];
    }));
    return got.flat().join('\n');
  }
  const prompt = PLAN_PDF_PROMPT(text);
  const first = await ask(prompt); const r = planRows(first);
  const seen = r.rows.filter((x) => /^[0-6]/.test(x)).map((x) => +x[0]!);
  if (r.done || !seen.length) return first;
  /* l'ultimo giorno iniziato puo' essere incompleto: si riscrive tutto */
  const from = Math.max(...seen);
  const rest = await Promise.all(GIORNI.slice(from).map(async (g, k) => planRows(await ask(`${prompt}\n\nIMPORTANTE: trascrivi SOLO il giorno ${from + k} (${g}), con tutti i suoi pasti, e nessun altro giorno. Se nel testo quel giorno non c'e' scrivi solo FINE.`)).rows.filter((x) => x.startsWith(String(from + k)))));
  return [...r.rows.filter((x) => !/^[0-6]/.test(x) || +x[0]! < from), ...rest.flat()].join('\n');
}

/** Il testo del PDF sembra un piano alimentare? (parole tipiche: pasti, grammi, nutrizionista) */
export function looksLikeDietPlan(text: string): boolean {
  const t = text.toLowerCase();
  const hits = ['colazione', 'pranzo', 'cena', 'spuntino', 'merenda', 'nutrizionista', 'dietista', 'piano alimentare', 'dieta', 'grammi', ' gr', ' g ', 'kcal'].filter((w) => t.includes(w)).length;
  return hits >= 4;
}
/** La richiesta dell'utente parla del piano del nutrizionista? */
export const NUTRITIONIST_TALK = /\b(nutrizionist\w*|dietist\w*|dietolog\w*|piano alimentare|la mia dieta|dieta)\b/i;
