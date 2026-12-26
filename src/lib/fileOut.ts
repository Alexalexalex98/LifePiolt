import { Platform, Share } from 'react-native';

import { t } from '@/i18n/core';
import { cleanName } from '@/lib/warranty';
import { readUriBytes } from '@/lib/readUri';
import { toast } from '@/store/toast';

/** Portare un file fuori da LifePilot: stampa, salvataggio sul telefono e altre app. Sempre con il suo nome leggibile. */
const isPdf = (name: string, uri: string) => /\.pdf(\?|$)/i.test(name) || /\.pdf(\?|$)/i.test(uri);
const extOf = (name: string, uri: string) => (isPdf(name, uri) ? 'pdf' : (/\.([a-z0-9]{2,5})(?:\?|$)/i.exec(name) ?? /\.([a-z0-9]{2,5})(?:\?|$)/i.exec(uri))?.[1]?.toLowerCase() ?? 'jpg');
const niceName = (name: string, uri: string) => { const e = extOf(name, uri); return `${cleanName(name.replace(new RegExp(`\\.${e}$`, 'i'), '')) || 'Documento'}.${e}`; };
const MIME: Record<string, string> = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };

/** Una copia nella cache con il nome giusto: chi la riceve legge «Lavatrice.pdf» e non un codice. */
async function named(uri: string, name: string): Promise<string> {
  const { Directory, File, Paths } = await import('expo-file-system');
  const dir = new Directory(Paths.cache, 'condivisi'); if (!dir.exists) dir.create();
  const f = new File(dir, niceName(name, uri)); f.create({ overwrite: true }); f.write(await readUriBytes(uri)); return f.uri;
}
function download(uri: string, name: string) { const a = document.createElement('a'); a.href = uri; a.download = niceName(name, uri); a.click(); }

export async function shareOut(uri: string, name: string): Promise<void> {
  try {
    if (Platform.OS === 'web') { download(uri, name); return; }
    const Sharing = await import('expo-sharing');
    if (await Sharing.isAvailableAsync()) { const e = extOf(name, uri); await Sharing.shareAsync(await named(uri, name), { mimeType: MIME[e], dialogTitle: name, ...(e === 'pdf' ? { UTI: 'com.adobe.pdf' } : {}) }); }
    else await Share.share({ message: name, url: uri });
  } catch { toast(t('Non riesco a condividere questo file.')); }
}
export async function printFile(uri: string, name: string): Promise<void> {
  try {
    if (Platform.OS === 'web') { window.open(uri, '_blank'); return; }
    const Print = await import('expo-print');
    if (isPdf(name, uri)) { await Print.printAsync({ uri }); return; }
    const { imageForAi } = await import('@/lib/aiServer'); const img = await imageForAi(uri, 1800, 0.85); if (!img) throw new Error('foto');
    await Print.printAsync({ html: `<html><body style="margin:0"><img src="data:image/jpeg;base64,${img.base64}" style="max-width:100%;max-height:100vh"/></body></html>` });
  } catch (e) { if (!/cancel|did not complete|not complete/i.test(String(e))) toast(t('Non riesco ad aprire la stampa.')); }
}
/** Salva una copia dove scegli tu (File, Download…). */
export async function saveFile(uri: string, name: string): Promise<void> {
  if (Platform.OS === 'web') { download(uri, name); return; }
  try {
    const { Directory } = await import('expo-file-system'); const dir = await Directory.pickDirectoryAsync(); const n = niceName(name, uri); const e = extOf(name, uri);
    const f = dir.createFile(n, MIME[e] ?? 'application/octet-stream'); f.write(await readUriBytes(uri)); toast(t('Salvato: {0}', n));
  } catch (e) { if (!/cancel|dismiss/i.test(String(e))) await shareOut(uri, name); /* da lì si può comunque scegliere «Salva su File» */ }
}
