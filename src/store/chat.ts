import { create } from 'zustand';

import { fmtDur as fmtDurImpl, lastMessage, previewText } from '@/lib/chatList';
import { adoptTimer, timedLabel } from '@/lib/chatTimed';
import { linkChatFile } from '@/lib/driveSave';
import { uid } from '@/lib/format';
import type { CallNotes, TLine } from '@/lib/callNotes';
import type { CallShare } from '@/lib/groupCall';
import { persisted } from './persist';
import { fmtDate, fmtTime, weekdayLong } from '@/i18n/format';

export type MsgKind = 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact' | 'poll' | 'agenda' | 'tasks' | 'note' | 'slots' | 'event' | 'offer' | 'docreq' | 'call' | 'system' | 'sticker';
export type MsgStatus = 'sending' | 'sent' | 'delivered' | 'read';

export type Media = { uri: string; w?: number; h?: number; mime?: string; name?: string; size?: number; durationMs?: number; waveform?: number[]; /** dove sta sul server, solo per i messaggi a tempo o da vedere una volta: serve per cancellarlo */ remote?: string };
export type AgendaMode = 'dettagli' | 'occupato' | 'liberi';
/** Agenda condivisa. In modalità 'occupato' e 'liberi' NON contiene i titoli degli impegni: solo intervalli di orario. */
export type AgendaShare = {
  title: string; range: string; mode?: AgendaMode;
  items: { day: string; time: string; title: string }[];
  busy?: { day: string; from: string; to: string }[];
  free?: { day: string; from: string; to: string }[];
  /** orario di lavoro e durata minima usati per calcolare gli slot (mostrati a chi riceve) */
  hours?: { from: string; to: string; minSlot: number };
};
export type TaskShare = { title: string; items: { t: string; done: boolean }[] };
export type NoteShare = { title: string; text: string };
/** Proposta di orari per un incontro: chi riceve vota gli orari che gli vanno bene. */
export type SlotsShare = { title: string; durationMin: number; options: { id: string; day: string; time: string; votes: string[] }[]; confirmed?: string };
/** Invito a un evento: chi riceve risponde partecipo / forse / non partecipo. */
export type RsvpAnswer = 'yes' | 'maybe' | 'no';
export type EventShare = { title: string; day: string; time: string; durationMin: number; place?: string; description?: string; rsvp: Record<string, RsvpAnswer> };
/** Proposta di un servizio a pagamento mandata in chat da un professionista: chi riceve la paga e la prenota senza uscire dalla chat. */
export type OfferShare = { title: string; desc?: string; price: number; startsAt: number; durationMin: number; mode: 'online' | 'presenza'; place?: string; /** chi l'ha prenotata e l'iscrizione collegata */ booked?: { by: string; enrId: string } };
/** Richiesta di documenti: chi riceve li manda uno alla volta (da LifeDrive); ogni voce si segna da sola quando è inviata. */
export type DocRequest = { title: string; items: { id: string; name: string; sentAs?: string }[] };
/** Appunti presi da Theia durante la call: la trascrizione contiene solo ciò che ogni persona ha consentito di trascrivere. */
export type CallRecord = { theia: boolean; /** chi ha attivato Theia e quando: lo vedono tutti i partecipanti */ theiaBy?: string; theiaAt?: number; transcript: TLine[]; notes?: CallNotes; savedNoteId?: string; /** messaggi scritti durante la call (non compaiono nella chat) */ chat?: { id: string; from: string; text: string; ts: number }[] };
export type Poll = { q: string; multi: boolean; options: { id: string; t: string; votes: string[] }[] };

/** Messaggi dei LifeClub: domanda/risposta/annuncio collegati a una lezione (link che apre il contenuto al punto giusto). */
export type ClubMsgMeta = {
  kind: 'question' | 'answer' | 'announce' | 'content';
  courseId?: string; lessonId?: string; lessonTitle?: string;
  /** es. «Lezione 3 · 3:42» */
  label?: string;
  sec?: number; page?: number; para?: number;
  /** commento gemello nello store dei club */
  commentId?: string;
};

