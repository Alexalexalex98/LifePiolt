import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/T';

import { ColorPicker, bandsOnDay, useBands, useCalColors } from '@/components/CalendarViews';
import { confirmDelete } from '@/lib/confirm';
import { alertT } from '@/lib/alert';
import { conflictsWith, nearestFree } from '@/lib/conflicts';
import { vacationOn } from '@/lib/planBooking';
import { Body, Btn, Card, ChipBtn, Empty, H, IconBtn, Input, Item, Link, Pill, Row, RowCard, Select, Sheet, Switch, Toggle, XBtn } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { dayKey, minutesToTime, pad2, timeToMinutes } from '@/lib/format';
import { Icon } from '@/lib/icons';
import { ArrivalAdvice } from '@/components/ArrivalAdvice';
import { decomposeTextToSteps } from '@/lib/taskDecompose';
import { useApp } from '@/store/app';
import { useLife, taskIsDone, type CalEvent, type Task } from '@/store/life';
import { useMemos } from '@/store/memos';
import { useTeams } from '@/store/teams';
import { usePeople } from '@/store/people';
import { useWTasks } from '@/store/tasks';
import { scheduleOf, useWork } from '@/store/work';
import { WORK_COLOR_ID, matchesFilter, newEventId } from '@/lib/workPlan';
import { evRange, fitsInHours, nextFree } from '@/lib/workHours';
import { pushWorkEvent, removeWorkEvent } from '@/lib/teamWork';
import { meetingLabel } from '@/lib/teamMeetings';
import { occursOn, timeStr } from '@/lib/memo';
import { toast } from '@/store/toast';
import { go } from '@/lib/nav';
import { taskIntent } from '@/lib/taskIntent';
import { TaskActionSheet } from '@/components/TaskActions';
import { elapsedMs, fmtElapsed, isRunning, pauseTimer, startTimer } from '@/lib/taskTimer';
import { t as tl, translateText } from '@/i18n/core';
import { fmtDate } from '@/i18n/format';

/* ---------- riga task (Plan e LifeTask) ---------- */

function MoreBtn({ onPress }: { onPress: () => void }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={tl('Altre azioni')} onPress={onPress} hitSlop={10} style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}><Icon name="more" size={20} color={t.muted} /></Pressable>;
}

