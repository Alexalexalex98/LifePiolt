import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { prepareBase } from '@/lib/photoExport';
import { FLATTEN_SKSL, findPaper, pageSize, pageToPhoto, paperWhite, type Quad } from '@/lib/paperFind';
import { loadSkia } from '@/lib/skiaSafe';

/** Una foto pronta da ritagliare: dritta, con gli angoli del foglio se si vedono. */
export type ScanBase = { uri: string; width: number; height: number; quad: Quad | null; small: { px: Uint8Array; w: number; h: number; k: number } };

/** Apre la foto e cerca il foglio. null = questa build non può ritagliare: si tiene la foto intera. Niente esce dal telefono. */
export async function openForScan(uri: string): Promise<ScanBase | null> {
  const Sk = loadSkia(); if (!Sk) return null;
  try {
    const { Skia, ColorType, AlphaType, FilterMode, MipmapMode } = Sk;
    const base = await prepareBase(uri, 2600); const img = Skia.Image.MakeImageFromEncoded(await Skia.Data.fromURI(base.uri)); if (!img) return null;
    const W = img.width(); const H = img.height(); const k = 240 / Math.max(W, H); const w = Math.round(W * k); const h = Math.round(H * k);
    const sf = Skia.Surface.MakeOffscreen(w, h); if (!sf) return null;
    sf.getCanvas().drawImageRectOptions(img, Skia.XYWHRect(0, 0, W, H), Skia.XYWHRect(0, 0, w, h), FilterMode.Linear, MipmapMode.Linear, Skia.Paint()); sf.flush();
    const raw = sf.makeImageSnapshot().readPixels(0, 0, { width: w, height: h, colorType: ColorType.RGBA_8888, alphaType: AlphaType.Unpremul }); if (!raw) return null;
    const px = raw instanceof Uint8Array ? raw : Uint8Array.from(raw, (v) => Math.round(v * 255));
    const q = findPaper(px, w, h);
    return { uri: base.uri, width: W, height: H, small: { px, w, h, k }, quad: q ? (q.map((p) => ({ x: p.x / k, y: p.y / k })) as Quad) : null };
  } catch (e) { if (__DEV__) console.warn('scansione', e); return null; }
}

/** Il foglio isolato, raddrizzato e schiarito, come una scansione (JPEG). null = non riuscito. */
export async function flattenPaper(b: ScanBase, quad: Quad): Promise<string | null> {
  const Sk = loadSkia(); if (!Sk) return null;
  try {
    const { Skia, TileMode, FilterMode, MipmapMode, ImageFormat } = Sk;
    const img = Skia.Image.MakeImageFromEncoded(await Skia.Data.fromURI(b.uri)); const fx = Skia.RuntimeEffect.Make(FLATTEN_SKSL); if (!img || !fx) return null;
    const out = pageSize(quad); const m = pageToPhoto(quad, out.w, out.h); const { small } = b;
    const white = paperWhite(small.px, small.w, small.h, quad.map((p) => ({ x: p.x * small.k, y: p.y * small.k })) as Quad);
    const sh = fx.makeShaderWithChildren([...m, ...white], [img.makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None)]);
    const sf = Skia.Surface.MakeOffscreen(out.w, out.h); if (!sf) return null;
    const paint = Skia.Paint(); paint.setShader(sh); sf.getCanvas().drawRect(Skia.XYWHRect(0, 0, out.w, out.h), paint); sf.flush();
    const jpg = sf.makeImageSnapshot().encodeToBytes(ImageFormat.JPEG, 88);
    if (Platform.OS === 'web') return URL.createObjectURL(new Blob([jpg as unknown as BlobPart], { type: 'image/jpeg' }));
    const f = new File(Paths.cache, `scan-${Date.now().toString(36)}.jpg`); f.create({ overwrite: true }); f.write(jpg);
    return f.uri;
  } catch (e) { if (__DEV__) console.warn('scansione', e); return null; }
}