export type ChatMessage = {
  id: string;
  chatId: string;
  from: string;
  kind: MsgKind;
  text?: string;
  ts: number;
  status: MsgStatus;
  replyTo?: string;
  reactions?: Record<string, string>; // persona -> emoji
  starredBy?: string[];
  edited?: boolean;
  deletedForAll?: boolean;
  hiddenFor?: string[];
  forwarded?: boolean;
  /** risposta a un recap: il momento a cui si risponde (foto, video o testo) */
  storyReply?: { author: string; kind: 'photo' | 'video' | 'text'; uri?: string; text?: string; bg?: [string, string]; mine: boolean };
  media?: Media;
  location?: { lat: number; lng: number; label?: string };
  contact?: { name: string; phone?: string };
  poll?: Poll;
  /** adesivo di Theia: espressione e colore (quello di chi lo manda) */
  sticker?: { expr: import('@/lib/mascot').Expression; color: string; label?: string };
  agenda?: AgendaShare;
  taskList?: TaskShare;
  noteShare?: NoteShare;
  slots?: SlotsShare;
  event?: EventShare;
  offer?: OfferShare;
  docReq?: DocRequest;
  /** call di gruppo (programmata o istantanea) con conferme, invitati e presenti */
  call?: CallShare;
  /** appunti di Theia e trascrizione della call */
  callRecord?: CallRecord;
  /** persone che hanno importato la scheda (agenda/task/nota) nel proprio piano */
  importedBy?: string[];
  expiresAt?: number;
  /** LifeClub: collegamento alla lezione e messaggio fissato dal creatore */
  club?: ClubMsgMeta;
  pinned?: boolean;
  /** secondi dopo cui sparisce */
  ttl?: number;
  /** foto o video da vedere una volta sola; `played` = già aperta; `rid` = id sul server */
  viewOnce?: boolean;
  /** quante volte si può aprire (1-3) e quante ne restano a chi la riceve */
  maxViews?: number;
  left?: number;
  played?: boolean;
  rid?: string;
};

export type Chat = {
  id: string; // dm:<nome>, g:<id> oppure club:<clubId>
  type: 'dm' | 'group' | 'club';
  /** solo type 'club': il LifeClub a cui appartiene la chat (permessi di scrittura nello store dei club) */
  clubId?: string;
  name: string;
  members: string[];
  admins: string[];
  description?: string;
  pinned?: boolean;
  archived?: boolean;
  mutedUntil?: number;
  markedUnread?: boolean;
  disappearingSec?: number; // 0/undefined = off
  /** il timer usato dall'altra persona nel suo ultimo messaggio */
  peerTtl?: number;
  wallpaper?: string;
  draft?: string;
  lastRead: number; // timestamp dell'ultimo messaggio visto
  blocked?: boolean;
  createdAt: number;
};

export type ChatSettings = {
  readReceipts: boolean;
  enterSends: boolean;
  fontSize: 'S' | 'M' | 'L';
  mediaAutoDownload: boolean;
  defaultDisappearingSec: number;
  wallpaper: string;
};

export const DAY = 86400000;
export const EDIT_WINDOW = 15 * 60 * 1000;
export const DELETE_ALL_WINDOW = 2 * 24 * 3600 * 1000;
/** Reazioni: icone SVG (id) invece di emoji. */
export const REACTIONS = ['like', 'heart', 'smile', 'wow', 'sad', 'check'] as const;
const legacy: Record<string, string> = { '\u{1F44D}': 'like', '\u2764\uFE0F': 'heart', '\u2764': 'heart', '\u{1F602}': 'smile', '\u{1F62E}': 'wow', '\u{1F622}': 'sad', '\u{1F64F}': 'check' };
export const reactionIcon = (r: string) => (legacy[r] ?? r);

export const dmId = (name: string) => `dm:${name}`;
export const groupChatId = (id: string | number) => `g:${id}`;
export const clubChatId = (clubId: string) => `club:${clubId}`;

