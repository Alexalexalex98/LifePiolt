import { create } from 'zustand';

import { dayKey, minutesToTime, timeToMinutes, uid, weekdayShortDate } from '@/lib/format';
import { persisted } from './persist';

export type Subtask = { t: string; h: number; done: boolean; type: 'lavoro' | 'piacere'; doneAt?: string };
export type Task = { id: string; /** id del workspace: task di lavoro */ team?: string; t: string; done?: boolean; urgent?: boolean; due?: string; doneAt?: string; recurring?: 'none' | 'daily' | 'weekly'; subtasks?: Subtask[]; /** contatto da chiamare per questo task (es. il tuo dentista) */ contact?: { name: string; phone?: string }; /** lista (es. della spesa) con eventuali foto */ list?: { items: { id: string; t: string; done?: boolean }[]; photos?: string[] }; /** quando vuoi l'appuntamento, per la chiamata */ callWhen?: string; /** tempo dedicato (avvia / pausa) */ timer?: { acc: number; since?: number }; /** minuti totali di lavoro scelti per la sessione di concentrazione */ focusMin?: number };
/** metric/target/period (opzionali): obiettivo collegato ai dati, l'avanzamento si calcola da solo (vedi lib/goalData.ts). */
export type Goal = { id: string; t: string; p: number; hist?: { d: string; p: number }[]; metric?: 'workouts' | 'steps' | 'sleep' | 'mindful' | 'exercise' | 'savings'; target?: number; period?: 'week' | 'month' };
/** rule (opzionale): chiave della proposta e, se ha un orario, la notifica locale da pianificare (vedi lib/automationRuntime.ts). */
export type AutoNotify = { kind: 'daily' | 'weekly'; hour: number; minute: number; weekday?: number; title: string; body: string };
export type Automation = { id: string; t: string; on: boolean; rule?: { key: string; notify?: AutoNotify } };
export type Note = { id: string; text: string; date: string };
/** Il messaggio con cui un file è passato in chat: il file è uno solo, la chat e LifeDrive mostrano lo stesso. */
export type ChatRef = { id: string; mid: string; who: string; ts: number };
export type DriveFile = { id: string; /** le chat in cui è passato */ chats?: ChatRef[]; n: string; s: string; folder: string; date: string; uri?: string; /** solo cartella «Progetti»: i titoli dalla radice alla task a cui appartiene il file */ path?: string[]; /** foto o video caricati nell'app: stanno tutti nella scheda «Foto», qualunque sia la cartella */ photo?: boolean; /** da dove arriva (Pasto, Frigo, Scontrino, Chat, Theia…) */ src?: string; /** il file originale (prima della copia in LifeDrive), per non salvarlo due volte */ orig?: string; /** la sezione o il contenuto: Finanza personale, Bollette, Cibo… (vedi lib/driveTag.ts) */ tag?: string; /** il tag è già stato verificato guardando il contenuto */ tagChecked?: boolean };
/** Una foto o un video: la scheda «Foto» li raccoglie tutti. */
export const isPhoto = (f: DriveFile): boolean => f.folder === 'Foto' || f.folder === 'Video' || !!f.photo;
const PHOTO_SRC: Record<string, string> = { Pasto: 'Cibo', Frigo: 'Frigo', Scontrino: 'Scontrini', Chat: 'Chat', Theia: 'Caricate da Theia', Esercizio: 'Allenamento', Task: 'Task' };
/** La categoria di una foto, per il menu di LifeDrive (anche per quelle vecchie, dal nome «Foto · Frigo · …»). */
export function photoSource(f: DriveFile): string {
  if (f.tag) return f.tag;
  const raw = f.src ?? /^(?:Foto|Video) · ([^·]+) ·/.exec(f.n)?.[1]?.trim();
  if (raw) return PHOTO_SRC[raw] ?? raw;
  return 'Caricate da te';
}
/** dur = durata in minuti (se manca si assumono 60); ref = id dell'iscrizione/prenotazione che l'ha creato. */
/** color = id della tavolozza (lib/calendarColors.ts), se manca vale il colore di default per urgenza/tipo. */
/** team/wid/with/by (solo impegni di LAVORO): id del workspace, id sul server, persone invitate, chi l'ha creato. Senza `team` l'impegno è personale. */
export type CalEvent = { time: string; title: string; important?: boolean; place?: string; reminder?: boolean; dur?: number; ref?: string; color?: string; team?: string; wid?: string; with?: string[]; by?: string; /** riunione di lavoro: in Plan si chiama «Meeting · nome del progetto», non «Lavoro» */ kind?: 'meeting'; /** id del progetto della riunione */ proj?: string };
/** start/end (YYYY-MM-DD, opzionali): se presenti la vacanza compare come fascia nel calendario. */
export type Vacation = { id: string; dest: string; month: string; hotel: string; price: number; days: number; flight: number; start?: string; end?: string };
/** Elemento eliminato di recente (cestino di obiettivi e task, 30 giorni). */
export type TrashItem = { tid: string; kind: 'goal' | 'task'; goal?: Goal; task?: Task; idx: number; at: number };
export const TRASH_DAYS = 30;
const freshTrash = (l: TrashItem[]) => l.filter((x) => Date.now() - x.at < TRASH_DAYS * 86400000);
export type ChatMsg = { who: 'me' | 'ai'; text: string };

