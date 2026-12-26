import { AppState } from 'react-native';

import { mergeFriends, planIncoming, planOutgoing, type DmFile, type DmRow, type Friend } from '@/lib/friendsCore';
import { dmId, useChat } from '@/store/chat';
import { useFriends } from '@/store/friends';
import { toast } from '@/store/toast';

import { fetchDmFiles, sealOnce, syncOpened, uploadDmFile } from './dmFiles';
import { fetchDms, listenDms, listFriends, sendDm } from './friendsApi';
import { socialSession, type Social } from './socialApi';

/**
 * Collega le chat dirette agli amici veri sul server: i messaggi che scrivi a un amico partono (testo, foto e file),
 * quelli che ti scrive arrivano nella chat di sempre. Con amici di prova o senza accesso non cambia niente.
 * Stesso accesso del social: se non sei collegato, tutto resta sul telefono.
 */
let started = false;
let stop: (() => void) | null = null;
let running = false;
let warnedKinds = false;
let failedOnce = false;
const fileTries = new Map<string, number>();
const cap = (a: string[]) => a.slice(-3000);

export async function refreshFriends(s?: Social | null): Promise<Friend[]> {
  const sess = s ?? (await socialSession());
  if (!sess) return useFriends.getState().friends;
  const remote = await listFriends(sess);
  if (!remote) return useFriends.getState().friends;
  const merged = mergeFriends(useFriends.getState().friends, remote, Date.now());
  useFriends.getState().set({ friends: merged });
  return merged;
}

function apply(s: Social, rows: DmRow[]) {
  const fs = useFriends.getState();
  const { todo, seenNow } = planIncoming(rows, s.userId, fs.friends, new Set(fs.seen), new Set(fs.sent));
  const chat = useChat.getState();
  const sent = [...useFriends.getState().sent];
  for (const m of todo) {
    const id = chat.ensureDm(m.friend.chat, s.name);
    const body = m.file ? { kind: m.file.kind, text: m.text !== m.file.name ? m.text : undefined, media: { uri: `dm:${m.file.path}`, name: m.file.name, mime: m.file.mime, size: m.file.size }, ts: m.ts, expiresAt: m.expiresAt, ...(m.once ? { viewOnce: true, rid: m.remoteId, played: m.opened || m.mine, maxViews: m.maxViews, left: m.left } : {}) } : { kind: 'text' as const, text: m.text, ts: m.ts, expiresAt: m.expiresAt };
    if (m.mine) { const mid = chat.receive(id, s.name, body); sent.push(mid); }
    else { chat.followTimer(id, m.ttl ?? 0, m.friend.chat); chat.receive(id, m.friend.chat, body); }
  }
  const last = rows.reduce((a, r) => (r.created_at > a ? r.created_at : a), useFriends.getState().cursor);
  useFriends.getState().set({ seen: cap([...useFriends.getState().seen, ...seenNow]), sent: cap(sent), cursor: last });
  void fetchDmFiles(s);
}

export async function pullDms(s?: Social | null) {
  const sess = s ?? (await socialSession());
  if (!sess) return;
  const rows = await fetchDms(sess, useFriends.getState().cursor);
  if (rows?.length) apply(sess, rows);
}

/** Manda i messaggi nuovi scritti a un amico vero. */
export async function pushDms() {
  if (running) return; running = true;
  try {
    const s = await socialSession(); if (!s) return;
    const { friends } = useFriends.getState();
    const messages = useChat.getState().messages;
    for (const f of friends.filter((x) => x.status === 'accepted')) {
      const { send, unsupported } = planOutgoing(messages[dmId(f.chat)] ?? [], s.name, f.since, new Set(useFriends.getState().sent));
      if (unsupported && !warnedKinds) { warnedKinds = true; toast('Online passano testo, foto e file: posizione, sondaggi e altro per ora restano sul telefono.'); }
      for (const m of send) {
        let file: DmFile | undefined;
        if (m.kind !== 'text') {
          if ((fileTries.get(m.id) ?? 0) >= 3) continue; // riprova alla prossima apertura dell'app
          fileTries.set(m.id, (fileTries.get(m.id) ?? 0) + 1);
          const up = await uploadDmFile(s, f.id, m);
          if (!up.file) { if (fileTries.get(m.id) === 1) toast(up.error); continue; } // i messaggi dopo partono lo stesso
          file = up.file;
        }
        const r = await sendDm(s, f.id, m.kind === 'text' ? m.text ?? '' : m.text?.trim() || file!.name, m.id, { file, ttl: m.ttl, once: m.viewOnce, maxViews: m.maxViews });
        if (r.error) { if (!failedOnce) { failedOnce = true; toast(`Messaggio non partito: ${r.error}. Riprovo più tardi.`); } break; }
        failedOnce = false;
        if (file && m.viewOnce) sealOnce(dmId(f.chat), m, file.path);
        else if (file && m.expiresAt) useChat.getState().patchMsg(dmId(f.chat), m.id, { media: { ...m.media!, remote: file.path } });
        const st = useFriends.getState();
        st.set({ sent: cap([...st.sent, m.id]), seen: r.row ? cap([...st.seen, r.row.id]) : st.seen });
      }
    }
  } finally { running = false; }
}

async function connect() {
  if (stop) return;
  const s = await socialSession(); if (!s) return;
  await refreshFriends(s);
  await pullDms(s);
  stop = listenDms(s, (r) => apply(s, [r]));
  void pushDms();
}

/** Da chiamare una volta all'avvio dell'app. */
export function startDmSync() {
  if (started) return;
  started = true;
  useChat.getState().purgeExpired();
  let lastMsgs = useChat.getState().messages;
  useChat.subscribe((st) => { if (st.messages === lastMsgs) return; lastMsgs = st.messages; if (useFriends.getState().friends.some((f) => f.status === 'accepted')) void pushDms(); });
  setTimeout(() => { void connect(); }, 3000);
  // finché non sei collegato riprova; poi, per sicurezza (se il tempo reale si interrompe), ogni minuto rinfresca amici e messaggi
  setInterval(() => { if (AppState.currentState !== 'active') return; useChat.getState().purgeExpired(); if (stop) void socialSession().then((s) => (s ? syncOpened(s, s.name) : undefined)).catch(() => {}); if (!stop) void connect(); else { void refreshFriends(); void pullDms(); void pushDms(); void fetchDmFiles(); } }, 30000);
  AppState.addEventListener('change', (st) => { if (st === 'active') { if (!stop) void connect(); else { void refreshFriends(); void pullDms(); } } });
}
/** Dopo l'uscita dall'account: ferma il tempo reale e svuota gli amici. */
export function stopDmSync() { try { stop?.(); } catch { /* ignore */ } stop = null; useFriends.getState().reset(); }
/** Dopo aver accettato un saluto: nuovo amico e i suoi messaggi compaiono subito in chat. */
export async function pullAfterHello() { const s = await socialSession(); if (!s) return; if (!stop) await connect(); else { await refreshFriends(s); await pullDms(s); } }
