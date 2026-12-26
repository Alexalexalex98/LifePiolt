import { Directory, File, Paths } from 'expo-file-system';
import { weekdayShortDate } from '@/lib/format';
import { useLife } from '@/store/life';
import { guessTagFromName, tagForSource } from '@/lib/driveTag';

/** Dimensione leggibile (es. «1,2 MB»). */
const sizeText = (b?: number) => (!b ? '—' : b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const DAYS = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const stamp = () => { const d = new Date(); return `${DAYS[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** Le foto della fotocamera stanno in una cartella temporanea che iOS può svuotare: ne tengo una copia nella cartella dell'app. */
function keep(uri: string): string {
  try {
    if (!/^file:/i.test(uri)) return uri;
    const dir = new Directory(Paths.document, 'drive');
    if (!dir.exists) dir.create({ intermediates: true });
    const ext = /\.(\w{2,4})(?:\?|$)/.exec(uri)?.[1] ?? 'jpg';
    const dest = new File(dir, `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${ext}`);
    new File(uri).copy(dest);
    return dest.uri;
  } catch { return uri; }
}

/**
 * Ogni foto o video caricato nell'app (chat, Theia, pasti, scontrini, esercizi…) finisce anche in LifeDrive, sul telefono. Fa eccezione LifeNetwork (post, storie, profilo).
 * Le foto vanno nella scheda «Foto»; i video nella cartella «Video». Lo stesso file non si salva due volte.
 * `from` dice da dove arriva (finisce nel nome), `folder` permette di mettere una foto in un'altra cartella (per esempio «Ricevute»).
 */
export function saveMediaToDrive(m: { uri?: string | null; media: 'photo' | 'video'; from: string; name?: string; size?: number; folder?: string; tag?: string }): boolean {
  if (!m.uri) return false;
  try {
    const life = useLife.getState();
    if (life.drive.some((d) => d.uri === m.uri || d.orig === m.uri)) return false;
    const kept = keep(m.uri);
    const base = m.name && m.name.length > 2 ? m.name : `${m.media === 'video' ? 'Video' : 'Foto'} · ${m.from} · ${stamp()}`;
    life.addFile({ n: base, s: sizeText(m.size), folder: m.folder ?? (m.media === 'video' ? 'Video' : 'Foto'), date: weekdayShortDate(), uri: kept, orig: m.uri, photo: true, src: m.from, tag: m.tag ?? tagForSource(m.from) });
    return true;
  } catch { return false; }
}

type ChatFile = { id: string; kind: string; ts: number; from: string; viewOnce?: boolean; expiresAt?: number; deletedForAll?: boolean; media?: { uri: string; name?: string; size?: number } };
export const CHAT_FOLDER = 'Chat';
/**
 * Una foto, un video o un documento passato in chat sta in LifeDrive, cartella «Chat», sotto il nome della persona. Il file è UNO: la chat usa lo stesso.
 * Se era già in LifeDrive (per esempio una garanzia mandata a qualcuno) resta dov'è e si aggiunge solo il collegamento alla chat.
 * Messaggi a tempo e «una sola visualizzazione» non si salvano, altrimenti non sparirebbero. true = file nuovo in LifeDrive.
 */
export function linkChatFile(chat: { id: string; name: string } | undefined, m: ChatFile): boolean {
  const uri = m.media?.uri;
  if (!chat || !uri || /^dm:/.test(uri) || m.viewOnce || m.expiresAt || m.deletedForAll || !['image', 'video', 'file'].includes(m.kind)) return false;
  try {
    const life = useLife.getState(); const ref = { id: chat.id, mid: m.id, who: chat.name, ts: m.ts };
    const old = life.drive.find((d) => d.uri === uri || d.orig === uri);
    if (old) { if (!old.chats?.some((c) => c.mid === m.id)) useLife.setState((s) => ({ drive: s.drive.map((d) => (d.id === old.id ? { ...d, chats: [...(d.chats ?? []), ref] } : d)) })); return false; }
    const photo = m.kind !== 'file'; const d = new Date(m.ts);
    const n = m.media?.name && m.media.name.length > 2 ? m.media.name : `${m.kind === 'video' ? 'Video' : 'Foto'} · ${chat.name} · ${d.getDate()}.${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    life.addFile({ n, s: sizeText(m.media?.size), folder: CHAT_FOLDER, date: weekdayShortDate(), uri, ...(photo ? { photo: true } : {}), src: 'Chat', tag: photo ? tagForSource('Chat') : guessTagFromName(n) ?? 'Altro', chats: [ref] });
    return true;
  } catch { return false; }
}

/** Cartella dei documenti com'e' adesso: dopo una nuova installazione o build il percorso assoluto delle vecchie foto non vale piu'. */
const rebase = (uri: string) => {
  try {
    const i = uri.indexOf('/Documents/');
    return i > 0 && /^file:/i.test(uri) ? `${Paths.document.uri.replace(/\/+$/, '')}/${uri.slice(i + '/Documents/'.length)}` : uri;
  } catch { return uri; }
};
const exists = (uri: string) => { try { return new File(uri).exists; } catch { return false; } };

/**
 * L'indirizzo da mostrare per una foto salvata tempo fa: quello originale se c'e' ancora, altrimenti lo stesso file nella cartella
 * dei documenti di adesso, altrimenti la copia in LifeDrive (le foto della fotocamera stanno in una cartella temporanea che iOS svuota).
 */
export function livePhoto(uri?: string | null): string | undefined {
  if (!uri) return undefined;
  if (!/^file:/i.test(uri)) return uri;
  if (exists(uri)) return uri;
  const moved = rebase(uri);
  if (moved !== uri && exists(moved)) return moved;
  const hit = useLife.getState().drive.find((d) => d.orig === uri && d.uri);
  if (hit?.uri) { if (exists(hit.uri)) return hit.uri; const r = rebase(hit.uri); if (exists(r)) return r; }
  return uri;
}

/** La copia permanente di una foto appena scattata (quella in LifeDrive), da tenere al posto dell'originale temporaneo. */
export function keptCopy(uri: string): string {
  const hit = useLife.getState().drive.find((d) => d.orig === uri && d.uri);
  return hit?.uri ?? uri;
}

/**
 * Un file (non foto) caricato da una sezione dell'app: finisce in LifeDrive con il tag della sezione (per esempio un estratto conto in CSV
 * dalla Finanza personale prende «Finanza personale»). Lo stesso file non si salva due volte.
 */
export function saveFileToDrive(m: { uri?: string | null; name: string; size?: number; from: string; folder?: string; tag?: string }): boolean {
  if (!m.uri) return false;
  try {
    const life = useLife.getState();
    if (life.drive.some((d) => d.uri === m.uri || d.orig === m.uri)) return false;
    const kept = keep(m.uri);
    const tag = m.tag ?? tagForSource(m.from);
    life.addFile({ n: m.name, s: sizeText(m.size), folder: m.folder ?? 'Documenti', date: weekdayShortDate(), uri: kept, orig: m.uri, src: m.from, tag: tag === 'Caricate da te' ? guessTagFromName(m.name) ?? tag : tag });
    return true;
  } catch { return false; }
}

/** Cambia il tag di un file di LifeDrive. */
export function setDriveTag(id: string, tag: string, checked = true) {
  useLife.setState((s) => ({ drive: s.drive.map((d) => (d.id === id ? { ...d, tag, tagChecked: checked } : d)) }));
}