export const driveFolders = ['Documenti', 'Ricevute', 'Salute', 'Foto', 'Lavoro', 'Altro'];
export const driveFolderColors: Record<string, string> = { Documenti: '#7bb8e0', Ricevute: '#e0c97b', Garanzie: '#22c55e', Chat: '#5b8def', Salute: '#ff9d9d', Foto: '#b96bff', Video: '#6ec9dd', Progetti: '#6bd0c0', Lavoro: '#7be0b0', 'Bollette e fatture': '#e0b97b', Altro: '#8e98a8' };

export function detectFileFolder(name: string): string {
  const low = name.toLowerCase();
  if (/\.(jpg|jpeg|png|heic|gif)$/.test(low)) return 'Foto';
  if (/contratto|locazione|affitto|accordo|documento|id[a-z]?\b/.test(low)) return 'Documenti';
  if (/garanzi[ae]|warranty/.test(low)) return 'Garanzie';
  if (/ricevuta|fattura|scontrino/.test(low)) return 'Ricevute';
  if (/referto|analisi|esame|medic|cassa malati/.test(low)) return 'Salute';
  if (/lavoro|stipendio|busta paga|ufficio|colloquio/.test(low)) return 'Lavoro';
  return 'Altro';
}

export const taskIsDone = (t: Task) => (t.subtasks?.length ? t.subtasks.every((s) => s.done) : !!t.done);

type LifeState = {
  tasks: Task[];
  goals: Goal[];
  automations: Automation[];
  notes: Note[];
  drive: DriveFile[];
  events: Record<string, CalEvent[]>;
  vacRange: { start: string; end: string | null; name?: string } | null;
  vacations: Vacation[];
  trash: TrashItem[];
  freeBuffer: number;
  chat: Record<string, ChatMsg[]>;
  activeCat: string;

  addTask: (t: Omit<Task, 'id'>) => void;
  toggleTask: (id: string, v: boolean) => string | null;
  delTask: (id: string) => Task | null;
  restoreTask: (t: Task, idx: number) => void;
  patchTask: (id: string, patch: Partial<Task>) => void;
  toggleSubtask: (id: string, si: number, v: boolean) => void;
  expandSubtask: (id: string, si: number, steps: { t: string; h: number }[]) => void;
  scheduleBreakdown: (id: string, workStart: string, workEnd: string) => { scheduled: number; skipped: number };

  addGoal: (t: string, link?: { metric: NonNullable<Goal['metric']>; target: number; period: NonNullable<Goal['period']> }) => void;
  /** Collega (o scollega con null) un obiettivo a una metrica dei dati. */
  setGoalLink: (id: string, link: { metric: NonNullable<Goal['metric']>; target: number; period: NonNullable<Goal['period']> } | null) => void;
  bumpGoal: (id: string) => number;
  delGoal: (id: string) => void;
  addAuto: (t: string, rule?: Automation['rule']) => string;
  toggleAuto: (id: string, on: boolean) => void;
  renameAuto: (id: string, t: string) => void;
  delAuto: (id: string) => { auto: Automation; idx: number } | null;
  restoreAuto: (a: Automation, idx: number) => void;
  patchGoal: (id: string, patch: { t?: string; p?: number }) => void;
  restoreGoal: (g: Goal, idx: number) => void;

  saveNote: (id: string | null, text: string) => void;
  delNote: (id: string) => { note: Note; idx: number } | null;
  restoreNote: (n: Note, idx: number) => void;

  addFile: (f: Omit<DriveFile, 'id'> & { id?: string }) => void;
  delFile: (id: string) => void;
  restoreFile: (f: DriveFile) => void;

  addEvent: (day: string, ev: CalEvent, weeklyUntil?: string) => number;
  delEvent: (day: string, idx: number) => CalEvent | null;
  restoreEvent: (day: string, idx: number, ev: CalEvent) => void;
  toggleReminder: (day: string, idx: number) => boolean;
  patchEvent: (day: string, idx: number, patch: Partial<CalEvent>) => void;
  addEvents: (day: string, evs: CalEvent[]) => void;

  setVacRange: (r: LifeState['vacRange']) => void;
  addVacation: (v: Omit<Vacation, 'id'>) => void;
  delVacation: (id: string) => void;
  patchVacation: (id: string, patch: Partial<Omit<Vacation, 'id'>>) => void;
  restoreVacation: (v: Vacation, idx: number) => void;

  /** Ripristina dal cestino un obiettivo o un task eliminato di recente. */
  restoreFromTrash: (tid: string) => boolean;
  purgeTrash: (tid?: string) => void;

  pushChat: (cat: string, m: ChatMsg) => void;
  setCat: (c: string) => void;
  reset: () => void;
};

