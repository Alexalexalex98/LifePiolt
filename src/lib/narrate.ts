import { t as tl } from '@/i18n/core';
import type { Exercise } from '@/lib/mindExercises';
import { bedForCat } from '@/lib/mindBeds';
import { metaOf, narrationPlan, voiceStyleFor } from '@/lib/mindLibrary';
import { bed } from '@/lib/soundBed';
import { mixer } from '@/lib/soundMixer';
import type { SpeechStream } from '@/lib/voice/speak';
import { makeSpeechStream } from '@/lib/voice/speechEngine';

let current: SpeechStream | null = null;
export const stopNarration = () => { if (current) bed.stop(); current?.stop(); current = null; };
export const isNarrating = () => current != null;

/**
 * Theia legge un esercizio a voce (Google Gemini, tramite il nostro server) con la musica sotto (se non hai già scelto tu un suono).
 * `onPart(i, n)` dice a che passo è; `done` si chiude alla fine o quando si ferma.
 */
export function narrate(ex: Exercise, onPart?: (i: number, n: number) => void): { done: Promise<void>; stop: () => void } {
  stopNarration();
  const plan = narrationPlan(ex, tl('Mettiti comodo. Ti accompagno io.'));
  const stream: SpeechStream = makeSpeechStream((_, frac) => { if (current === stream) bed.speaking(frac < 1); }, { style: voiceStyleFor(ex.id) });
  current = stream;
  if (!mixer.active().length) void bed.start(bedForCat(metaOf(ex.id).cat));
  let k = 0; const n = plan.filter((p) => p.kind === 'say').length;
  for (const p of plan) {
    if (p.kind === 'say') { stream.push(p.text); const i = k++; onPart?.(i, n); } else stream.pause(p.ms);
  }
  stream.end();
  const done = stream.done.then(() => { if (current === stream) { current = null; bed.stop(6000); } });
  return { done, stop: () => { stream.stop(); if (current === stream) { current = null; bed.stop(); } } };
}