export function TaskRow({ task, onOpen }: { task: Task; onOpen: (id: string) => void }) {
  const t = useTheme();
  const { toggleTask, delTask, restoreTask, patchTask } = useLife();
  const [actOpen, setActOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dueLabel = task.due ? (() => { const d = Math.round((new Date(task.due + 'T00:00:00').getTime() - new Date(dayKey() + 'T00:00:00').getTime()) / 86400000); return d < 0 ? 'in ritardo' : d === 0 ? 'scade oggi' : d === 1 ? 'scade domani' : `scade tra ${d} giorni`; })() : null;
  const cycleDue = () => {
    // tocco: nessuna scadenza -> oggi -> domani -> tra 3 giorni -> tra una settimana -> nessuna
    const steps = [undefined, 0, 1, 3, 7];
    const cur = task.due ? Math.round((new Date(task.due + 'T00:00:00').getTime() - new Date(dayKey() + 'T00:00:00').getTime()) / 86400000) : undefined;
    const i = steps.findIndex((x) => x === cur);
    const next = steps[(i + 1) % steps.length];
    const d = new Date(); if (next != null) d.setDate(d.getDate() + next);
    patchTask(task.id, { due: next == null ? undefined : dayKey(d) });
    toast(next == null ? 'Scadenza tolta' : next === 0 ? 'Scade oggi' : next === 1 ? 'Scade domani' : `Scade tra ${next} giorni`);
  };
  const remove = () => {
    let removed: Task | null = null;
    let idx = -1;
    confirmDelete(tl('il task «{0}»', task.t), () => { idx = useLife.getState().tasks.findIndex((x) => x.id === task.id); removed = delTask(task.id); }, () => { const r = removed as Task | null; if (r) restoreTask(r, idx); }, { undoMessage: 'Task eliminato' });
  };
  const running = isRunning(task.timer);
  const menuSheet = (
    <Sheet visible={menuOpen} title={task.t} onClose={() => setMenuOpen(false)}>
      <View style={{ gap: 8 }}>
        {task.subtasks?.length || task.done ? null : <Btn icon={running ? 'pause' : 'play'} title={running ? 'Apri il timer in corso' : 'Concentrati su questo task (timer)'} onPress={() => { setMenuOpen(false); go('focus', { id: task.id }); }} />}
        <Btn ghost icon="calendar" title={task.due ? `Scadenza: ${dueLabel}: tocca per cambiarla` : 'Imposta una scadenza (oggi, domani, tra 3 giorni…)'} onPress={cycleDue} />
        <Btn ghost icon="alert" title={task.urgent ? 'Togli l’urgenza' : 'Segna come urgente: lo propongo per primo'} onPress={() => { patchTask(task.id, { urgent: !task.urgent }); toast(!task.urgent ? 'Segnato urgente: lo propongo per primo' : 'Non più urgente'); }} />
        <Btn ghost danger icon="trash" title="Elimina il task" onPress={() => { setMenuOpen(false); remove(); }} />
      </View>
    </Sheet>
  );
  if (task.subtasks?.length) {
    const dc = task.subtasks.filter((s) => s.done).length;
    const totalH = task.subtasks.reduce((s, x) => s + x.h, 0);
    return (
      <Item onPress={() => onOpen(task.id)}>
        <Row>
          <Body style={{ flex: 1, textDecorationLine: dc === task.subtasks.length ? 'line-through' : 'none', opacity: dc === task.subtasks.length ? 0.45 : 1 }}>{task.t}</Body>
          <Row gap={8}>
            <Body small muted>{dc}/{task.subtasks.length} · {totalH}h</Body>
            <MoreBtn onPress={() => setMenuOpen(true)} />
          </Row>
        </Row>
        {menuSheet}
      </Item>
    );
  }
  const smart = taskIntent(task.t).kind !== 'none';
  return (
    <Item>
      <Row>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <Pressable hitSlop={10} onPress={() => { const n = toggleTask(task.id, !task.done); if (n) toast(n); }} accessibilityRole="checkbox" accessibilityState={{ checked: !!task.done }}>
          <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: task.done ? t.positive : t.muted, backgroundColor: task.done ? t.positive : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            {task.done && <Icon name="check" size={14} color={t.bg} stroke={3} />}
          </View>
          </Pressable>
          <Pressable style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }} onPress={() => { if (smart) { setActOpen(true); return; } const n = toggleTask(task.id, !task.done); if (n) toast(n); }} accessibilityRole="button" accessibilityLabel={smart ? tl('Apri le azioni di {0}', task.t) : task.t}>
          <Body style={{ flex: 1, textDecorationLine: task.done ? 'line-through' : 'none', opacity: task.done ? 0.45 : 1 }}>
            {task.t}
            {task.team ? <Text style={{ color: t.accent, fontSize: 12, fontWeight: '800' }}>{'  · '}{tl('Lavoro')}</Text> : null}
            {task.urgent ? <Text style={{ color: t.danger, fontSize: 12, fontWeight: '700' }}>{'  · '}{tl('Urgente')}</Text> : null}
            {dueLabel ? <Text style={{ color: task.due && dueLabel === 'in ritardo' ? t.danger : t.muted, fontSize: 12 }}>{'  · '}{dueLabel}</Text> : null}
            {task.recurring && task.recurring !== 'none' ? <Text style={{ color: t.muted, fontSize: 12 }}>{'  · '}{task.recurring === 'daily' ? 'ogni giorno' : 'ogni settimana'}</Text> : null}
          </Body>
          {smart ? <Icon name="sparkle" size={14} color={t.accent} /> : null}
          </Pressable>
        </View>
        <MoreBtn onPress={() => setMenuOpen(true)} />
      </Row>
      {smart ? <TaskActionSheet taskId={actOpen ? task.id : null} onClose={() => setActOpen(false)} /> : null}
      {menuSheet}
    </Item>
  );
}

/* ---------- nuovo task con scomposizione AI ---------- */
type Draft = { t: string; subtasks: { t: string; h: number; done: boolean; type: 'lavoro' | 'piacere' }[] };

