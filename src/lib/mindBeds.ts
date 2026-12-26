import type { Cat } from './mindExercisesMore.ts';
import { ambientDb, gainFromDb, topicOf, type MixContext, type MixKind } from './mixLevels.ts';

/**
 * Il sottofondo degli esercizi: ogni esercizio ha la sua musica, mai il silenzio. Modulo PURO (il suono parte in soundBed.ts).
 * `lufs` è il volume misurato del brano: serve a farli sentire tutti alla stessa altezza. `from`/`to` (secondi) saltano i tratti muti
 * all'inizio e alla fine, così quando il brano ricomincia non resta un buco.
 */
export type Track = { lufs: number; from: number; to: number };
export const TRACKS = {
  'meditazione__relaxation-meditation': { lufs: -15.7, from: 0, to: 96 },
  'meditazione__smooth-meditation': { lufs: -20.5, from: 0, to: 149 },
  'meditazione__yoga-tune': { lufs: -15.9, from: 0, to: 93 },
  'meditazione__pilates-and-yoga': { lufs: -15.7, from: 0, to: 93 },
  'musica__ambient': { lufs: -15.1, from: 0, to: 107 },
  'musica__rest-now': { lufs: -17.8, from: 10, to: 149 },
  'musica__relaxation-07': { lufs: -17.9, from: 0, to: 138 },
  'musica__relaxation-05': { lufs: -13.6, from: 0, to: 111 },
  'musica__relaxation-2': { lufs: -16.8, from: 0, to: 104 },
  'musica__nap-time': { lufs: -17.2, from: 0, to: 98 },
  'musica__pondering': { lufs: -15.9, from: 0, to: 94 },
  'musica__harp-relax': { lufs: -23.6, from: 1, to: 115 },
  'natura__birds-in-forest-loop': { lufs: -19.9, from: 0, to: 54 },
  'natura__morning-birds': { lufs: -22.4, from: 0, to: 59 },
  'natura__forest-at-night': { lufs: -25.8, from: 0, to: 46 },
  'natura__summer-night-in-the-forest': { lufs: -28.2, from: 0, to: 59 },
} satisfies Record<string, Track>;
export type TrackId = keyof typeof TRACKS;

/** La musica di ogni esercizio, e per alcuni un po' di natura sopra. */
export const BEDS: Record<string, [music: TrackId, nature?: TrackId]> = {
  'm1-respiro': ['meditazione__relaxation-meditation'], 'm2-corpo': ['musica__relaxation-07'], 'm3-suoni': ['meditazione__smooth-meditation', 'natura__birds-in-forest-loop'],
  'm4-cammino': ['musica__pondering', 'natura__morning-birds'], 'm5-spazio3': ['musica__ambient'], 'm6-mangiare': ['musica__relaxation-2'], 'm7-corpo15': ['musica__relaxation-07'], 'm8-quadrato': ['meditazione__smooth-meditation'], 'm9-mattino': ['meditazione__yoga-tune', 'natura__morning-birds'],
  'a1-sei': ['musica__relaxation-05'], 'a2-sospiro': ['musica__relaxation-2'], 'a3-54321': ['musica__ambient'], 'a4-onda': ['meditazione__smooth-meditation'], 'a5-pmr': ['musica__relaxation-07'],
  'a6-preoccupazioni': ['musica__pondering'], 'a7-pensiero': ['meditazione__pilates-and-yoga'], 'a8-rabbia': ['musica__relaxation-05'], 'a9-foglie': ['musica__harp-relax', 'natura__birds-in-forest-loop'], 'a10-panico': ['musica__rest-now'],
  's1-winddown': ['musica__nap-time'], 's2-pmr': ['musica__relaxation-07'], 's3-corpo': ['musica__relaxation-07'], 's4-svuotare': ['musica__relaxation-2'], 's5-letto': ['musica__rest-now'], 's6-sos': ['meditazione__smooth-meditation'],
  's7-regole': ['musica__nap-time'], 's8-bosco': ['musica__harp-relax', 'natura__summer-night-in-the-forest'],
  'l1-micro': ['meditazione__yoga-tune'], 'l2-reset': ['musica__relaxation-2'], 'l3-chiudere': ['musica__relaxation-05'], 'l4-camminata': ['meditazione__pilates-and-yoga', 'natura__birds-in-forest-loop'], 'l5-spalle': ['musica__ambient'],
  'g1-pausa-compassione': ['meditazione__relaxation-meditation'], 'g2-amorevole': ['musica__harp-relax'], 'g3-tre-cose': ['musica__nap-time'], 'g4-lettera': ['musica__relaxation-2'],
  'f1-attenzione': ['musica__relaxation-07'], 'f2-una-cosa': ['musica__pondering'], 'f3-aperta': ['musica__ambient'],
  's9-auguri': ['musica__rest-now'], 's10-fiume': ['meditazione__relaxation-meditation', 'natura__summer-night-in-the-forest'], 'm10-risveglio': ['meditazione__relaxation-meditation', 'natura__morning-birds'], 'a11-critico': ['musica__relaxation-05'], 'a12-posto': ['musica__relaxation-2'],
  'l6-discussione': ['meditazione__smooth-meditation'], 'l7-viso': ['musica__relaxation-07'], 'm11-riposo': ['musica__nap-time', 'natura__birds-in-forest-loop'], 'f4-quadrato': ['meditazione__pilates-and-yoga'],
};
/** Volume misurato delle voci registrate. */
export const VOICE_LUFS = -19;
/** Tra una frase e l'altra la musica sale di questi dB, e riscende quando la voce riparte. */
export const SWELL_DB = 8;
/** A parità di volume misurato la musica, che è continua, si sente meno della voce: misurato sui mix, si recupera con 3 dB. */
const MUSIC_LIFT = 3;