type ChatState = {
  chats: Record<string, Chat>;
  messages: Record<string, ChatMessage[]>;
  settings: ChatSettings;
  blocked: string[];

  ensureDm: (name: string, me: string) => string;
  createGroup: (name: string, members: string[], me: string, description?: string) => string;
  /** crea (se manca) il canale di un LifeClub nelle chat */
  ensureClubChat: (clubId: string, name: string, owner: string, me: string, description?: string) => string;
  patchChat: (id: string, p: Partial<Chat>) => void;
  deleteChat: (id: string) => void;
  clearChat: (id: string, keepStarred?: boolean) => void;
  markRead: (id: string, me: string) => void;
  setSettings: (p: Partial<ChatSettings>) => void;

  send: (id: string, me: string, m: Partial<ChatMessage> & { kind: MsgKind }) => string;
  receive: (id: string, from: string, m: Partial<ChatMessage> & { kind: MsgKind }) => string;
  patchMsg: (id: string, mid: string, p: Partial<ChatMessage>) => void;
  deleteForMe: (id: string, mids: string[], me: string) => void;
  deleteForAll: (id: string, mid: string) => void;
  editMsg: (id: string, mid: string, text: string) => void;
  react: (id: string, mid: string, me: string, emoji: string | null) => void;
  toggleStar: (id: string, mids: string[], me: string) => boolean;
  forward: (toIds: string[], msgs: ChatMessage[], me: string) => void;
  votePoll: (id: string, mid: string, optId: string, me: string) => void;
  voteSlot: (id: string, mid: string, optId: string, me: string) => void;
  confirmSlot: (id: string, mid: string, optId: string, me: string) => void;
  rsvpEvent: (id: string, mid: string, who: string, answer: RsvpAnswer | null) => void;
  markImported: (id: string, mid: string, me: string) => void;
  addMembers: (id: string, names: string[], me: string) => void;
  removeMember: (id: string, name: string, me: string) => void;
  leaveGroup: (id: string, me: string) => void;
  setAdmin: (id: string, name: string, on: boolean) => void;
  setDisappearing: (id: string, sec: number, me: string) => void;
  /** il timer scelto dall'altra persona vale anche per me */
  followTimer: (id: string, ttl: number, who: string) => void;
  block: (name: string, on: boolean) => void;
  purgeExpired: () => void;
  reset: () => void;
};

const defaultSettings: ChatSettings = { readReceipts: true, enterSends: false, fontSize: 'M', mediaAutoDownload: true, defaultDisappearingSec: 0, wallpaper: 'default' };

const initial = { chats: {} as Record<string, Chat>, messages: {} as Record<string, ChatMessage[]>, settings: defaultSettings, blocked: [] as string[] };

const sys = (chatId: string, text: string): ChatMessage => ({ id: uid(), chatId, from: 'system', kind: 'system', text, ts: Date.now(), status: 'read' });