export function SmartTaskSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const addTask = useLife((s) => s.addTask);
  const [text, setText] = useState('');
  const [recurring, setRecurring] = useState<'none' | 'daily' | 'weekly'>('none');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [newStep, setNewStep] = useState('');
  const recLabels = { none: 'Non si ripete', daily: 'Si ripete ogni giorno', weekly: 'Si ripete ogni settimana' } as const;

  const close = () => { setDraft(null); setText(''); setNewStep(''); setRecurring('none'); onClose(); };
  const total = draft ? draft.subtasks.reduce((s, x) => s + x.h, 0) : 0;
  const upd = (fn: (d: Draft) => Draft) => setDraft((d) => (d ? fn(d) : d));

  return (
    <Sheet visible={visible} title={draft ? 'Scomposizione' : 'Nuovo task'} onClose={close}>
      {!draft ? (
        <>
          <Body small bold muted style={{ marginBottom: 6 }}>Cosa devi fare?</Body>
          <Input autoFocus placeholder="Es. Preparare la presentazione per lunedì" value={text} onChangeText={setText} onSubmitEditing={() => { const x = text.trim(); if (!x) return; addTask({ t: x, done: false, recurring }); toast(recurring === 'none' ? 'Task aggiunto' : 'Task ricorrente aggiunto'); close(); }} returnKeyType="done" />
          <Body small bold muted style={{ marginBottom: 6, marginTop: 4 }}>Ripetizione</Body>
          <Select value={recLabels[recurring]} options={Object.values(recLabels)} onChange={(v) => setRecurring((Object.keys(recLabels) as (keyof typeof recLabels)[]).find((k) => recLabels[k] === v) ?? 'none')} />
          <Btn style={{ marginTop: 10 }} icon="plus" title="Aggiungi" onPress={() => { const x = text.trim(); if (!x) return; addTask({ t: x, done: false, recurring }); toast(recurring === 'none' ? 'Task aggiunto' : 'Task ricorrente aggiunto'); close(); }} />
          <Btn ghost icon="sparkle" style={{ marginTop: 8 }} title="Scomponi in passaggi con AI" onPress={() => { const x = text.trim(); if (!x) return; setDraft({ t: x, subtasks: decomposeTextToSteps(x).map((s) => ({ ...s, done: false, type: 'lavoro' as const })) }); }} />
        </>
      ) : (
        <>
          <Body small muted>"{draft.t}" scomposto in {draft.subtasks.length} passaggi più piccoli. Se un passaggio è ancora troppo grande, tocca "Scomponi ulteriormente".</Body>
          {draft.subtasks.map((s, i) => (
            <Item key={i}>
              <Row><Body style={{ flex: 1 }}>{s.t}</Body><XBtn onPress={() => upd((d) => ({ ...d, subtasks: d.subtasks.filter((_, j) => j !== i) }))} /></Row>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                <Input keyboardType="decimal-pad" defaultValue={String(s.h)} style={{ width: 64, padding: 7, marginBottom: 0 }} onChangeText={(v) => upd((d) => ({ ...d, subtasks: d.subtasks.map((x, j) => (j === i ? { ...x, h: parseFloat(v.replace(',', '.')) || 0 } : x)) }))} />
                <Body small muted>h</Body>
                <Pill label="Lavoro" on={s.type === 'lavoro'} onPress={() => upd((d) => ({ ...d, subtasks: d.subtasks.map((x, j) => (j === i ? { ...x, type: 'lavoro' } : x)) }))} />
                <Pill label="Piacere" on={s.type === 'piacere'} onPress={() => upd((d) => ({ ...d, subtasks: d.subtasks.map((x, j) => (j === i ? { ...x, type: 'piacere' } : x)) }))} />
                <Pill label="Scomponi ulteriormente" onPress={() => { upd((d) => { const subs = d.subtasks.slice(); const o = subs[i]; subs.splice(i, 1, ...decomposeTextToSteps(o.t).map((x) => ({ ...x, done: false, type: o.type }))); return { ...d, subtasks: subs }; }); toast('Passaggio scomposto in parti più piccole'); }} />
              </View>
            </Item>
          ))}
          <Row style={{ marginTop: 10 }}>
            <Input flex={1} placeholder="Nuovo passaggio…" value={newStep} onChangeText={setNewStep} style={{ marginBottom: 0 }} />
            <Btn small ghost title="+" onPress={() => { const x = newStep.trim(); if (!x) return; upd((d) => ({ ...d, subtasks: [...d.subtasks, { t: x, h: 1, done: false, type: 'lavoro' }] })); setNewStep(''); }} />
          </Row>
          <Item style={{ marginTop: 10 }}><Row><Body muted>Tempo totale stimato</Body><Body bold>{total}h</Body></Row></Item>
          <Btn style={{ marginTop: 12 }} title="Aggiungi al Task list" onPress={() => { addTask({ t: draft.t, subtasks: draft.subtasks }); toast('Task scomposto e aggiunto'); close(); }} />
        </>
      )}
    </Sheet>
  );
}

