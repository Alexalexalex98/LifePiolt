import { MentionSuggest } from '@/components/MentionBox';
import { Image } from 'expo-image';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, View, type TextInput as RNTextInput } from 'react-native';
import { Text, TextInput } from '@/components/T';

import { Body, Btn, Input, Sheet } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { PermissionError, currentLocation, explainDenied, persistFile, pickContact, pickDocument, pickFromGallery, takePhoto, toWaveform, type Picked } from '@/lib/chatMedia';
import { uid } from '@/lib/format';
import { fmtDur, previewOf, type ChatMessage, type Poll } from '@/store/chat';
import { toast } from '@/store/toast';
import { senderColor, useChatColors } from './parts';
import { useMascot } from '@/hooks/use-mascot';
import { StickerSheet } from './StickerSheet';
import { AgendaSheet, CallSheet, type CallPlan, DriveSheet, EventSheet, OfferSheet, DocReqSheet, NoteSheet, SlotsSheet, TasksSheet, type SharePayload } from './ShareSheets';
import { Icon } from '@/lib/icons';
import { canShare, logOutflow } from '@/lib/privacyGateApp';
import { useNet } from '@/store/network';
import { useApp } from '@/store/app';
import { translateText } from '@/i18n/core';

/** Il mio biglietto da visita come contatto: solo i campi che ho scelto di mostrare. */
function myCardContact() {
  const card = useNet.getState().myCard;
  const name = useApp.getState().account.name;
  // il privacy gate decide cosa del biglietto può uscire (le scelte "Cosa condivido" sono quelle dei flag show*)
  const aud = 'chat:card';
  const ok = (id: string, has: boolean, flag: boolean) => { if (!flag || !has || !canShare(id, aud, { log: false }).allowed) return false; logOutflow(id, aud); return true; };
  const bits = [ok('card_work', !!card.profession, card.showProfession) && card.profession, ok('card_phone', !!card.phone, card.showPhone) && card.phone, ok('acc_email', !!card.email, card.showEmail) && card.email].filter(Boolean) as string[];
  return { name, phone: bits.join(' · ') || undefined };
}


type Props = {
  me: string;
  draft: string;
  enterSends: boolean;
  fontSize: number;
  replyTo?: ChatMessage;
  editing?: ChatMessage;
  disabledReason?: string;
  onDraft: (v: string) => void;
  onSendText: (text: string) => void;
  onSendPicked: (p: Picked, caption?: string, once?: boolean) => void;
  onSendVoice: (uri: string, durationMs: number, waveform: number[]) => void;
  onSendPoll: (p: Poll) => void;
  onSendShare: (m: SharePayload) => void;
  onScheduleCall?: (p: CallPlan) => void;
  onCancelContext: () => void;
};

