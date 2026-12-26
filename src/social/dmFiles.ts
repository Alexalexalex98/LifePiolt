import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { dmId, useChat } from '@/store/chat';
import { useFriends } from '@/store/friends';
import type { DmFile, LocalMsg } from '@/lib/friendsCore';
import { livePhoto } from '@/lib/driveSave';
import { readUriBytes } from '@/lib/readUri';

import { socialSession, type Social } from './socialApi';

/** I file mandati in chat a un amico: archivio privato «dm-files», li possono aprire solo le due persone. */
const BUCKET = 'dm-files';
const MAX = 25 * 1024 * 1024;
const MIME: Record<string, string> = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic', webp: 'image/webp', mp4: 'video/mp4', mov: 'video/quicktime', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
type Store = { upload(p: string, b: Blob, o?: unknown): PromiseLike<{ error: { message?: string } | null }>; download(p: string): PromiseLike<{ data: Blob | null; error: unknown }> };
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

const tries = new Map<string, number>();
let busy = false;
/** Scarica sul telefono i file arrivati in chat che non ci sono ancora. */
export async function fetchDmFiles(sess?: Social | null, again = false): Promise<void> {
  if (busy) return; busy = true;
  try {
    const all = useFriends.getState().friends.filter((f) => f.status === 'accepted').flatMap((f) => (useChat.getState().messages[dmId(f.chat)] ?? []).filter((m) => m.media?.uri?.startsWith('dm:') && !m.deletedForAll).map((m) => ({ chat: dmId(f.chat), m })));
    if (!all.length) return;
    const s = sess ?? (await socialSession()); if (!s) return;
    for (const { chat, m } of all) {
      if (!again && (tries.get(m.id) ?? 0) >= 3) continue;
      tries.set(m.id, (tries.get(m.id) ?? 0) + 1);
      const path = m.media!.uri.slice(3); const r = await store(s).download(path);
      if (r.error || !r.data) continue;
      let uri: string;
      if (Platform.OS === 'web') uri = URL.createObjectURL(r.data);
      else {
        const dir = new Directory(Paths.document, 'chat'); if (!dir.exists) dir.create();
        const f = new File(dir, path.split('/').pop()!); f.create({ overwrite: true }); f.write(new Uint8Array(await r.data.arrayBuffer())); uri = f.uri;
      }
      useChat.getState().patchMsg(chat, m.id, { media: { ...m.media!, uri } });
    }
  } catch { /* riprova al prossimo giro */ } finally { busy = false; }
}
