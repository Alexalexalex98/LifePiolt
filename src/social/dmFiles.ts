import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { dmId, useChat } from '@/store/chat';
import { useFriends } from '@/store/friends';
import type { ChatMessage } from '@/store/chat';
import { useLife } from '@/store/life';
import type { DmFile, LocalMsg } from '@/lib/friendsCore';
import { linkChatFile, livePhoto } from '@/lib/driveSave';
import { readUriBytes } from '@/lib/readUri';

import { openLeftRow, openedOnce } from './friendsApi';
import { socialSession, type Social } from './socialApi';

/** I file mandati in chat a un amico: archivio privato «dm-files», li possono aprire solo le due persone. */
const BUCKET = 'dm-files';
const MAX = 25 * 1024 * 1024;
const MIME: Record<string, string> = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic', webp: 'image/webp', mp4: 'video/mp4', mov: 'video/quicktime', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
type Store = { upload(p: string, b: Blob, o?: unknown): PromiseLike<{ error: { message?: string } | null }>; download(p: string): PromiseLike<{ data: Blob | null; error: unknown }>; remove(p: string[]): PromiseLike<unknown> };
const store = (s: Social) => s.sb.storage.from(BUCKET) as unknown as Store;
const extOf = (s: string) => (/\.([a-z0-9]{2,5})(?:\?|$)/i.exec(s)?.[1] ?? '').toLowerCase();

export async function uploadDmFile(s: Social, to: string, m: LocalMsg): Promise<{ file?: DmFile; error: string }> {
  const name = (m.media?.name || (m.kind === 'image' ? 'Foto.jpg' : 'File')).slice(0, 160);
  try {
    const uri = livePhoto(m.media!.uri)!; const bytes = await readUriBytes(uri);
    if (bytes.byteLength > MAX) return { error: `«${name}» è troppo grande per la chat (massimo 25 MB).` };
    const ext = extOf(uri) || extOf(name) || 'bin'; const mime: string = m.media?.mime ?? MIME[ext] ?? 'application/octet-stream';
    const path = `${s.userId}/${to}/${m.id.replace(/[^A-Za-z0-9_-]/g, '')}.${ext}`;
    const up = await store(s).upload(path, bytes as unknown as Blob, { contentType: mime, upsert: false });
    if (up.error && !/exist|duplicate/i.test(up.error.message ?? '')) return { error: `«${name}» non è partito: resta nella chat e riprovo.` };
    return { file: { path, name, kind: m.kind as DmFile['kind'], mime, size: bytes.byteLength }, error: '' };
  } catch { return { error: `«${name}» non è partito: non riesco a leggere il file.` }; }
}