export function Composer(p: Props) {
  const t = useTheme();
  const c = useChatColors();
  const [attach, setAttach] = useState(false);
  const [stickers, setStickers] = useState(false);
  const mascotOn = useMascot('core');
  const [share, setShare] = useState<null | 'agenda' | 'tasks' | 'note' | 'slots' | 'drive' | 'event' | 'offer' | 'docreq' | 'call'>(null);
  const [poll, setPoll] = useState(false);
  const [preview, setPreview] = useState<Picked[] | null>(null);
  const [caption, setCaption] = useState('');
  const [once, setOnce] = useState(false);
  const inputRef = useRef<RNTextInput>(null);

  /* ---- vocale ---- */
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const [rec, setRec] = useState<'off' | 'on' | 'paused'>('off');
  const [ms, setMs] = useState(0);
  const levels = useRef<number[]>([]);
  const [live, setLive] = useState<number[]>([]);
  const mode = useRef<'none' | 'hold' | 'lock'>('none');
  const startP = useRef<Promise<boolean> | null>(null);
  const touchX = useRef(0);
  const slideCancel = useRef(false);
  const [willCancel, setWillCancel] = useState(false);

  useEffect(() => {
    if (rec !== 'on') return;
    const id = setInterval(() => {
      const s = recorder.getStatus();
      setMs(s.durationMillis);
      if (s.metering != null) { levels.current.push(s.metering); setLive(levels.current.slice(-24)); }
    }, 120);
    return () => clearInterval(id);
  }, [rec, recorder]);

  async function startRec(): Promise<boolean> {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) { explainDenied('Permesso microfono negato: abilitalo dalle impostazioni del telefono.', perm.canAskAgain); return false; }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      levels.current = []; setLive([]); setMs(0);
      recorder.record();
      setRec('on');
      return true;
    } catch {
      toast(Platform.OS === 'web' ? 'La registrazione vocale richiede l’app sul telefono' : 'Impossibile avviare la registrazione');
      return false;
    }
  }
  async function cancelRec() {
    try { await recorder.stop(); } catch { /* già fermo */ }
    await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
    setRec('off'); setMs(0); mode.current = 'none'; setWillCancel(false);
  }
  async function sendRec() {
    const dur = recorder.getStatus().durationMillis || ms;
    try { await recorder.stop(); } catch { /* ignore */ }
    await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
    setRec('off'); mode.current = 'none'; setWillCancel(false);
    const uri = recorder.uri;
    if (!uri || dur < 600) { toast('Registrazione troppo breve'); return; }
    p.onSendVoice(persistFile(uri, 'voce.m4a'), dur, toWaveform(levels.current));
  }
  function pauseRec() {
    if (rec === 'on') { recorder.pause(); setRec('paused'); } else { recorder.record(); setRec('on'); }
  }

  /* ---- allegati ---- */
  async function run(fn: () => Promise<Picked[] | Picked | null>) {
    setAttach(false);
    try {
      const r = await fn();
      const list = r ? (Array.isArray(r) ? r : [r]) : [];
      if (!list.length) return;
      if (list.every((x) => x.kind === 'image' || x.kind === 'video')) { setCaption(''); setOnce(false); setPreview(list); }
      else list.forEach((x) => p.onSendPicked(x));
    } catch (e) {
      if (e instanceof PermissionError) explainDenied(e.message, e.canAskAgain);
      else toast(e instanceof Error ? e.message : 'Operazione non riuscita');
    }
  }

  const sendText = () => { const v = p.draft.trim(); if (v) p.onSendText(v); };
  const has = p.draft.trim().length > 0;

  if (p.disabledReason) {
    return <View style={{ padding: 14, alignItems: 'center', backgroundColor: t.card }}><Body small muted>{p.disabledReason}</Body></View>;
  }

  const ctx = p.editing ?? p.replyTo;
  return (
    <View style={{ backgroundColor: t.card }}>
      {ctx && (
        <View style={{ flexDirection: 'row', alignItems: 'center', margin: 8, marginBottom: 0, padding: 8, borderRadius: 10, backgroundColor: c.quoteBg, borderStartWidth: 4, borderStartColor: senderColor(ctx.from) }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: senderColor(ctx.from), fontWeight: '700', fontSize: 12 }}>{p.editing ? 'Modifica messaggio' : ctx.from === p.me ? 'Tu' : ctx.from}</Text>
            <Text numberOfLines={1} style={{ color: t.muted, fontSize: 13 }}>{previewOf(ctx)}</Text>
          </View>
          <Pressable onPress={p.onCancelContext} hitSlop={10}><Icon name="x" size={18} color={t.muted} /></Pressable>
        </View>
      )}
      <View style={{ paddingHorizontal: 10 }}><MentionSuggest text={p.draft} onPick={p.onDraft} /></View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', padding: 8, gap: 6 }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', backgroundColor: t.input, borderRadius: 22, borderWidth: 1, borderColor: t.inputBorder, paddingHorizontal: 10 }}>
          <TextInput
            ref={inputRef}
            value={p.draft}
            onChangeText={p.onDraft}
            placeholder="Messaggio"
            placeholderTextColor={t.muted}
            multiline
            blurOnSubmit={p.enterSends}
            onSubmitEditing={p.enterSends ? sendText : undefined}
            returnKeyType={p.enterSends ? 'send' : 'default'}
            style={{ flex: 1, color: t.text, fontSize: p.fontSize, maxHeight: Math.round(p.fontSize * 1.3 * 5) + 18, paddingHorizontal: 8, paddingTop: 9, paddingBottom: 9 }}
          />
          {!p.editing && <Pressable onPress={() => setAttach(true)} hitSlop={6} style={{ paddingVertical: 10, paddingStart: 6 }} accessibilityLabel={translateText("Allega")}><Icon name="paperclip" size={22} color={t.muted} /></Pressable>}
          {!p.editing && !has && <Pressable onPress={() => run(takePhoto)} hitSlop={6} style={{ paddingVertical: 10, paddingStart: 10 }} accessibilityLabel={translateText("Fotocamera")}><Icon name="camera" size={22} color={t.muted} /></Pressable>}
        </View>
        {has && rec === 'off' ? (
          <Pressable onPress={sendText} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={translateText(p.editing ? 'Salva modifica' : 'Invia')}><Icon name={p.editing ? 'check' : 'send'} size={20} color={t.onText} stroke={2.2} /></Pressable>
        ) : (
          <Pressable
            onPress={() => { if (mode.current === 'lock') void sendRec(); else if (rec === 'off') { mode.current = 'lock'; void startRec().then((ok) => { if (!ok) mode.current = 'none'; }); } }}
            onLongPress={() => { if (rec !== 'off') return; mode.current = 'hold'; slideCancel.current = false; startP.current = startRec(); void startP.current.then((ok) => { if (!ok) mode.current = 'none'; }); }}
            delayLongPress={250}
            onTouchStart={(e) => { touchX.current = e.nativeEvent.pageX; }}
            onTouchMove={(e) => { if (mode.current === 'hold') { const c = touchX.current - e.nativeEvent.pageX > 90; slideCancel.current = c; setWillCancel(c); } }}
            onPressOut={() => { if (mode.current !== 'hold') return; void (startP.current ?? Promise.resolve(false)).then((ok) => { if (!ok) return; if (slideCancel.current) void cancelRec(); else void sendRec(); }); }}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: rec === 'off' ? t.accent : willCancel ? '#e5484d' : t.accent, alignItems: 'center', justifyContent: 'center', transform: [{ scale: rec !== 'off' && mode.current === 'hold' ? 1.35 : 1 }] }}
            accessibilityLabel={translateText(rec === 'off' ? 'Messaggio vocale: tocca o tieni premuto' : 'Invia vocale')}>
            <Icon name={rec === 'off' ? 'mic' : 'send'} size={21} color={t.onText} stroke={2.1} />
          </Pressable>
        )}
        {rec !== 'off' && (
          <View style={{ position: 'absolute', start: 8, end: 58, top: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, backgroundColor: t.input, borderRadius: 22, borderWidth: 1, borderColor: t.inputBorder }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, width: 62 }}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: rec === 'on' ? '#e5484d' : t.muted }} /><Text style={{ color: rec === 'on' ? '#e5484d' : t.muted, fontSize: 15, fontWeight: '700' }}>{fmtDur(ms)}</Text></View>
            {mode.current === 'hold'
              ? <Text style={{ flex: 1, color: willCancel ? '#e5484d' : t.muted, fontSize: 13 }}>{willCancel ? 'Rilascia per annullare' : 'Scorri a sinistra per annullare'}</Text>
              : <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2, height: 28 }}>{live.map((l, i) => <View key={i} style={{ flex: 1, height: Math.max(3, ((l + 60) / 60) * 26), borderRadius: 2, backgroundColor: t.muted }} />)}</View>}
            {mode.current === 'lock' && <Pressable onPress={pauseRec} hitSlop={10} accessibilityLabel={translateText(rec === 'on' ? 'Pausa' : 'Riprendi')}><Icon name={rec === 'on' ? 'pause' : 'mic'} size={20} color={t.text} fill={rec === 'on' ? t.text : 'none'} /></Pressable>}
            {mode.current === 'lock' && <Pressable onPress={cancelRec} hitSlop={10} accessibilityLabel={translateText("Annulla registrazione")}><Icon name="trash" size={20} color={t.danger} /></Pressable>}
          </View>
        )}
      </View>

      <StickerSheet visible={stickers} onClose={() => setStickers(false)} onSend={(st) => p.onSendShare({ kind: 'sticker', sticker: st })} />
      <Sheet visible={attach} title="Condividi" onClose={() => setAttach(false)}>
        <Body small muted style={{ marginBottom: 4 }}>Dal telefono</Body>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {([
            ...(mascotOn ? [['sparkle', 'Adesivi di Theia', () => { setAttach(false); setStickers(true); }] as [string, string, () => void]] : []),
            ['file', 'Documento', () => run(pickDocument)],
            ['camera', 'Fotocamera', () => run(takePhoto)],
            ['image', 'Foto e video', () => run(pickFromGallery)],
            ['location', 'Posizione', () => run(currentLocation)],
            ['contact', 'Contatto', () => run(pickContact)],
            ['briefcase', 'Il mio biglietto', () => { setAttach(false); p.onSendShare({ kind: 'contact', contact: myCardContact() }); }],
          ] as [string, string, () => void][]).map(([ic, label, fn]) => (
            <Pressable key={label} onPress={fn} style={{ width: '33.3%', alignItems: 'center', paddingVertical: 12 }} accessibilityLabel={translateText(label)}>
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.chip, alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={23} color={t.accent} stroke={1.9} /></View>
              <Text style={{ color: t.text, fontSize: 12, marginTop: 6, textAlign: 'center' }}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Body small muted style={{ marginTop: 6, marginBottom: 4 }}>Per lavorare insieme</Body>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {([
            ['calendar', 'I miei impegni', () => { setAttach(false); setShare('agenda'); }],
            ['tasks', 'Task', () => { setAttach(false); setShare('tasks'); }],
            ['clock', 'Proponi orari', () => { setAttach(false); setShare('slots'); }],
            ['calendar', 'Invito a evento', () => { setAttach(false); setShare('event'); }],
            ...(p.onScheduleCall ? ([['video', 'Programma una call', () => { setAttach(false); setShare('call'); }]] as [string, string, () => void][]) : []),
            ['file', 'Richiedi documenti', () => { setAttach(false); setShare('docreq'); }],
            ['coin', 'Servizio a pagamento', () => { setAttach(false); setShare('offer'); }],
            ['poll', 'Sondaggio', () => { setAttach(false); setPoll(true); }],
            ['note', 'Nota', () => { setAttach(false); setShare('note'); }],
            ['file', 'Da LifeDrive', () => { setAttach(false); setShare('drive'); }],
          ] as [string, string, () => void][]).map(([ic, label, fn]) => (
            <Pressable key={label} onPress={fn} style={{ width: '33.3%', alignItems: 'center', paddingVertical: 12 }} accessibilityLabel={translateText(label)}>
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={23} color={t.onText} stroke={1.9} /></View>
              <Text style={{ color: t.text, fontSize: 12, marginTop: 6, textAlign: 'center' }}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </Sheet>

      <Sheet visible={!!preview} title={preview ? `Invia ${preview.length} ${preview.length === 1 ? 'elemento' : 'elementi'}` : ''} onClose={() => setPreview(null)}>
        <ScrollView horizontal keyboardShouldPersistTaps="handled" style={{ marginBottom: 10 }}>
          {preview?.map((x, i) => (
            <View key={i} style={{ marginEnd: 8, width: 120, height: 120, borderRadius: 10, backgroundColor: t.item, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              <Image source={{ uri: x.media?.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
              {x.kind === 'video' && <View style={{ position: 'absolute' }}><Icon name="play" size={28} color="#fff" fill="#fff" /></View>}
              <Pressable onPress={() => { const next = (preview ?? []).filter((_, j) => j !== i); setPreview(next.length ? next : null); }} hitSlop={8} accessibilityLabel={translateText("Rimuovi")} style={{ position: 'absolute', top: 4, end: 4, width: 26, height: 26, borderRadius: 13, backgroundColor: '#000c', alignItems: 'center', justifyContent: 'center' }}><Icon name="x" size={14} color="#fff" stroke={2.4} /></Pressable>
            </View>
          ))}
        </ScrollView>
        <Input placeholder="Aggiungi una didascalia…" value={caption} onChangeText={setCaption} />
        <Pressable onPress={() => setOnce(!once)} accessibilityRole="switch" accessibilityState={{ checked: once }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, marginBottom: 8 }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: once ? '#22c55e' : t.muted, backgroundColor: once ? '#22c55e' : 'transparent', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: once ? '#fff' : t.muted, fontWeight: '800', fontSize: 15 }}>1</Text></View>
          <View style={{ flex: 1 }}><Body bold>Una sola visualizzazione</Body><Body small muted>{once ? 'Si apre una volta, poi sparisce. Non va in LifeDrive.' : 'Tocca per farla vedere una volta sola.'}</Body></View>
        </Pressable>
        <Btn ghost style={{ marginBottom: 8 }} title="Annulla" onPress={() => setPreview(null)} />
        <Btn title="Invia" onPress={() => { preview?.forEach((x, i) => p.onSendPicked(x, i === 0 ? caption.trim() || undefined : undefined, once)); setPreview(null); }} />
      </Sheet>

      <AgendaSheet visible={share === 'agenda'} onClose={() => setShare(null)} onSend={p.onSendShare} />
      <TasksSheet visible={share === 'tasks'} onClose={() => setShare(null)} onSend={p.onSendShare} />
      <NoteSheet visible={share === 'note'} onClose={() => setShare(null)} onSend={p.onSendShare} />
      <DocReqSheet visible={share === 'docreq'} onClose={() => setShare(null)} onSend={p.onSendShare} />
      <OfferSheet visible={share === 'offer'} onClose={() => setShare(null)} onSend={p.onSendShare} />
      <SlotsSheet visible={share === 'slots'} onClose={() => setShare(null)} onSend={p.onSendShare} />
      <EventSheet visible={share === 'event'} onClose={() => setShare(null)} onSend={p.onSendShare} />
      {p.onScheduleCall ? <CallSheet visible={share === 'call'} onClose={() => setShare(null)} onSchedule={p.onScheduleCall} /> : null}
      <DriveSheet visible={share === 'drive'} onClose={() => setShare(null)} onSend={p.onSendShare} />
      <PollSheet visible={poll} onClose={() => setPoll(false)} onCreate={(pl) => { setPoll(false); p.onSendPoll(pl); }} />
    </View>
  );
}

function PollSheet({ visible, onClose, onCreate }: { visible: boolean; onClose: () => void; onCreate: (p: Poll) => void }) {
  const [q, setQ] = useState('');
  const [opts, setOpts] = useState(['', '']);
  const [multi, setMulti] = useState(false);
  const t = useTheme();
  return (
    <Sheet visible={visible} title="Nuovo sondaggio" onClose={onClose}>
      <Input placeholder="Domanda" value={q} onChangeText={setQ} />
      {opts.map((o, i) => <Input key={i} placeholder={`Opzione ${i + 1}`} value={o} onChangeText={(v) => setOpts(opts.map((x, j) => (j === i ? v : x)))} />)}
      {opts.length < 8 && <Btn small ghost icon="plus" title="Aggiungi opzione" onPress={() => setOpts([...opts, ''])} />}
      <Pressable onPress={() => setMulti(!multi)} style={{ paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}><Icon name={multi ? 'checksquare' : 'square'} size={20} color={multi ? t.accent : t.muted} /><Text style={{ color: t.text }}>Consenti più risposte</Text></Pressable>
      <Btn title="Invia sondaggio" onPress={() => {
        const options = opts.map((x) => x.trim()).filter(Boolean);
        if (!q.trim() || options.length < 2) { toast('Scrivi la domanda e almeno 2 opzioni'); return; }
        onCreate({ q: q.trim(), multi, options: options.map((x) => ({ id: uid(), t: x, votes: [] })) });
        setQ(''); setOpts(['', '']); setMulti(false);
      }} />
    </Sheet>
  );
}
