import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { checksum } from '@/db/checksum';
import { Platform } from 'react-native';

import { aiTts } from '@/lib/aiServer';
import { guideClip } from './guide';
import { useApp } from '@/store/app';
import { useVoicePrefs } from '@/store/voicePrefs';
import { bytesToBase64 } from '@/lib/readUri';
import { base64ToBytes, pcmRate, pcmToWav } from './voiceText';

export type Speaking = { /** finisce quando l'audio è finito o fermato */ done: Promise<void>; stop: () => void };

/** Theia legge il testo ad alta voce con la voce di Google Gemini. Rifiuta se la voce non è disponibile (allora resta il testo). */
export async function speak(text: string): Promise<Speaking> {
  const r = await aiTts(text);
  const wav = pcmToWav(base64ToBytes(r.audio), pcmRate(r.mime));
  let file: File | null = null;
  let uri: string;
  if (Platform.OS === 'web') uri = `data:audio/wav;base64,${bytesToBase64(wav)}`;
  else {
    file = new File(Paths.cache, `theia-voice-${Date.now().toString(36)}.wav`);
    file.create({ overwrite: true }); file.write(wav); uri = file.uri;
  }
  try { await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true }); } catch { /* resta l'impostazione attuale */ }
  const player = createAudioPlayer(uri);
  let finish!: () => void;
  const done = new Promise<void>((res) => { finish = res; });
  let over = false;
  const end = () => {
    if (over) return; over = true;
    try { sub.remove(); } catch { /* già tolto */ }
    try { player.pause(); player.remove(); } catch { /* già fermo */ }
    try { file?.delete(); } catch { /* la cache si svuota da sola */ }
    finish();
  };
  const sub = player.addListener('playbackStatusUpdate', (st) => { if (st.didJustFinish) end(); });
  player.play();
  setTimeout(end, 120000);
  return { done, stop: end };
}

export type SpeechStream = {
  /** aggiunge un pezzo di testo da leggere (parte subito la richiesta della voce; si legge in ordine) */
  push: (text: string) => void;
  /** una pausa di silenzio (ms) tra un pezzo e l'altro: serve alle meditazioni guidate */
  pause: (ms: number) => void;
  /** non arriveranno altri pezzi: `done` si chiude quando ha finito di leggere */
  end: () => void;
  stop: () => void;
  done: Promise<void>;
  /** è partito almeno un pezzo audio */
  started: () => boolean;
};

type Prepared = { uri: string | number; file: File | null; /** file nella cache: non si cancella dopo l'ascolto */ keep?: boolean };

/** Cache su disco delle frasi già lette da Gemini: riascoltare lo stesso esercizio non costa una nuova richiesta. Al massimo MAX_CACHE file. */
const MAX_CACHE = 60;
function cacheDir(): Directory | null { try { const d = new Directory(Paths.document, 'tts-cache'); if (!d.exists) d.create(); return d; } catch { return null; } }
function trimCache(dir: Directory) {
  try {
    const files = dir.list().filter((x): x is File => x instanceof File);
    if (files.length <= MAX_CACHE) return;
    files.sort((a, b) => (a.modificationTime ?? 0) - (b.modificationTime ?? 0)).slice(0, files.length - MAX_CACHE).forEach((f) => { try { f.delete(); } catch { /* ignora */ } });
  } catch { /* senza pulizia */ }
}
/** La voce per la lingua attuale dell'app (inglese, spagnolo…): quella scelta per quella lingua, altrimenti quella generale. */
let langOverride: string | null = null;
/** Per la «Prova» di una voce: legge con la lingua indicata senza cambiare la lingua dell'app. */
export const setSpeechLang = (l: string | null) => { langOverride = l; };
export const speechLang = () => langOverride ?? useApp.getState().language;
function voiceFor(vp: ReturnType<typeof useVoicePrefs.getState>): string { return vp.voices[speechLang()] || vp.customVoice || 'alloy'; }
async function prepare(text: string, style?: string): Promise<Prepared> {
  const clip = guideClip(text);
  if (clip != null) return { uri: clip, file: null, keep: true };
  const vp0 = useVoicePrefs.getState(); const key = checksum(`${vp0.engine}|${vp0.engine === 'custom' ? voiceFor(vp0) + vp0.customModel : ''}|${useApp.getState().language}|${style ?? ''}|${text}`).replace(/[^a-z0-9]/gi, '');
  if (Platform.OS !== 'web') {
    const dir = cacheDir();
    if (dir) {
      const hit = new File(dir, `${key}.wav`);
      try { if (hit.exists && hit.size > 1000) return { uri: hit.uri, file: hit, keep: true }; } catch { /* si rifà */ }
    }
  }
  const vp = useVoicePrefs.getState();
  let wav: Uint8Array;
  if (vp.engine === 'custom' && vp.customUrl.trim()) {
    const res = await fetch(`${vp.customUrl.trim().replace(/\/+$/, '')}/v1/audio/speech`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(vp.customKey ? { Authorization: `Bearer ${vp.customKey}` } : {}) }, body: JSON.stringify({ model: vp.customModel || 'tts-1', voice: voiceFor(vp), language: speechLang(), input: text, response_format: 'wav' }) });
    if (!res.ok) throw new Error(`voce del server: errore ${res.status}`);
    wav = new Uint8Array(await res.arrayBuffer());
  } else {
    const r = await aiTts(text, style);
    wav = pcmToWav(base64ToBytes(r.audio), pcmRate(r.mime));
  }
  if (Platform.OS === 'web') return { uri: `data:audio/wav;base64,${bytesToBase64(wav)}`, file: null };
  const dir = cacheDir();
  const file = dir ? new File(dir, `${key}.wav`) : new File(Paths.cache, `theia-voice-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}.wav`);
  file.create({ overwrite: true }); file.write(wav);
  if (dir) trimCache(dir);
  return { uri: file.uri, file, keep: !!dir };
}