const initial = {
  tasks: [] as Task[],
  goals: [] as Goal[],
  automations: [] as Automation[],
  notes: [] as Note[],
  drive: [] as DriveFile[],
  events: {} as Record<string, CalEvent[]>,
  vacRange: null as LifeState['vacRange'],
  vacations: [] as Vacation[],
  trash: [] as TrashItem[],
  freeBuffer: 30,
  chat: {} as Record<string, ChatMsg[]>,
  activeCat: 'General',
};

export const useLife = create<LifeState>()(
  persisted<LifeState>('life', (set, get) => ({
    ...initial,

    addTask: (t) => set((s) => ({ tasks: [...s.tasks, { id: uid(), ...t }] })),
    toggleTask: (id, v) => {
      let note: string | null = null;
      set((s) => {
        const tasks = s.tasks.map((t) => (t.id === id ? { ...t, done: v, doneAt: v ? dayKey() : undefined } : t));
        const cur = s.tasks.find((t) => t.id === id);
        if (v && cur?.recurring && cur.recurring !== 'none') {
          tasks.push({ id: uid(), t: cur.t, done: false, recurring: cur.recurring });
          note = `Task completato · nuova occorrenza aggiunta (${cur.recurring === 'daily' ? 'domani' : 'settimana prossima'})`;
        }
        return { tasks };
      });
      return note;
    },
    delTask: (id) => {
      const idx = get().tasks.findIndex((x) => x.id === id);
      const t = idx >= 0 ? get().tasks[idx] : null;
      set((s) => ({ tasks: s.tasks.filter((x) => x.id !== id), trash: t ? [{ tid: uid(), kind: 'task' as const, task: t, idx, at: Date.now() }, ...freshTrash(s.trash ?? [])] : s.trash }));
      return t;
    },
    restoreTask: (t, idx) => set((s) => { const a = s.tasks.slice(); if (a.some((x) => x.id === t.id)) return {}; a.splice(Math.min(idx, a.length), 0, t); return { tasks: a, trash: (s.trash ?? []).filter((x) => x.task?.id !== t.id) }; }),
    patchTask: (id, patch) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
    toggleSubtask: (id, si, v) =>
      set((s) => ({ tasks: s.tasks.map((t) => (t.id === id && t.subtasks ? { ...t, subtasks: t.subtasks.map((x, i) => (i === si ? { ...x, done: v, doneAt: v ? dayKey() : undefined } : x)) } : t)) })),
    expandSubtask: (id, si, steps) =>
      set((s) => ({
        tasks: s.tasks.map((t) => {
          if (t.id !== id || !t.subtasks) return t;
          const orig = t.subtasks[si];
          const subs = t.subtasks.slice();
          subs.splice(si, 1, ...steps.map((x) => ({ t: x.t, h: x.h, done: false, type: orig.type })));
          return { ...t, subtasks: subs };
        }),
      })),
    scheduleBreakdown: (id, workStart, workEnd) => {
      const s = get();
      const t = s.tasks.find((x) => x.id === id);
      if (!t?.subtasks) return { scheduled: 0, skipped: 0 };
      const day = dayKey();
      const ws = timeToMinutes(workStart), we = timeToMinutes(workEnd);
      let cw = ws, cl = we + s.freeBuffer, scheduled = 0, skipped = 0;
      const add: CalEvent[] = [];
      t.subtasks.forEach((st) => {
        if (st.done) return;
        const dur = Math.round(st.h * 60);
        if (st.type === 'piacere') { add.push({ time: minutesToTime(cl), title: st.t }); cl += dur; scheduled++; }
        else if (cw + dur <= we) { add.push({ time: minutesToTime(cw), title: st.t }); cw += dur; scheduled++; }
        else skipped++;
      });
      set((st) => ({ events: { ...st.events, [day]: [...(st.events[day] || []), ...add] } }));
      return { scheduled, skipped };
    },

    addGoal: (t, link) => set((s) => ({ goals: [...s.goals, { id: uid(), t, p: 0, hist: [{ d: dayKey(), p: 0 }], ...(link ?? {}) }] })),
    setGoalLink: (id, link) => set((s) => ({ goals: s.goals.map((g) => { if (g.id !== id) return g; const { metric: _m, target: _t, period: _p, ...rest } = g; void _m; void _t; void _p; return link ? { ...rest, ...link } : rest; }) })),
    bumpGoal: (id) => {
      let p = 0;
      set((s) => ({ goals: s.goals.map((g) => { if (g.id !== id) return g; p = Math.min(100, g.p + 5); const today = dayKey(); const hist = (g.hist ?? []).filter((h) => h.d !== today); return { ...g, p, hist: [...hist, { d: today, p }].slice(-120) }; }) }));
      return p;
    },
    delGoal: (id) => set((s) => {
      const idx = s.goals.findIndex((g) => g.id === id);
      if (idx < 0) return {};
      return { goals: s.goals.filter((g) => g.id !== id), trash: [{ tid: uid(), kind: 'goal' as const, goal: s.goals[idx], idx, at: Date.now() }, ...freshTrash(s.trash ?? [])] };
    }),
    addAuto: (t, rule) => {
      const id = uid();
      set((s) => ({ automations: [...s.automations, { id, t, on: true, ...(rule ? { rule } : {}) }] }));
      return id;
    },
    toggleAuto: (id, on) => set((s) => ({ automations: s.automations.map((a) => (a.id === id ? { ...a, on } : a)) })),
    renameAuto: (id, t) => set((s) => ({ automations: s.automations.map((a) => (a.id === id ? { ...a, t } : a)) })),
    delAuto: (id) => {
      const idx = get().automations.findIndex((a) => a.id === id);
      if (idx < 0) return null;
      const auto = get().automations[idx];
      set((s) => ({ automations: s.automations.filter((a) => a.id !== id) }));
      return { auto, idx };
    },
    restoreAuto: (a, idx) => set((s) => { const l = s.automations.slice(); l.splice(Math.min(idx, l.length), 0, a); return { automations: l }; }),
    patchGoal: (id, patch) => set((s) => ({
      goals: s.goals.map((g) => {
        if (g.id !== id) return g;
        const next: Goal = { ...g };
        if (patch.t != null) next.t = patch.t;
        if (patch.p != null) {
          const p = Math.max(0, Math.min(100, Math.round(patch.p)));
          const today = dayKey();
          next.p = p;
          next.hist = [...(g.hist ?? []).filter((h) => h.d !== today), { d: today, p }].slice(-120);
        }
        return next;
      }),
    })),
    restoreGoal: (g, idx) => set((s) => { const l = s.goals.slice(); if (l.some((x) => x.id === g.id)) return {}; l.splice(Math.min(idx, l.length), 0, g); return { goals: l, trash: (s.trash ?? []).filter((x) => x.goal?.id !== g.id) }; }),

    saveNote: (id, text) =>
      set((s) => (id ? { notes: s.notes.map((n) => (n.id === id ? { ...n, text } : n)) } : { notes: [...s.notes, { id: uid(), text, date: weekdayShortDate() }] })),
    delNote: (id) => {
      const idx = get().notes.findIndex((n) => n.id === id);
      if (idx < 0) return null;
      const note = get().notes[idx];
      set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
      return { note, idx };
    },
    restoreNote: (n, idx) => set((s) => { const a = s.notes.slice(); a.splice(idx, 0, n); return { notes: a }; }),

    addFile: (f) => set((s) => ({ drive: [...s.drive, { id: uid(), ...f }] })),
    delFile: (id) => set((s) => ({ drive: s.drive.filter((f) => f.id !== id) })),
    restoreFile: (f) => set((s) => (s.drive.some((x) => x.id === f.id) ? s : { drive: [...s.drive, f] })),

    addEvent: (day, ev, weeklyUntil) => {
      let count = 1;
      set((s) => {
        const events = { ...s.events, [day]: [...(s.events[day] || []), ev] };
        if (weeklyUntil) {
          const d = new Date(day + 'T00:00:00');
          const end = new Date(weeklyUntil + 'T00:00:00');
          d.setDate(d.getDate() + 7);
          while (d <= end) {
            const k = dayKey(d);
            events[k] = [...(events[k] || []), { ...ev }];
            count++;
            d.setDate(d.getDate() + 7);
          }
        }
        return { events };
      });
      return count;
    },
    delEvent: (day, idx) => {
      const list = get().events[day] || [];
      const ev = list[idx];
      if (!ev) return null;
      set((s) => ({ events: { ...s.events, [day]: list.filter((_, i) => i !== idx) } }));
      return ev;
    },
    restoreEvent: (day, idx, ev) => set((s) => { const l = (s.events[day] || []).slice(); l.splice(idx, 0, ev); return { events: { ...s.events, [day]: l } }; }),
    patchEvent: (day, idx, patch) => set((st) => ({ events: { ...st.events, [day]: (st.events[day] ?? []).map((e, i) => (i === idx ? { ...e, ...patch } : e)) } })),
    toggleReminder: (day, idx) => {
      let on = false;
      set((s) => ({ events: { ...s.events, [day]: (s.events[day] || []).map((e, i) => { if (i !== idx) return e; on = !e.reminder; return { ...e, reminder: on }; }) } }));
      return on;
    },
    addEvents: (day, evs) =>
      set((s) => {
        const cur = s.events[day] || [];
        const fresh = evs.filter((e) => !cur.some((c) => c.time === e.time && c.title === e.title));
        return { events: { ...s.events, [day]: [...cur, ...fresh] } };
      }),

    setVacRange: (r) => set({ vacRange: r }),
    // una vacanza salvata senza date prende quelle dell'intervallo scelto nel Plan, così compare nel calendario
    addVacation: (v) => set((s) => {
      const r = s.vacRange;
      const dated = !v.start && r?.end ? { start: r.start, end: r.end } : {};
      return { vacations: [{ id: uid(), ...dated, ...v }, ...s.vacations] };
    }),
    delVacation: (id) => set((s) => ({ vacations: s.vacations.filter((v) => v.id !== id) })),
    patchVacation: (id, patch) => set((s) => ({ vacations: s.vacations.map((v) => (v.id === id ? { ...v, ...patch } : v)) })),
    restoreVacation: (v, idx) => set((s) => { const l = s.vacations.slice(); if (l.some((x) => x.id === v.id)) return {}; l.splice(Math.min(idx, l.length), 0, v); return { vacations: l }; }),

    restoreFromTrash: (tid) => {
      const it = (get().trash ?? []).find((x) => x.tid === tid);
      if (!it) return false;
      if (it.kind === 'goal' && it.goal) get().restoreGoal(it.goal, it.idx);
      else if (it.kind === 'task' && it.task) get().restoreTask(it.task, it.idx);
      set((s) => ({ trash: (s.trash ?? []).filter((x) => x.tid !== tid) }));
      return true;
    },
    purgeTrash: (tid) => set((s) => ({ trash: tid ? (s.trash ?? []).filter((x) => x.tid !== tid) : [] })),

    pushChat: (cat, m) => set((s) => ({ chat: { ...s.chat, [cat]: [...(s.chat[cat] || []), m].slice(-200) } })),
    setCat: (c) => set({ activeCat: c }),
    reset: () => set({ ...initial }),
  })),
);