/** Gli esercizi della biblioteca («Ascolta») prendono la musica dalla loro categoria. */
export const CAT_BEDS: Record<Cat, { bed: [music: TrackId, nature?: TrackId]; kind: MixKind }> = {
  respiro: { bed: ['musica__relaxation-05'], kind: 'respiro' }, corpo: { bed: ['musica__relaxation-07'], kind: 'corpo' }, mente: { bed: ['meditazione__smooth-meditation'], kind: 'mente' },
  sonno: { bed: ['musica__rest-now'], kind: 'sonno' }, stress: { bed: ['musica__relaxation-2'], kind: 'lavoro' }, ansia: { bed: ['musica__ambient'], kind: 'mente' },
  emozioni: { bed: ['meditazione__relaxation-meditation'], kind: 'cuore' }, gratitudine: { bed: ['musica__harp-relax'], kind: 'cuore' }, focus: { bed: ['musica__pondering'], kind: 'focus' },
  movimento: { bed: ['meditazione__yoga-tune', 'natura__morning-birds'], kind: 'corpo' }, relazioni: { bed: ['musica__nap-time'], kind: 'cuore' },
};

export type Layer = { id: TrackId; under: number; between: number; from: number; to: number };
/** I suoni di un esercizio con il volume (0-1) sotto la voce e tra una frase e l'altra. */
export function bedFor(s: { id: string; title?: string; kind: MixKind }): Layer[] {
  const c: MixContext = { kind: s.kind, topic: topicOf(s.id, s.title) };
  return layers(BEDS[s.id] ?? ['meditazione__relaxation-meditation'], c);
}
export const bedForCat = (cat: Cat): Layer[] => layers(CAT_BEDS[cat].bed, { kind: CAT_BEDS[cat].kind, topic: cat === 'ansia' ? 'ansia' : cat === 'stress' ? 'stress' : undefined });
function layers([music, nature]: [music: TrackId, nature?: TrackId], c: MixContext): Layer[] {
  const vol = (id: TrackId, db: number) => Math.min(1, gainFromDb(VOICE_LUFS + db + MUSIC_LIFT - TRACKS[id].lufs));
  const layer = (id: TrackId, less: number): Layer => ({ id, under: vol(id, ambientDb(c) - less), between: vol(id, ambientDb(c) + SWELL_DB - less), from: TRACKS[id].from, to: TRACKS[id].to });
  return [layer(music, 0), ...(nature ? [layer(nature, 5)] : [])];
}