/* ---------- dettaglio task scomposto ---------- */
export function TaskBreakdownSheet({ taskId, onClose }: { taskId: string | null; onClose: () => void }) {
  const t = useTheme();
  const task = useLife((s) => s.tasks.find((x) => x.id === taskId));
  const { toggleSubtask, expandSubtask, scheduleBreakdown } = useLife();
  const wh = useApp((s) => s.workHours);
  const subs = task?.subtasks ?? [];
  const totalH = subs.reduce((s, x) => s + x.h, 0);
  const doneH = subs.filter((s) => s.done).reduce((s, x) => s + x.h, 0);
  return (
    <Sheet visible={!!task} title={task?.t ?? ''} onClose={onClose}>
      {task && (
        <>
          <Body small muted>Tempo totale stimato: <Text style={{ fontWeight: '700' }}>{totalH}h</Text> · completato: {doneH}h</Body>
          {subs.map((s, i) => (
            <Item key={i}>
              <Pressable style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} onPress={() => toggleSubtask(task.id, i, !s.done)}>
                <Icon name={s.done ? 'checksquare' : 'square'} size={20} color={s.done ? t.positive : t.muted} />
                <Body style={{ flex: 1, textDecorationLine: s.done ? 'line-through' : 'none', opacity: s.done ? 0.45 : 1 }}>{s.t}</Body>
              </Pressable>
              <Row style={{ marginTop: 4 }}>
                <Body small muted>{s.h}h · {s.type === 'piacere' ? 'Piacere' : 'Lavoro'}</Body>
                {!s.done && <Link onPress={() => { expandSubtask(task.id, i, decomposeTextToSteps(s.t)); toast('Passaggio scomposto in parti più piccole'); }}>scomponi ulteriormente</Link>}
              </Row>
            </Item>
          ))}
          <Btn style={{ marginTop: 14 }} title="Pianifica nel calendario" onPress={() => {
            const r = scheduleBreakdown(task.id, wh.start, wh.end);
            toast(`${r.scheduled} passaggi pianificati oggi${r.skipped ? `, ${r.skipped} non entrano nell'orario di lavoro odierno` : ''}`);
            onClose();
          }} />
        </>
      )}
    </Sheet>
  );
}

/* ---------- orari di lavoro ---------- */
export function WorkHoursSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { workHours, set } = useApp();
  const [start, setStart] = useState(workHours.start);
  const [end, setEnd] = useState(workHours.end);
  return (
    <Sheet visible={visible} title="Orari di lavoro" onClose={onClose}>
      <Row><Input flex={1} placeholder="Inizio (es. 09:00)" value={start} onChangeText={setStart} /><Input flex={1} placeholder="Fine (es. 18:00)" value={end} onChangeText={setEnd} /></Row>
      <Btn title="Salva" onPress={() => {
        const ok = (v: string) => /^\d{1,2}:\d{2}$/.test(v.trim());
        if (!ok(start) || !ok(end)) { toast('Usa il formato HH:MM'); return; }
        set({ workHours: { start: start.trim(), end: end.trim() } });
        toast('Orari di lavoro aggiornati');
        onClose();
      }} />
    </Sheet>
  );
}

/* ---------- pianifica la giornata ---------- */
const presets = ['Meeting', 'Allenamento', 'Focus profondo', 'Pausa', 'Pranzo', 'Chiamata', 'Studio', 'Commissioni'];

