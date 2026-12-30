import { Platform } from 'react-native';

/** Carica Skia solo quando serve e senza rompere l'app se non c'è (per esempio in una build vecchia che non lo include). */
type SkiaModule = typeof import('@shopify/react-native-skia');
let cached: SkiaModule | null | undefined;
export function loadSkia(): SkiaModule | null {
  if (cached !== undefined) return cached;
  // nel browser Skia ha bisogno di CanvasKit, che non carichiamo: senza, il canvas va in errore. Si usa l'editor semplice.
  if (Platform.OS === 'web' && !(globalThis as { CanvasKit?: unknown }).CanvasKit) return (cached = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const m = require('@shopify/react-native-skia') as SkiaModule;
    cached = m && m.Skia ? m : null;
  } catch { cached = null; }
  return cached;
}
