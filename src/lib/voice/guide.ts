import { SCRIPTS } from '@/lib/guideScripts';
import { GUIDE_CLIPS } from './guideManifest';

let byText: Map<string, number> | null = null;
/** La registrazione di Giulia o Livio per questa frase degli esercizi guidati, inclusa nell'app: suona anche senza rete e non consuma niente. */
export function guideClip(text: string): number | null {
  if (!byText) {
    byText = new Map();
    for (const [id, s] of Object.entries(SCRIPTS)) s.lines.forEach((l, i) => { const c = GUIDE_CLIPS[id]?.[i]; if (c != null) byText!.set(typeof l === 'string' ? l : l[0], c); });
  }
  return byText.get(text) ?? null;
}