export function PlanDaySheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const wh = useApp((s) => s.workHours);
  const addEvents = useLife((s) => s.addEvents);
  const [mode, setMode] = useState<'manual' | 'text'>('manual');
  const [draft, setDraft] = useState<{ time: string; label: string }[]>([]);
  const [label, setLabel] = useState('');
  const [time, setTime] = useState('');
  const [text, setText] = useState('');

  const nextTime = () => {
    if (!draft.length) return wh.start;
    const p = draft[draft.length - 1].time.split(':').map(Number);
    return `${pad2((p[0] + 1) % 24)}:${pad2(p[1] || 0)}`;
  };
  const close = () => { setDraft([]); setLabel(''); setText(''); setMode('manual'); onClose(); };

  function organize() {
    const parts = text.split(/,|\be\b|\bpoi\b|\bquindi\b|\n/i).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) { toast('Scrivi prima qualcosa'); return; }
    const sh = parseInt(wh.start.split(':')[0]) || 9, eh = parseInt(wh.end.split(':')[0]) || 18;
    const step = Math.max(1, eh - sh) / parts.length;
    setDraft(parts.map((l, i) => {
      const hf = sh + step * i;
      let h = Math.floor(hf), m = Math.round(((hf - h) * 60) / 15) * 15;
      if (m === 60) { m = 0; h += 1; }
      return { time: `${pad2(h)}:${pad2(m)}`, label: l.charAt(0).toUpperCase() + l.slice(1) };
    }));
    setMode('manual');
    toast('Giornata organizzata: controlla e modifica se serve');
  }

  return (
    <Sheet visible={visible} title="Pianifica la giornata" onClose={close}>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        <Pill label="Aggiungi attività" on={mode === 'manual'} onPress={() => setMode('manual')} />
        <Pill label="Raccontamelo" on={mode === 'text'} onPress={() => setMode('text')} />
      </View>
      {mode === 'manual' ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>{presets.map((p) => <Pill key={p} label={p} onPress={() => setLabel(p)} />)}</View>
          <Row><Input flex={1} placeholder="Attività" value={label} onChangeText={setLabel} /><Input placeholder="09:00" style={{ width: 84 }} value={time} onChangeText={setTime} /></Row>
          <Btn small ghost title="+ Aggiungi" onPress={() => { if (!label.trim()) { toast("Scrivi o scegli un'attività"); return; } setDraft([...draft, { time: time.trim() || nextTime(), label: label.trim() }]); setLabel(''); setTime(''); }} />
        </>
      ) : (
        <>
          <Body small muted style={{ marginBottom: 8 }}>Scrivi (o detta con il microfono della tastiera) tutti gli impegni di oggi, separati da virgola o "e": LifePilot li mette in orario per te.</Body>
          <Input multiline numberOfLines={4} placeholder="Es. palestra, chiamata con il team, pranzo con Marco, finire la presentazione…" value={text} onChangeText={setText} />
          <Btn small title="Organizza la giornata" onPress={organize} />
        </>
      )}
      {draft.length > 0 && (
        <>
          <Body small muted style={{ marginTop: 16, marginBottom: 6 }}>Bozza di oggi</Body>
          {draft.slice().sort((a, b) => a.time.localeCompare(b.time)).map((it, i) => (
            <Item key={i}><Row><Body>{it.time} · {it.label}</Body><XBtn onPress={() => setDraft(draft.filter((x) => x !== it))} /></Row></Item>
          ))}
          <Btn style={{ marginTop: 14 }} title="Applica piano" onPress={() => { addEvents(dayKey(), draft.map((d) => ({ time: d.time, title: d.label }))); toast('Piano applicato al calendario di oggi'); close(); }} />
        </>
      )}
    </Sheet>
  );
}

/* ---------- calendario ---------- */
export const monthTitle = () => {
  const d = new Date();
  return fmtDate(d, { month: 'long', year: 'numeric' });
};

