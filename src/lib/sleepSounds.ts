import type { AudioSource } from 'expo-audio';

import { MANIFEST } from './soundsManifest';

/**
 * I suoni per dormire e concentrarsi: i file stanno in assets/sounds (nome `gruppo__titolo.mp3`) e si registrano con `npm run sounds:build`.
 * Funzionano anche offline. Vedi assets/sounds/LEGGIMI.md per come aggiungerne e per le licenze.
 */
export type SoundGroup = 'natura' | 'rumori' | 'musica' | 'meditazione' | 'focus';
export type Sound = { id: string; label: string; group: SoundGroup; src: AudioSource };
/** Nomi in italiano dei suoni (il file ha il titolo originale in inglese). Se manca, resta il titolo del file. */
const NAMES: Record<string, string> = {
  'focus__relax-beat': 'Ritmo rilassato',
  'meditazione__deep-meditation': 'Meditazione profonda',
  'meditazione__meditation-05': 'Meditazione lenta',
  'meditazione__meditation-sitar': 'Sitar',
  'meditazione__meditation': 'Meditazione',
  'meditazione__nature-meditation': 'Meditazione nella natura',
  'meditazione__nature-yoga': 'Yoga nella natura',
  'meditazione__pilates-and-yoga': 'Pilates e yoga',
  'meditazione__relaxation-meditation': 'Rilassamento',
  'meditazione__smooth-meditation': 'Meditazione dolce',
  'meditazione__yoga-music-04': 'Yoga calmo',
  'meditazione__yoga-music-05': 'Yoga leggero',
  'meditazione__yoga-tune': 'Melodia yoga',
  'musica__ambient': 'Atmosfera',
  'musica__chillax': 'Relax',
  'musica__feedback-dreams': 'Sogni',
  'musica__finding-myself': 'Ritrovarsi',
  'musica__forest-mist-whispers': 'Nebbia nel bosco',
  'musica__forest-walk': 'Passeggiata nel bosco',
  'musica__harp-relax': 'Arpa',
  'musica__nap-time': 'Pisolino',
  'musica__opalescent': 'Luce soffusa',
  'musica__pondering': 'Pensieri',
  'musica__relaxation-05': 'Relax lento',
  'musica__relaxation-07': 'Relax profondo',
  'musica__relaxation-2': 'Relax dolce',
  'musica__rest-now': 'Riposo',
  'musica__sonor-07': 'Onde sonore',
  'musica__spirit-in-the-woods-2': 'Spirito del bosco 2',
  'musica__spirit-in-the-woods': 'Spirito del bosco',
  'musica__transcending': 'Oltre',
  'musica__valley-sunset': 'Tramonto nella valle',
  'musica__vastness': 'Spazio aperto',
  'musica__zanarkand-forest': 'Foresta incantata',
  'natura__birds-in-forest-loop': 'Uccellini nel bosco',
  'natura__campfire-burning-crackles': 'Falò',
  'natura__campfire-crackles': 'Fuoco che scoppietta',
  'natura__crickets-at-night-in-nature': 'Grilli di notte',
  'natura__european-spring-forest-ambience': 'Bosco in primavera',
  'natura__forest-ambience-loop': 'Foresta',
  'natura__forest-at-night': 'Bosco di notte',
  'natura__morning-birds': 'Uccellini al mattino',
  'natura__pond-ambience-with-crickets': 'Stagno con i grilli',
  'natura__quiet-forest-ambience': 'Bosco silenzioso',
  'natura__summer-crickets-loop': "Grilli d'estate",
  'natura__summer-night-crickets': "Notte d'estate",
  'natura__summer-night-in-the-forest': "Notte d'estate nel bosco",
};
export const SOUNDS: Sound[] = MANIFEST.map((s) => ({ ...s, label: NAMES[s.id] ?? s.label }));
export const GROUP_LABEL: Record<SoundGroup, string> = { natura: 'Natura', rumori: 'Rumori', musica: 'Musica', meditazione: 'Meditazione', focus: 'Focus' };
export const soundById = (id: string) => SOUNDS.find((s) => s.id === id);