export const useChat = create<ChatState>()(
  persisted<ChatState>('chat', (set, get) => ({
    ...initial,

    ensureDm: (name, me) => {
      const id = dmId(name);
      if (!get().chats[id]) set((s) => ({ chats: { ...s.chats, [id]: { id, type: 'dm', name, members: [me, name], admins: [], lastRead: Date.now(), createdAt: Date.now(), disappearingSec: s.settings.defaultDisappearingSec || undefined } } }));
      return id;
    },
    createGroup: (name, members, me, description) => {
      const gid = `g:${uid()}`;
      const chat: Chat = { id: gid, type: 'group', name, members: [me, ...members.filter((m) => m !== me)], admins: [me], description, lastRead: Date.now(), createdAt: Date.now() };
      set((s) => ({ chats: { ...s.chats, [gid]: chat }, messages: { ...s.messages, [gid]: [sys(gid, `${me} ha creato il gruppo "${name}"`)] } }));
      return gid;
    },
    ensureClubChat: (clubId, name, owner, me, description) => {
      const id = clubChatId(clubId);
      const cur = get().chats[id];
      if (cur) { if (cur.name !== name || cur.archived) set((s) => ({ chats: { ...s.chats, [id]: { ...s.chats[id], name, archived: false } } })); return id; }
      const chat: Chat = { id, type: 'club', clubId, name, members: [...new Set([owner, me])], admins: [owner], description, lastRead: Date.now(), createdAt: Date.now() };
      set((s) => ({ chats: { ...s.chats, [id]: chat }, messages: { ...s.messages, [id]: [sys(id, `Benvenuto nel canale di «${name}»`)] } }));
      return id;
    },
    patchChat: (id, p) => set((s) => (s.chats[id] ? { chats: { ...s.chats, [id]: { ...s.chats[id], ...p } } } : s)),
    deleteChat: (id) => set((s) => { const chats = { ...s.chats }; const messages = { ...s.messages }; delete chats[id]; delete messages[id]; return { chats, messages }; }),
    clearChat: (id, keepStarred) => set((s) => ({ messages: { ...s.messages, [id]: (s.messages[id] ?? []).filter((m) => keepStarred && m.starredBy?.length) } })),
    markRead: (id, me) => {
      const msgs = get().messages[id] ?? [];
      const last = lastMessage(msgs);
      const chat = get().chats[id];
      if (!chat) return;
      const lastTs = last?.ts ?? Date.now();
      if (chat.lastRead >= lastTs && !chat.markedUnread) return;
      set((s) => ({
        chats: { ...s.chats, [id]: { ...s.chats[id], lastRead: Math.max(lastTs, Date.now()), markedUnread: false } },
        // ho letto i messaggi altrui: niente da cambiare; (i miei restano come sono)
        messages: s.messages,
      }));
      void me;
    },
    setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),

    send: (id, me, m) => {
      const chat = get().chats[id];
      const mid = uid();
      const sec = chat?.disappearingSec;
      const msg: ChatMessage = { ...m, id: mid, chatId: id, from: me, kind: m.kind, ts: Date.now(), status: 'sent', ttl: sec || undefined, expiresAt: sec ? Date.now() + sec * 1000 : undefined };
      set((s) => ({
        messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), msg] },
        chats: s.chats[id] ? { ...s.chats, [id]: { ...s.chats[id], draft: '', lastRead: Date.now(), archived: false } } : s.chats,
      }));
      if (linkChatFile(get().chats[id], msg) && m.kind === 'image') { const u = m.media!.uri; void import('@/lib/driveTagAi').then((x) => x.autoTagUri(u)).catch(() => {}); }
      return mid;
    },
    receive: (id, from, m) => {
      const mid = uid();
      const sec = get().chats[id]?.disappearingSec;
      const msg: ChatMessage = { ...m, id: mid, chatId: id, from, kind: m.kind, ts: m.ts ?? Date.now(), status: 'read', expiresAt: 'expiresAt' in m ? m.expiresAt : sec ? Date.now() + sec * 1000 : undefined };
      set((s) => ({ messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), msg] } }));
      linkChatFile(get().chats[id], msg);
      return mid;
    },
    patchMsg: (id, mid, p) => set((s) => ({ messages: { ...s.messages, [id]: (s.messages[id] ?? []).map((m) => (m.id === mid ? { ...m, ...p } : m)) } })),
    deleteForMe: (id, mids, me) => set((s) => ({ messages: { ...s.messages, [id]: (s.messages[id] ?? []).map((m) => (mids.includes(m.id) ? { ...m, hiddenFor: [...(m.hiddenFor ?? []), me] } : m)) } })),
    deleteForAll: (id, mid) => set((s) => ({ messages: { ...s.messages, [id]: (s.messages[id] ?? []).map((m) => (m.id === mid ? { ...m, deletedForAll: true, text: undefined, media: undefined, location: undefined, contact: undefined, poll: undefined, agenda: undefined, taskList: undefined, noteShare: undefined, slots: undefined, event: undefined, reactions: undefined, starredBy: undefined } : m)) } })),
    editMsg: (id, mid, text) => set((s) => ({ messages: { ...s.messages, [id]: (s.messages[id] ?? []).map((m) => (m.id === mid ? { ...m, text, edited: true } : m)) } })),
    react: (id, mid, me, emoji) => set((s) => ({
      messages: {
        ...s.messages,
        [id]: (s.messages[id] ?? []).map((m) => {
          if (m.id !== mid) return m;
          const r = { ...(m.reactions ?? {}) };
          if (!emoji || (r[me] && reactionIcon(r[me]) === emoji)) delete r[me]; else r[me] = emoji;
          return { ...m, reactions: r };
        }),
      },
    })),
    toggleStar: (id, mids, me) => {
      const msgs = get().messages[id] ?? [];
      const allStarred = mids.every((x) => msgs.find((m) => m.id === x)?.starredBy?.includes(me));
      set((s) => ({
        messages: {
          ...s.messages,
          [id]: (s.messages[id] ?? []).map((m) => {
            if (!mids.includes(m.id)) return m;
            const cur = m.starredBy ?? [];
            return { ...m, starredBy: allStarred ? cur.filter((x) => x !== me) : cur.includes(me) ? cur : [...cur, me] };
          }),
        },
      }));
      return !allStarred;
    },
    forward: (toIds, msgs, me) => {
      toIds.forEach((to) => {
        msgs.filter((m) => !m.viewOnce).forEach((m) => {
          get().send(to, me, { kind: m.kind, text: m.text, media: m.media, location: m.location, contact: m.contact, poll: m.poll ? { ...m.poll, options: m.poll.options.map((o) => ({ ...o, votes: [] })) } : undefined, agenda: m.agenda, taskList: m.taskList, noteShare: m.noteShare, slots: m.slots ? { ...m.slots, confirmed: undefined, options: m.slots.options.map((o) => ({ ...o, votes: [] })) } : undefined, event: m.event ? { ...m.event, rsvp: {} } : undefined, offer: m.offer ? { ...m.offer, booked: undefined } : undefined, docReq: m.docReq ? { ...m.docReq, items: m.docReq.items.map((i) => ({ id: i.id, name: i.name })) } : undefined, forwarded: true });
        });
      });
    },
    votePoll: (id, mid, optId, me) => set((s) => ({
      messages: {
        ...s.messages,
        [id]: (s.messages[id] ?? []).map((m) => {
          if (m.id !== mid || !m.poll) return m;
          const options = m.poll.options.map((o) => {
            const has = o.votes.includes(me);
            if (o.id === optId) return { ...o, votes: has ? o.votes.filter((v) => v !== me) : [...o.votes, me] };
            return m.poll!.multi ? o : { ...o, votes: o.votes.filter((v) => v !== me) };
          });
          return { ...m, poll: { ...m.poll, options } };
        }),
      },
    })),
    voteSlot: (id, mid, optId, me) => set((s) => ({
      messages: { ...s.messages, [id]: (s.messages[id] ?? []).map((m) => (m.id !== mid || !m.slots ? m : { ...m, slots: { ...m.slots, options: m.slots.options.map((o) => (o.id === optId ? { ...o, votes: o.votes.includes(me) ? o.votes.filter((v) => v !== me) : [...o.votes, me] } : o)) } })) },
    })),
    confirmSlot: (id, mid, optId, me) => set((s) => {
      const list = s.messages[id] ?? [];
      const m = list.find((x) => x.id === mid);
      const o = m?.slots?.options.find((x) => x.id === optId);
      if (!m || !o) return s;
      const note = sys(id, `${me} ha confermato "${m.slots!.title}": ${o.day} alle ${o.time}`);
      return { messages: { ...s.messages, [id]: [...list.map((x) => (x.id === mid ? { ...x, slots: { ...x.slots!, confirmed: optId } } : x)), note] } };
    }),
    rsvpEvent: (id, mid, who, answer) => set((s) => ({
      messages: { ...s.messages, [id]: (s.messages[id] ?? []).map((m) => {
        if (m.id !== mid || !m.event) return m;
        const rsvp = { ...m.event.rsvp };
        if (answer) rsvp[who] = answer; else delete rsvp[who];
        return { ...m, event: { ...m.event, rsvp } };
      }) },
    })),
    markImported: (id, mid, me) => set((s) => ({ messages: { ...s.messages, [id]: (s.messages[id] ?? []).map((m) => (m.id === mid ? { ...m, importedBy: [...new Set([...(m.importedBy ?? []), me])] } : m)) } })),
    addMembers: (id, names, me) => set((s) => {
      const c = s.chats[id]; if (!c) return s;
      const add = names.filter((n) => !c.members.includes(n));
      if (!add.length) return s;
      return { chats: { ...s.chats, [id]: { ...c, members: [...c.members, ...add] } }, messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), sys(id, `${me} ha aggiunto ${add.join(', ')}`)] } };
    }),
    removeMember: (id, name, me) => set((s) => {
      const c = s.chats[id]; if (!c) return s;
      return { chats: { ...s.chats, [id]: { ...c, members: c.members.filter((m) => m !== name), admins: c.admins.filter((m) => m !== name) } }, messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), sys(id, `${me} ha rimosso ${name}`)] } };
    }),
    leaveGroup: (id, me) => set((s) => {
      const c = s.chats[id]; if (!c) return s;
      const members = c.members.filter((m) => m !== me);
      const admins = c.admins.filter((m) => m !== me);
      if (members.length && !admins.length) admins.push(members[0]);
      return { chats: { ...s.chats, [id]: { ...c, members, admins, archived: false } }, messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), sys(id, `${me} ha lasciato il gruppo`)] } };
    }),
    setAdmin: (id, name, on) => set((s) => {
      const c = s.chats[id]; if (!c) return s;
      return { chats: { ...s.chats, [id]: { ...c, admins: on ? [...new Set([...c.admins, name])] : c.admins.filter((a) => a !== name) } } };
    }),
    setDisappearing: (id, sec, me) => set((s) => {
      const c = s.chats[id]; if (!c) return s;
      const label = sec === 0 ? 'ha disattivato i messaggi a tempo' : `ha attivato i messaggi a tempo (${timedLabel(sec)})`;
      return { chats: { ...s.chats, [id]: { ...c, disappearingSec: sec || undefined } }, messages: { ...s.messages, [id]: [...(s.messages[id] ?? []), sys(id, `${me} ${label}`)] } };
    }),
    followTimer: (id, ttl, who) => {
      const c = get().chats[id]; if (!c) return; const a = adoptTimer(c, ttl);
      if (a.change !== undefined) get().setDisappearing(id, a.change, who);
      if (a.peerTtl !== (c.peerTtl ?? 0)) get().patchChat(id, { peerTtl: a.peerTtl });
    },
    block: (name, on) => set((s) => ({ blocked: on ? [...new Set([...s.blocked, name])] : s.blocked.filter((b) => b !== name) })),
    purgeExpired: () => {
      const now = Date.now();
      const s = get();
      let changed = false;
      const messages: Record<string, ChatMessage[]> = {}; const gone: ChatMessage[] = [];
      Object.keys(s.messages).forEach((k) => {
        const kept = s.messages[k].filter((m) => !m.expiresAt || m.expiresAt > now);
        if (kept.length !== s.messages[k].length) { changed = true; gone.push(...s.messages[k].filter((m) => m.expiresAt && m.expiresAt <= now)); }
        messages[k] = kept;
      });
      if (!changed) return;
      set({ messages });
      if (gone.some((m) => m.media)) void import('@/social/dmFiles').then((x) => x.forgetFiles(gone)).catch(() => {});
    },
    reset: () => set({ ...initial }),
  })),
);