async function toDisk(b: Blob, path: string, keep: boolean): Promise<string> {
  if (Platform.OS === 'web') return URL.createObjectURL(b);
  const dir = new Directory(keep ? Paths.document : Paths.cache, 'chat'); if (!dir.exists) dir.create();
  const f = new File(dir, path.split('/').pop()!); f.create({ overwrite: true }); f.write(new Uint8Array(await b.arrayBuffer())); return f.uri;
}
/** Cancella dal telefono un file della chat, ma solo se è una copia dell'app e non sta in LifeDrive. */
export function dropLocal(uri?: string): void {
  if (!uri || Platform.OS === 'web' || !/\/chat\/[^/]+$/.test(uri) || useLife.getState().drive.some((d) => d.uri === uri || d.orig === uri)) return;
  try { const f = new File(uri); if (f.exists) f.delete(); } catch { /* già tolto */ }
}
/** Messaggi scaduti: via il file dal telefono e, se l'ho mandato io, anche dal server. */
export async function forgetFiles(ms: Pick<ChatMessage, 'media'>[]): Promise<void> {
  ms.forEach((m) => dropLocal(m.media?.uri)); const paths = ms.map((m) => m.media?.remote).filter((x): x is string => !!x);
  if (!paths.length) return; const s = await socialSession(); if (s) await store(s).remove(paths);
}
/** Dopo l'invio di una foto «una sola volta» chi l'ha mandata non la può riaprire: la copia della chat si toglie. */
export function sealOnce(chat: string, m: LocalMsg, path: string): void {
  const uri = m.media?.uri; useChat.getState().patchMsg(chat, m.id, { media: { ...m.media, uri: '', remote: path } }); dropLocal(uri);
}
/** Apre una foto o un video a visualizzazioni contate (1, 2 o 3): si conta PRIMA di mostrarla, così non si può barare. */
export async function openOnce(m: ChatMessage): Promise<{ uri?: string; error?: string; left?: number; /** copia da togliere dal telefono quando si chiude */ temp?: boolean }> {
  const src = m.media?.uri; if (m.played || !src) return { error: 'Questo contenuto è già stato aperto.' };
  let uri = src; let left = Math.max(0, (m.left ?? m.maxViews ?? 1) - 1); const remote = src.startsWith('dm:');
  if (remote) {
    const s = await socialSession(); if (!s || !m.rid) return { error: 'Serve internet per aprirla: riprova.' };
    const path = src.slice(3); const r = await store(s).download(path); if (r.error || !r.data) return { error: 'Non riesco ad aprirla: controlla internet e riprova.' };
    uri = await toDisk(r.data, path, false); const n = await openLeftRow(s, m.rid);
    if (n === null || n < 0) { dropLocal(uri); if (n !== null) useChat.getState().patchMsg(m.chatId, m.id, { played: true, left: 0, media: { ...m.media!, uri: '' } }); return { error: n === null ? 'Non riesco ad aprirla: controlla internet e riprova.' : 'Questo contenuto è già stato aperto.' }; }
    left = n;
  }
  useChat.getState().patchMsg(m.chatId, m.id, left > 0 ? { left } : { played: true, left: 0, media: { ...m.media!, uri: '' } });
  return { uri, left, temp: remote || left === 0 };
}
/** Controlla quali mie foto «una sola volta» sono state aperte: lo segna in chat e toglie il file dal server. */
export async function syncOpened(s: Social, me: string): Promise<void> {
  const wait = Object.values(useChat.getState().messages).flat().filter((m) => m.viewOnce && m.from === me && m.media?.remote && !m.played); if (!wait.length) return;
  const seen = new Set((await openedOnce(s)).map((x) => x.client_id)); const done = wait.filter((m) => seen.has(m.id)); if (!done.length) return;
  done.forEach((m) => useChat.getState().patchMsg(m.chatId, m.id, { played: true, status: 'read' })); await store(s).remove(done.map((m) => m.media!.remote!));
}

const tries = new Map<string, number>();
let busy = false;
/** Scarica sul telefono i file arrivati in chat che non ci sono ancora. */
export async function fetchDmFiles(sess?: Social | null, again = false): Promise<void> {
  if (busy) return; busy = true;
  try {
    const all = useFriends.getState().friends.filter((f) => f.status === 'accepted').flatMap((f) => (useChat.getState().messages[dmId(f.chat)] ?? []).filter((m) => m.media?.uri?.startsWith('dm:') && !m.deletedForAll && !m.viewOnce).map((m) => ({ chat: dmId(f.chat), m })));
    if (!all.length) return;
    const s = sess ?? (await socialSession()); if (!s) return;
    for (const { chat, m } of all) {
      if (!again && (tries.get(m.id) ?? 0) >= 3) continue;
      tries.set(m.id, (tries.get(m.id) ?? 0) + 1);
      const path = m.media!.uri.slice(3); const r = await store(s).download(path);
      if (r.error || !r.data) continue;
      const media = { ...m.media!, uri: await toDisk(r.data, path, true) };
      useChat.getState().patchMsg(chat, m.id, { media });
      linkChatFile(useChat.getState().chats[chat], { ...m, media });
    }
  } catch { /* riprova al prossimo giro */ } finally { busy = false; }
}