export function DaySheet({ day, onClose, onVacation }: { day: string | null; onClose: () => void; onVacation?: (id: string) => void }) {
  const t = useTheme();
  const c = useCalColors();
  const bands = useBands();
  const events = useLife((s) => (day ? s.events[day] : undefined)) ?? [];
  const { addEvent, delEvent, restoreEvent, toggleReminder, patchEvent } = useLife();
  const dueTasks = useLife((s) => s.tasks).filter((x) => !x.done && !!day && x.due === day);
  const meId = usePeople((x) => x.me);
  const workTasks = Object.values(useWTasks((x) => x.tasks)).flat().filter((x) => !!day && x.due === day && x.assignee === meId && x.status !== 'done' && !x.parent && filter !== 'personal');
  const dueMemos = useMemos((s) => s.memos).filter((m) => !!day && occursOn(m, day));
  const [time, setTime] = useState('09:00');
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [weekly, setWeekly] = useState(false);
  const [colorFor, setColorFor] = useState<number | null>(null);
  const teams = useTeams((s) => s.teams);
  const filter = useWork((s) => s.filter);
  const schedules = useWork((s) => s.schedules);
  const [area, setArea] = useState<string | null>(null); // null = personale, altrimenti id del workspace
  if (!day) return <Sheet visible={false} title="" onClose={onClose}><View /></Sheet>;
  const d = new Date(day + 'T00:00:00');
  const titleStr = day === dayKey() ? `Oggi · ${fmtDate(d, { day: 'numeric', month: 'long' })}` : fmtDate(d, { day: 'numeric', month: 'long' });
  const all = events.map((e, idx) => ({ e, idx })).filter((x) => matchesFilter(x.e, filter)).sort((a, b) => a.e.time.localeCompare(b.e.time));
  const isBill = (e: CalEvent) => typeof e.ref === 'string' && e.ref.startsWith('bill:');
  const dueBills = all.filter((x) => isBill(x.e));
  const sorted = all.filter((x) => !isBill(x.e));
  const endOfMonth = dayKey(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  const vacs = bandsOnDay(bands, day);
  return (
    <Sheet visible title={titleStr} onClose={() => { setColorFor(null); onClose(); }}>
      <Body small muted style={{ marginBottom: 12, textTransform: 'capitalize' }}>{`${fmtDate(d, { weekday: 'long' })} · ${sorted.length === 0 ? tl('libero') : sorted.length === 1 ? tl('1 impegno') : tl('{0} impegni', sorted.length)}`}</Body>
      {vacs.map((b) => (
        <RowCard key={b.id} color={c.vac}>
          <Row gap={10}>
            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.vac + '33', alignItems: 'center', justifyContent: 'center' }}><Icon name="lifetravel" size={18} color={c.vac} stroke={2} /></View>
            <View style={{ flex: 1 }}>
              <Body bold>{b.name}</Body>
              <Body small muted>{tl('Vacanza dal {0} al {1}', fmtDate(new Date(b.start + 'T00:00:00'), { day: 'numeric', month: 'short' }), fmtDate(new Date(b.end + 'T00:00:00'), { day: 'numeric', month: 'short' }))}</Body>
            </View>
            {onVacation ? <IconBtn icon="edit" label="Modifica la vacanza" onPress={() => { onClose(); onVacation(b.id); }} /> : null}
          </Row>
        </RowCard>
      ))}
      {dueMemos.length > 0 ? (
        <>
          <Body small bold muted style={{ marginTop: 4, marginBottom: 6 }}>{tl('PROMEMORIA')}</Body>
          {dueMemos.map((m) => (
            <RowCard key={m.id} color="#ffb84f">
              <Pressable accessibilityRole="button" accessibilityLabel={m.text} onPress={() => { onClose(); go('reminders'); }}>
                <Row gap={10}>
                  <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffb84f33', alignItems: 'center', justifyContent: 'center' }}><Icon name="bell" size={18} color="#ffb84f" stroke={2} /></View>
                  <View style={{ flex: 1 }}><Body bold>{m.text}</Body><Body small muted>{timeStr(new Date(m.at))}</Body></View>
                  <Icon name="chevron-right" size={18} color={t.muted} />
                </Row>
              </Pressable>
            </RowCard>
          ))}
        </>
      ) : null}
      {workTasks.length > 0 ? (
        <>
          <Body small bold muted style={{ marginTop: 4, marginBottom: 6 }}>{tl('TASK DI LAVORO')}</Body>
          {workTasks.map((x) => (
            <RowCard key={x.id} color={c.of({ title: x.title, color: WORK_COLOR_ID })}>
              <Row gap={10}><View style={{ flex: 1 }}><Body bold>{x.title}</Body><Body small muted>{`${tl('Lavoro')} · ${tl(x.priority === 'urgent' ? 'Urgente' : 'Da fare')}`}</Body></View></Row>
            </RowCard>
          ))}
        </>
      ) : null}
      {dueTasks.length > 0 ? (
        <>
          <Body small bold muted style={{ marginTop: 4, marginBottom: 6 }}>{tl('TASK DA FARE')}</Body>
          {dueTasks.map((x) => (
            <RowCard key={x.id} color={t.accent}>
              <Pressable accessibilityRole="button" accessibilityLabel={x.t} onPress={() => { onClose(); go('lifetask'); }}>
                <Row gap={10}>
                  <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: t.accent + '33', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={18} color={t.accent} stroke={2} /></View>
                  <View style={{ flex: 1 }}><Body bold>{x.t}</Body><Body small muted>{x.urgent ? tl('Urgente') : tl('Tocca per aprire i task')}</Body></View>
                  <Icon name="chevron-right" size={18} color={t.muted} />
                </Row>
              </Pressable>
            </RowCard>
          ))}
        </>
      ) : null}
      {sorted.length === 0 && vacs.length === 0 && dueTasks.length === 0 && workTasks.length === 0 && dueMemos.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: 22, gap: 8 }}>
          <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: t.chip, alignItems: 'center', justifyContent: 'center' }}><Icon name="calendar" size={24} color={t.muted} stroke={1.8} /></View>
          <Body muted>Nessun impegno pianificato: giornata libera.</Body>
        </View>
      ) : null}
      {dueBills.length > 0 ? (
        <>
          <Body small bold muted style={{ marginTop: 4, marginBottom: 6 }}>{tl('DA PAGARE')}</Body>
          {dueBills.map(({ e }) => {
            const col = c.of(e);
            const id = String(e.ref).slice(5);
            return (
              <RowCard key={e.ref + e.title} color={col}>
                <Pressable accessibilityRole="button" accessibilityLabel={e.title} onPress={() => { onClose(); go('billDetail', { id }); }}>
                  <Row gap={10}>
                    <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: col + '33', alignItems: 'center', justifyContent: 'center' }}><Icon name="alert" size={18} color={col} stroke={2} /></View>
                    <View style={{ flex: 1 }}><Body bold>{e.title}</Body><Body small muted>{tl('Tocca per aprire la bolletta')}</Body></View>
                    <Icon name="chevron-right" size={18} color={t.muted} />
                  </Row>
                </Pressable>
              </RowCard>
            );
          })}
          {sorted.length > 0 ? <Body small bold muted style={{ marginTop: 10, marginBottom: 6 }}>{tl('IMPEGNI')}</Body> : null}
        </>
      ) : null}
      {sorted.map(({ e, idx }) => {
        const col = c.of(e);
        return (
          <RowCard key={idx} color={col}>
            <Row gap={10} style={{ alignItems: 'flex-start' }}>
              <View style={{ backgroundColor: col + '2e', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 }}>
                <Text style={{ color: col, fontSize: 14, fontWeight: '800', letterSpacing: 0.2 }}>{e.time}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Row gap={6} style={{ justifyContent: 'flex-start' }}><Body bold style={{ flexShrink: 1 }}>{e.title}</Body>{e.team ? <View style={{ backgroundColor: col + '33', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 }}><Text style={{ color: col, fontSize: 11, fontWeight: '800' }}>{e.kind === 'meeting' ? meetingLabel(e.proj) : tl('Lavoro')}</Text></View> : null}</Row>
                {e.place ? <Row gap={5} style={{ justifyContent: 'flex-start', marginTop: 2 }}><Icon name="pin" size={13} color={t.muted} stroke={2} /><Body small muted style={{ flex: 1 }}>{e.place}</Body></Row> : null}
              </View>
              {e.important ? <Icon name="star" size={16} color="#ffb84f" fill="#ffb84f" /> : null}
            </Row>
            {e.place && /^\d{1,2}:\d{2}$/.test(e.time) ? <ArrivalAdvice place={e.place} time={e.time} today={day === dayKey()} /> : null}
            <Row gap={8} style={{ justifyContent: 'flex-start', marginTop: 10 }}>
              <IconBtn icon="star" active={!!e.important} label={e.important ? 'Non più importante' : 'Segna come importante'} onPress={() => { patchEvent(day, idx, { important: !e.important }); toast(!e.important ? 'Impegno importante: i task collegati avranno la precedenza' : 'Non più importante'); }} />
              <IconBtn icon="bell" active={!!e.reminder} label="Promemoria" onPress={() => { const on = toggleReminder(day, idx); toast(on ? 'Promemoria impostato' : 'Promemoria rimosso'); }} />
              <IconBtn icon="palette" label="Cambia colore" onPress={() => setColorFor(colorFor === idx ? null : idx)} />
              <View style={{ flex: 1 }} />
              <IconBtn icon="trash" tone="danger" label="Rimuovi l'impegno" onPress={() => {
                let rem: CalEvent | null = null;
                confirmDelete(tl('l\'impegno «{0}»', e.title), () => { rem = delEvent(day, idx); setColorFor(null); if (e.wid) void removeWorkEvent(e.wid); }, () => { const r = rem as CalEvent | null; if (r) { restoreEvent(day, idx, r); if (r.wid) void pushWorkEvent(day, r); } }, { undoMessage: 'Impegno rimosso' });
              }} />
            </Row>
            {colorFor === idx && (
              <ColorPicker ev={e} onChange={(id) => { patchEvent(day, idx, { color: id }); toast(id ? 'Colore cambiato' : 'Colore automatico'); }} />
            )}
          </RowCard>
        );
      })}

      <View style={{ marginTop: 6, borderRadius: 20, backgroundColor: t.chip, padding: 14 }}>
        <Row gap={8} style={{ justifyContent: 'flex-start', marginBottom: 10 }}><Icon name="plus" size={16} color={t.text} stroke={2.4} /><Body bold>Nuovo impegno</Body></Row>
        {teams.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <Pill label={tl('Personale')} on={area === null} onPress={() => setArea(null)} />
            {teams.map((x) => <Pill key={x.id} label={`${tl('Lavoro')} · ${x.name}`} on={area === x.id} onPress={() => setArea(x.id)} />)}
          </View>
        ) : null}
        <Row gap={8} style={{ alignItems: 'stretch' }}>
          <Input placeholder="09:00" style={{ width: 92, textAlign: 'center', fontWeight: '800', marginBottom: 0 }} value={time} onChangeText={setTime} />
          <Input flex={1} placeholder="Cosa devi fare?" style={{ marginBottom: 0 }} value={title} onChangeText={setTitle} />
        </Row>
        <Input placeholder="Luogo (facoltativo): città o indirizzo" style={{ marginTop: 8, marginBottom: 0 }} value={place} onChangeText={setPlace} />
        <Row style={{ marginTop: 12 }}>
          <Row gap={8} style={{ flex: 1, justifyContent: 'flex-start' }}><Icon name="repeat" size={16} color={t.muted} stroke={2} /><Body small style={{ flex: 1 }}>Ogni settimana, fino a fine mese</Body></Row>
          <Switch value={weekly} onValueChange={setWeekly} accessibilityLabel="Ogni settimana" />
        </Row>
        <Btn style={{ marginTop: 12 }} icon="plus" title="Aggiungi al calendario" onPress={() => {
          const ti = title.trim(); if (!ti) return;
          const vac = vacationOn(day);
          const list = useLife.getState().events[day] ?? []; const t24 = time.trim().padStart(5, '0');
          const clash = /^\d{2}:\d{2}$/.test(t24) ? conflictsWith(list, t24, 60)[0]?.e : undefined;
          const go = (at?: { day: string; time: string }) => {
            const d0 = at?.day ?? day; const t0 = at?.time ?? (time.trim() || '--:--');
            const work = area ? { team: area, wid: newEventId(), color: WORK_COLOR_ID } : {};
            const n = addEvent(d0, { time: t0, title: ti, reminder: false, ...(place.trim() ? { place: place.trim() } : {}), ...work }, weekly && !area ? endOfMonth : undefined);
            if (area) void pushWorkEvent(d0, { time: t0, title: ti, ...(place.trim() ? { place: place.trim() } : {}), ...work }).then((r) => { if (!r.ok) toast(r.message); });
            setTitle(''); setPlace('');
            toast(n > 1 ? `Impegno aggiunto a ${n} date (ogni settimana)` : 'Impegno aggiunto');
          };
          // avviso: vacanza (tutta la giornata occupata) o impegni già presenti
          // lavoro: solo dentro il proprio orario; se non ci sta propone il primo posto libero
          if (area && /^\d{1,2}:\d{2}$/.test(time.trim())) {
            const sch = scheduleOf(area, schedules); const t0 = time.trim().padStart(5, '0');
            if (!fitsInHours(sch, day, t0, 60)) {
              const alt = nextFree(sch, day, 0, 60, (d) => (useLife.getState().events[d] ?? []).filter((e) => e.team === area).map(evRange));
              alertT('Fuori dal tuo orario di lavoro', alt ? tl('Il primo posto libero è il {0} alle {1}. Vuoi metterlo lì?', alt.day, alt.time) : tl('Non trovo posto nel tuo orario. Lo metto comunque?'), [{ text: 'Annulla', style: 'cancel' }, ...(alt ? [{ text: tl('Sì, mettilo lì'), onPress: () => go(alt) }] : []), { text: tl('Lascia così'), onPress: () => go() }]);
              return;
            }
          }
          if (vac) alertT('Sei in vacanza', `In questo giorno hai «${vac.name}»: la vacanza occupa tutta la giornata. Aggiungo comunque?`, [{ text: 'Annulla', style: 'cancel' }, { text: 'Aggiungi comunque', onPress: () => go() }]);
          else if (clash) {
            const alt = nearestFree(list, t24, 60);
            alertT('Hai già un impegno', alt ? tl('Alle {0} hai «{1}». Il primo orario libero è alle {2}: lo metto lì?', clash.time, clash.title, alt) : tl('Alle {0} hai «{1}». Aggiungo comunque?', clash.time, clash.title), [{ text: 'Annulla', style: 'cancel' }, ...(alt ? [{ text: tl('Sì, alle {0}', alt), onPress: () => go({ day, time: alt }) }] : []), { text: tl('Aggiungi comunque'), onPress: () => go() }]);
          }
          else go();
        }} />
      </View>
    </Sheet>
  );
}

export { H, Card, Empty, timeToMinutes, minutesToTime, taskIsDone };