/* ---------- selettori ---------- */
export const visibleMsgs = (msgs: ChatMessage[] | undefined, me: string) => (msgs ?? []).filter((m) => !m.hiddenFor?.includes(me) && (!m.expiresAt || m.expiresAt > Date.now()));

export const isMuted = (c: Chat) => !!c.mutedUntil && c.mutedUntil > Date.now();

export function unreadCount(chat: Chat, msgs: ChatMessage[] | undefined, me: string) {
  return (msgs ?? []).filter((m) => m.from !== me && m.kind !== 'system' && m.ts > chat.lastRead && !m.hiddenFor?.includes(me)).length;
}

export function totalUnread(me: string): number {
  const s = useChat.getState();
  let n = 0;
  Object.values(s.chats).forEach((c) => {
    if (c.archived && isMuted(c)) return;
    const u = unreadCount(c, s.messages[c.id], me);
    if (u > 0 || c.markedUnread) n++;
  });
  return n;
}

/** Testo breve per anteprima in lista, nelle risposte citate e nelle ricerche (vedi '@/lib/chatList'). */
export const previewOf = (m: ChatMessage): string => previewText(m);

export const fmtDur = fmtDurImpl;

export function fmtClock(ts: number): string {
  return fmtTime(ts);
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export function dayLabel(ts: number): string {
  const d = new Date(ts), now = new Date();
  if (sameDay(d, now)) return 'Oggi';
  const y = new Date(now.getTime() - DAY);
  if (sameDay(d, y)) return 'Ieri';
  if (now.getTime() - ts < 6 * DAY) return weekdayLong(d.getDay());
  return fmtDate(d, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Ora per la lista chat: orario oggi, "Ieri", poi data. */
export function listTime(ts: number): string {
  const d = new Date(ts), now = new Date();
  if (sameDay(d, now)) return fmtClock(ts);
  if (sameDay(d, new Date(now.getTime() - DAY))) return 'Ieri';
  return fmtDate(d, { day: '2-digit', month: '2-digit', year: '2-digit' });
}

export const urlRe = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
