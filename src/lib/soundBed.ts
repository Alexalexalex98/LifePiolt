import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import type { Layer } from './mindBeds';
import { soundById } from './sleepSounds';

/**
 * Il sottofondo di un esercizio guidato: parte prima della voce, sale tra una frase e l'altra, e quando il brano finisce
 * ricomincia sfumando su se stesso, così non resta mai un buco. Uno solo alla volta.
 */
const CROSS = 5; // secondi di sovrapposizione quando il brano ricomincia
const TICK = 100;
type Voice = { p: AudioPlayer; born: number };
type Run = { layers: { l: Layer; src: number; now: Voice[] }[]; level: number; target: number; fade: number; fadeStep: number; paused: boolean; timer: ReturnType<typeof setInterval> };
let run: Run | null = null;

const kill = (v: Voice) => { try { v.p.pause(); v.p.remove(); } catch { /* già fermo */ } };
const play = (src: number, from: number): Voice | null => {
  try {
    const p = createAudioPlayer(src);
    p.loop = true; p.volume = 0; // loop: se il telefono addormenta i timer, la musica continua lo stesso
    if (from > 0) void Promise.resolve(p.seekTo(from)).catch(() => undefined);
    p.play();
    return { p, born: 0 };
  } catch { return null; }
};
function tick(r: Run) {
  if (r.paused) return;
  // sale piano (2,5 s) e scende più in fretta (1,2 s), prima che la frase entri nel vivo
  r.level += Math.max(-TICK / 1200, Math.min(TICK / 2500, r.target - r.level));
  r.fade = Math.max(0, r.fade - r.fadeStep);
  if (r.fade <= 0) { end(r); return; }
  for (const x of r.layers) {
    const last = x.now[x.now.length - 1];
    if (last && last.born > CROSS && (last.p.currentTime ?? 0) >= x.l.to - CROSS) { const v = play(x.src, x.l.from); if (v) x.now.push(v); }
    const vol = (x.l.under + (x.l.between - x.l.under) * r.level) * r.fade;
    x.now.forEach((v, i) => {
      v.born += TICK / 1000;
      const next = x.now[i + 1];
      const g = Math.min(1, v.born / (i === 0 && x.now.length === 1 ? 2.5 : CROSS)) * (next ? Math.max(0, 1 - next.born / CROSS) : 1);
      try { v.p.volume = Math.max(0, Math.min(1, vol * Math.sqrt(g))); } catch { /* ignora */ }
    });
    while (x.now.length > 1 && x.now[1]!.born >= CROSS) kill(x.now.shift()!);
  }
}
function end(r: Run) { clearInterval(r.timer); r.layers.forEach((x) => x.now.forEach(kill)); if (run === r) run = null; }

export const bed = {
  async start(layers: Layer[]): Promise<void> {
    if (run) end(run);
    const r: Run = { layers: [], level: 1, target: 1, fade: 1, fadeStep: 0, paused: false, timer: setInterval(() => tick(r), TICK) };
    run = r;
    try { await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true } as never); } catch { /* resta l'impostazione attuale */ }
    if (run !== r) return;
    for (const l of layers) { const s = soundById(l.id); const v = s ? play(s.src as number, l.from) : null; if (s && v) r.layers.push({ l, src: s.src as number, now: [v] }); }
  },
  /** la voce parla: la musica scende; la voce tace: risale */
  speaking(on: boolean) { if (run) run.target = on ? 0 : 1; },
  pause() { if (!run) return; run.paused = true; run.layers.forEach((x) => x.now.forEach((v) => { try { v.p.pause(); } catch { /* ignora */ } })); },
  resume() { if (!run) return; run.paused = false; run.layers.forEach((x) => x.now.forEach((v) => { try { v.p.play(); } catch { /* ignora */ } })); },
  /** si spegne sfumando */
  stop(ms = 1500) { if (!run) return; if (run.paused || ms <= 0) { end(run); return; } if (!run.fadeStep || TICK / ms > run.fadeStep) run.fadeStep = TICK / ms; },
  active: (): boolean => !!run,
};