/**
 * La voce di Theia a pezzi: ogni pezzo viene preparato appena arriva (anche mentre il testo si sta ancora scrivendo) e letto in ordine,
 * così Theia inizia a parlare dopo le prime frasi. `onPos(i, frazione)` dice a che punto è: serve a far scorrere il testo con la voce.
 */
export function createSpeechStream(onPos: (chunk: number, frac: number) => void, opts: { recording?: boolean; /** continua a schermo spento (esercizi guidati) */ background?: boolean; /** come leggere: vedi VOICE_STYLES */ style?: string; /** la voce Gemini non risponde (quota, rete): riceve l'indice del pezzo che è fallito */ onFail?: (index: number, why: string) => void } = {}): SpeechStream {
  type Job = { text?: string; pause?: number; p?: Promise<Prepared | null> };
  const jobs: Job[] = [];
  let failed = false;
  const AHEAD = 3; // si preparano al massimo 3 frasi in anticipo (poche richieste alla volta, la voce parte subito)
  const ensure = (i: number) => { for (let k = i; k <= i + AHEAD && k < jobs.length; k++) { const j = jobs[k]!; if (j.text !== undefined && !j.p) j.p = prepare(j.text, opts.style).catch((e: unknown) => { if (!failed) { failed = true; opts.onFail?.(k, e instanceof Error ? e.message : String(e)); } return null; }); } };
  let ended = false, stopped = false, began = false, wake: (() => void) | null = null;
  let cur: { stop: () => void } | null = null;
  const poke = () => { const w = wake; wake = null; w?.(); };
  const done = (async () => {
   try {
    /* con allowsRecording iOS manda l'audio all'auricolare (volume bassissimo): si accende solo nella conversazione a voce, dove serve ascoltare mentre parla */
    try { await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: !!opts.recording, shouldPlayInBackground: !!opts.background }); } catch { /* resta l'impostazione attuale */ }
    let n = -1; // le frasi dette, senza contare le pause
    for (let i = 0; !stopped; i++) {
      while (i >= jobs.length && !ended && !stopped) await new Promise<void>((r) => { wake = r; });
      if (stopped || i >= jobs.length) break;
      ensure(i);
      const job = jobs[i]!;
      if (job.pause !== undefined) { await new Promise<void>((r) => { const h = setTimeout(r, job.pause); cur = { stop: () => { clearTimeout(h); r(); } }; }); cur = null; continue; }
      const c = ++n;
      const p = await job.p!;
      if (!p || stopped) { const q = p as Prepared | null; if (q && !q.keep) q.file?.delete(); continue; }
      began = true;
      await new Promise<void>((res) => {
        let player: ReturnType<typeof createAudioPlayer>;
        try { player = createAudioPlayer(p.uri); } catch { try { p.file?.delete(); } catch { /* cache */ } res(); return; }
        let over = false;
        const fin = () => {
          if (over) return; over = true; clearTimeout(guard);
          try { sub.remove(); } catch { /* già tolto */ }
          try { player.pause(); player.remove(); } catch { /* già fermo */ }
          try { if (!p.keep) p.file?.delete(); } catch { /* la cache si svuota da sola */ }
          cur = null; res();
        };
        const sub = player.addListener('playbackStatusUpdate', (st) => {
          try {
            if (st.didJustFinish) { onPos(c, 1); fin(); return; }
            if (st.duration > 0) onPos(c, Math.min(1, st.currentTime / st.duration));
          } catch { /* aggiornamento perso */ }
        });
        const guard = setTimeout(fin, 90000);
        cur = { stop: fin };
        onPos(c, 0);
        try { player.play(); } catch { fin(); }
      });
    }
   } catch { /* la voce si ferma: il testo resta scritto */ }
  })();
  return {
    push: (text) => { if (stopped || ended) return; jobs.push({ text }); ensure(Math.max(0, jobs.length - 1 - AHEAD)); poke(); },
    pause: (ms) => { if (stopped || ended) return; jobs.push({ pause: ms }); poke(); },
    end: () => { ended = true; poke(); },
    stop: () => { stopped = true; cur?.stop(); poke(); jobs.forEach((j) => { if (j.p) void j.p.then((q) => { try { if (q && !q.keep) q.file?.delete?.(); } catch { /* cache */ } }); }); },
    done,
    started: () => began,
  };
}
