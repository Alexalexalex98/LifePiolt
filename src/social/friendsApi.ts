import { ERR_TEXT, type DmFile, type DmRow, type RemoteFriend } from '@/lib/friendsCore';

import { ensurePublicProfile, type Social } from './socialApi';

const fail = (e: string) => ({ ok: false as const, error: ERR_TEXT[e] ?? e });
type Res = { ok: true; status?: string } | { ok: false; error: string };

async function rpc(s: Social, fn: string, args: Record<string, unknown> = {}): Promise<{ data: any; error: string }> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const r = await s.sb.rpc(fn, args);
  return { data: r.data, error: r.error ? (r.error.message || r.error.code || 'errore') : '' };
}

export async function myFriendCode(s: Social): Promise<{ code: string; error: string }> {
  await ensurePublicProfile(s);
  const r = await rpc(s, 'my_friend_code');
  return { code: typeof r.data === 'string' ? r.data : '', error: r.error };
}
export async function requestFriend(s: Social, code: string): Promise<Res> {
  const r = await rpc(s, 'friend_request', { p_code: code });
  if (r.error) return fail(r.error);
  return r.data?.ok ? { ok: true, status: r.data.status } : fail(r.data?.error ?? 'errore');
}
export async function respondFriend(s: Social, id: string, accept: boolean): Promise<Res> {
  const r = await rpc(s, 'friend_respond', { p_other: id, p_accept: accept });
  return r.error ? fail(r.error) : r.data?.ok ? { ok: true } : fail('richiesta non più valida');
}
export async function removeFriend(s: Social, id: string): Promise<Res> { const r = await rpc(s, 'friend_remove', { p_other: id }); return r.error ? fail(r.error) : { ok: true }; }
export async function blockUser(s: Social, id: string): Promise<Res> { const r = await rpc(s, 'friend_block', { p_other: id }); return r.error ? fail(r.error) : { ok: true }; }
export async function listFriends(s: Social): Promise<RemoteFriend[] | null> {
  const r = await rpc(s, 'friends_list');
  return r.error || !Array.isArray(r.data) ? null : (r.data as RemoteFriend[]);
}

export async function sendDm(s: Social, to: string, body: string, clientId: string, x: { file?: DmFile; ttl?: number; once?: boolean; maxViews?: number } = {}): Promise<{ row: DmRow | null; error: string }> {
  const r = await s.sb.from('dm_messages').insert({ sender: s.userId, recipient: to, body: body.slice(0, 4000), client_id: clientId, ...(x.file ? { file: x.file } : {}), ...(x.ttl ? { ttl: x.ttl } : {}), ...(x.once ? { once: true, max_views: x.maxViews ?? 1 } : {}) }).select('*').single();
  if (r.error) {
    // già mandato (stesso client_id): non è un errore, il messaggio c'è
    if (r.error.code === '23505') return { row: null, error: '' };
    return { row: null, error: r.error.message || r.error.code || 'errore' };
  }
  return { row: r.data as DmRow, error: '' };
}
export async function fetchDms(s: Social, since: string): Promise<DmRow[] | null> {
  let q = s.sb.from('dm_messages').select('*');
  if (since) q = q.gt('created_at', since);
  const r = await q.order('created_at', { ascending: true }).limit(500);
  return r.error || !Array.isArray(r.data) ? null : (r.data as DmRow[]);
}
/** Conta un'apertura di una foto a visualizzazioni contate: quante ne restano, -1 = non si può più aprire, null = server non raggiunto. */
export async function openLeftRow(s: Social, id: string): Promise<number | null> { const r = await rpc(s, 'dm_open_left', { p_id: id }); return r.error || typeof r.data !== 'number' ? null : r.data; }
/** Le mie foto «una sola volta» che l'altra persona ha già aperto. */
export async function openedOnce(s: Social): Promise<{ client_id: string; file: DmFile | null }[]> {
  try {
    const q = s.sb.from('dm_messages').select('client_id, file') as unknown as { eq(c: string, v: unknown): typeof q; not(c: string, o: string, v: unknown): typeof q; order(c: string, o: unknown): typeof q; limit(n: number): PromiseLike<{ data: unknown; error: unknown }> };
    const r = await q.eq('sender', s.userId).eq('once', true).not('opened_at', 'is', null).order('opened_at', { ascending: false }).limit(100);
    return r.error || !Array.isArray(r.data) ? [] : (r.data as { client_id: string; file: DmFile | null }[]);
  } catch { return []; }
}
export const markRead = (s: Social, other: string) => rpc(s, 'dm_mark_read', { p_other: other });

/** Messaggi in arrivo in tempo reale. Restituisce la funzione per smettere. */
export function listenDms(s: Social, onRow: (r: DmRow) => void): () => void {
  try {
    const sb = s.sb as unknown as { channel(n: string): any; removeChannel(c: unknown): unknown }; // eslint-disable-line @typescript-eslint/no-explicit-any
    const ch = sb.channel(`dm-${s.userId}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'dm_messages', filter: `recipient=eq.${s.userId}` }, (p: { new: DmRow }) => onRow(p.new)).subscribe();
    return () => { try { sb.removeChannel(ch); } catch { /* ignore */ } };
  } catch { return () => {}; }
}
