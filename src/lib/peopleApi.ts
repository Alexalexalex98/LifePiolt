import { supa } from '@/lib/accountApi';
import type { Clue } from '@/lib/findPeople';
import { peopleError, type Audience, type Card, type Me } from '@/lib/people';
import type { Res } from '@/lib/teams';
import { db, q } from '@/lib/teamWork';
import { useApp } from '@/store/app';

/** Persone sul server: il mio codice, il nome utente, la privacy, la ricerca e le anteprime dei profili, il follow e i contenuti con il loro pubblico.
 *  Le regole le applica il server; qui si chiamano e si traducono gli errori. */
const run = async <T,>(f: () => Promise<T>): Promise<Res<T>> => { try { return { ok: true, data: await f() }; } catch (e) { return { ok: false, message: peopleError(e) }; } };
const rpc = async <T,>(name: string, args: Record<string, unknown> = {}): Promise<T> => (await (await supa()).rpc<T>(name, args)) as T;

export const myProfile = () => run(() => rpc<Me>('people_me', { p_name: useApp.getState().account.name || null }));
export const setUsername = (u: string) => run(() => rpc<string | null>('people_set_username', { p_username: u }));
export const setPrivacy = (discoverable: boolean, followApproval: boolean) => run(() => rpc<void>('people_set_privacy', { p_discoverable: discoverable, p_follow_approval: followApproval }));
export const searchPeople = (text: string) => run(() => rpc<Card[]>('people_search', { p_q: text }));
export const previewPerson = (id: string) => run(() => rpc<Card>('people_preview', { p_user: id }));
export const personByCode = (code: string) => run(() => rpc<Card>('people_by_code', { p_code: code }));
export const followPerson = (id: string) => run(() => rpc<'accepted' | 'pending'>('people_follow', { p_user: id }));
export const unfollowPerson = (id: string) => run(() => rpc<void>('people_unfollow', { p_user: id }));
export const answerFollow = (id: string, accept: boolean) => run(() => rpc<void>('people_follow_answer', { p_user: id, p_accept: accept }));
export const ratePerson = (id: string, stars: number) => run(() => rpc<Card>('people_rate', { p_to: id, p_stars: stars, p_kind: 'profile', p_ref: 'profile' }));
export const followingList = () => run(() => rpc<Card[]>('people_following'));
export const followRequests = () => run(() => rpc<Card[]>('people_follow_requests'));

/** Ricerca per nome e indizi, saluti (massimo 2 finché non accetta) e «Ci siamo incrociati». */
export type Hints = { enabled: boolean; city: string; interests: string[]; look: string[]; allow_hello: boolean; adult: boolean };
export type HelloCard = Card & { hello: string[]; hello_at: string };
export type Cross = { enabled: boolean; met: (Card & { can_live?: boolean })[]; muted: { user_id: string; display_name: string }[] };
export const findPeople = (name: string, clues: Clue[]) => run(() => rpc<Card[]>('people_find', { p_name: name, p_clues: clues }));
export const myHints = () => run(() => rpc<Hints>('people_hints_me'));
export const saveHints = (h: Hints) => run(() => rpc<Hints>('people_hints_set', { p_enabled: h.enabled, p_city: h.city, p_interests: h.interests, p_allow_hello: h.allow_hello }));
export const saveLook = (look: string[]) => run(() => rpc<void>('people_look_set', { p_look: look }));
export const sayHello = (id: string, text: string) => run(() => rpc<number>('people_hello', { p_to: id, p_body: text }));
export const helloList = () => run(() => rpc<HelloCard[]>('people_hello_list'));
export const answerHello = (id: string, action: 'accept' | 'decline' | 'block') => run(() => rpc<void>('people_hello_answer', { p_from: id, p_action: action }));
export const blockPerson = (id: string) => run(() => rpc<unknown>('friend_block', { p_other: id }));
export const crossMe = () => run(() => rpc<Cross>('people_cross_me'));
export const crossSet = (on: boolean) => run(() => rpc<boolean>('people_cross_set', { p_on: on }));
export const crossMute = (id: string, on: boolean) => run(() => rpc<void>('people_cross_mute', { p_user: id, p_on: on }));
export const crossPing = (lat: number, lng: number, acc: number | null) => run(() => rpc<void>('people_cross_ping', { p_lat: lat, p_lng: lng, p_acc: acc }));
/** Posizione in tempo reale: 15 minuti, solo verso chi hai appena incrociato, solo se premi tu. */
export type Live = { mine: { user_id: string; display_name: string; until: string }[]; to_me: { user_id: string; display_name: string; until: string; lat: number; lng: number; age: number }[] };
export const liveStart = (to: string, lat: number, lng: number, acc: number | null) => run(() => rpc<string>('people_live_start', { p_to: to, p_lat: lat, p_lng: lng, p_acc: acc }));
export const livePing = (lat: number, lng: number, acc: number | null) => run(() => rpc<number>('people_live_ping', { p_lat: lat, p_lng: lng, p_acc: acc }));
export const liveStop = () => run(() => rpc<void>('people_live_stop'));
export const liveList = () => run(() => rpc<Live>('people_live_list'));

/** Annunci, servizi, seminari e idee condivisi online, ognuno con il suo pubblico. */
export type ListingKind = 'service' | 'seminar' | 'idea' | 'offer';
export type Listing = import('@/social/listings').RemoteListing;
export const publishListing = (l: { kind: ListingKind; title: string; body?: string; payload?: Record<string, unknown>; audience: Audience }) => run(async () => {
  const me = (await rpc<Me>('people_me', { p_name: useApp.getState().account.name || null })).user_id;
  const rows = await q<Listing[]>((await db()).from('social_listings').insert({ author_id: me, kind: l.kind, title: l.title.trim().slice(0, 120), body: (l.body ?? '').slice(0, 4000), payload: l.payload ?? {}, audience: l.audience }).select('*'));
  return rows[0] as Listing;
});
export const updateListing = (id: string, patch: { title: string; body: string; payload: Record<string, unknown>; audience: Audience }) => run(async () => { await q((await db()).from('social_listings').update({ title: patch.title.slice(0, 120), body: patch.body.slice(0, 4000), payload: patch.payload, audience: patch.audience }).eq('id', id)); });
export const setListingAudience = (id: string, audience: Audience) => run(async () => { await q((await db()).from('social_listings').update({ audience }).eq('id', id)); });
export const removeListing = (id: string) => run(async () => { await q((await db()).from('social_listings').update({ deleted_at: new Date().toISOString() }).eq('id', id)); });
/** I contenuti che il server ti lascia vedere (il pubblico lo decide lui): tutti, o di un autore. */
export const loadListings = (author?: string) => run(async () => {
  let qy = (await db()).from('social_listings').select('*').order('created_at', { ascending: false }).limit(100);
  if (author) qy = qy.eq('author_id', author);
  return (await q<(Listing & { deleted_at: string | null })[]>(qy)).filter((l) => !l.deleted_at);
});
