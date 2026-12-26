import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { openDocument } from '@/lib/openDoc';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { FlatList, Linking, Modal, Pressable, View, useWindowDimensions } from 'react-native';
import { Text } from '@/components/T';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';
import { fmtDur, urlRe, type ChatMessage, type MsgStatus } from '@/store/chat';
import { cleanPhone, fmtSize, saveContactToBook } from '@/lib/chatMedia';
import { findMarks } from '@/lib/chatList';
import * as Clipboard from 'expo-clipboard';
import { toast } from '@/store/toast';
import { fetchDmFiles } from '@/social/dmFiles';
import { alertT } from '@/lib/alert';
import { Icon } from '@/lib/icons';
import { Body, Btn, ModalToast, Sheet } from '@/components/ui';
import { translateText } from '@/i18n/core';

export function useChatColors() {
  const t = useTheme();
  const light = t.mode === 'light';
  // colori di LifePilot, non di un'altra app: la chat usa la stessa tavolozza del resto
  return {
    mine: light ? '#dde4ff' : '#26324f',
    theirs: t.card,
    mineText: t.text,
    theirsText: t.text,
    meta: t.muted,
    read: t.accent,
    wall: t.bg,
    quoteBg: light ? '#00000012' : '#00000040',
    light,
  };
}

export const fontPx = (s: 'S' | 'M' | 'L') => (s === 'S' ? 14 : s === 'L' ? 18 : 16);

export function Ticks({ status, size = 13 }: { status: MsgStatus; size?: number }) {
  const c = useChatColors();
  if (status === 'sending') return <Icon name="clock" size={size} color={c.meta} />;
  const double = status === 'delivered' || status === 'read';
  const col = status === 'read' ? c.read : c.meta;
  return (
    <View style={{ flexDirection: 'row', width: double ? size + 6 : size, height: size }}>
      <Icon name="check" size={size} color={col} stroke={2.6} />
      {double && <View style={{ position: 'absolute', start: 6 }}><Icon name="check" size={size} color={col} stroke={2.6} /></View>}
    </View>
  );
}

export const senderColor = (name: string) => `hsl(${Math.abs([...name].reduce((h, ch) => ((h << 5) - h + ch.charCodeAt(0)) | 0, 0)) % 360},60%,62%)`;

/** Testo con link cliccabili. */
export function LinkText({ text, color, size, mark }: { text: string; color: string; size: number; mark?: string }) {
  const hits = mark ? findMarks(text, mark) : [];
  if (hits.length) {
    const out: { s: string; on: boolean }[] = []; let at = 0;
    for (const [a, b] of hits) { if (a > at) out.push({ s: text.slice(at, a), on: false }); out.push({ s: text.slice(a, b), on: true }); at = b; }
    if (at < text.length) out.push({ s: text.slice(at), on: false });
    return <Text style={{ color, fontSize: size, lineHeight: size * 1.35 }}>{out.map((x, i) => <Text key={i} style={x.on ? { backgroundColor: '#f5c542', color: '#111' } : undefined}>{x.s}</Text>)}</Text>;
  }
  const parts = text.split(urlRe);
  return (
    <Text style={{ color, fontSize: size, lineHeight: size * 1.35 }}>
      {parts.map((p, i) => (/^(https?:\/\/|www\.)/i.test(p)
        ? <Text key={i} style={{ color: '#34a0f1', textDecorationLine: 'underline' }} onPress={() => void Linking.openURL(/^https?:/i.test(p) ? p : `https://${p}`)}>{p}</Text>
        : <Text key={i}>{p}</Text>))}
    </Text>
  );
}

/* ---------- vocale ---------- */
export function VoiceBubble({ m, mine }: { m: ChatMessage; mine: boolean }) {
  const c = useChatColors();
  const player = useAudioPlayer(m.media?.uri ?? null);
  const st = useAudioPlayerStatus(player);
  const [rate, setRate] = useState(1);
  const wave = m.media?.waveform ?? Array.from({ length: 32 }, (_, i) => 0.25 + ((i * 7) % 5) / 10);
  const total = (m.media?.durationMs ?? st.duration * 1000) || 1;
  const pos = st.currentTime * 1000;
  const progress = Math.min(1, pos / total);
  async function toggle() {
    if (st.playing) { player.pause(); return; }
    // iOS: senza questo il vocale resta muto con il tasto silenzioso o dopo una registrazione
    try { await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: 'duckOthers' }); } catch { /* web */ }
    player.volume = 1;
    if (st.didJustFinish || pos >= total - 100) await player.seekTo(0);
    player.setPlaybackRate(rate);
    player.play();
  }
  function speed() {
    const next = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1;
    setRate(next); player.setPlaybackRate(next);
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 210 }}>
      <Pressable onPress={() => void toggle()} hitSlop={8} accessibilityLabel={translateText(st.playing ? 'Pausa' : 'Riproduci')}>
        <Icon name={st.playing ? 'pause' : 'play'} size={24} color={c.meta} fill={c.meta} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', height: 28, gap: 2 }}>
          {wave.map((h, i) => (
            <View key={i} style={{ flex: 1, height: Math.max(3, h * 26), borderRadius: 2, backgroundColor: i / wave.length <= progress ? c.read : c.meta, opacity: i / wave.length <= progress ? 1 : 0.55 }} />
          ))}
        </View>
        <Text style={{ color: c.meta, fontSize: 11 }}>{fmtDur(st.playing || pos > 0 ? pos : total)}</Text>
      </View>
      <Pressable onPress={speed} hitSlop={8} style={{ backgroundColor: c.quoteBg, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 }}>
        <Text style={{ color: mine ? c.mineText : c.theirsText, fontSize: 11, fontWeight: '700' }}>{rate}x</Text>
      </Pressable>
    </View>
  );
}

/* ---------- foto/video ---------- */
export function MediaThumb({ m, onOpen, onLongPress }: { m: ChatMessage; onOpen: () => void; onLongPress?: () => void }) {
  const { width } = useWindowDimensions();
  const w = Math.min(260, width * 0.62);
  const ratio = m.media?.w && m.media?.h ? Math.min(1.6, Math.max(0.6, m.media.h / m.media.w)) : 1;
  return (
    <Pressable onPress={onOpen} onLongPress={onLongPress} delayLongPress={280} accessibilityLabel={translateText(m.kind === 'video' ? 'Apri video' : 'Apri foto')}>
      <View style={{ width: w, height: w * ratio, borderRadius: 10, overflow: 'hidden', backgroundColor: '#0006' }}>
        <Image source={{ uri: m.media?.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        {m.kind === 'video' && (
          <View style={{ ...absoluteFill, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: '#000a', alignItems: 'center', justifyContent: 'center' }}><Icon name="play" size={20} color="#fff" fill="#fff" /></View>
            {m.media?.durationMs ? <Text style={{ position: 'absolute', start: 8, bottom: 6, color: '#fff', fontSize: 11 }}>{fmtDur(m.media.durationMs)}</Text> : null}
          </View>
        )}
      </View>
    </Pressable>
  );
}
const absoluteFill = { position: 'absolute' as const, top: 0, start: 0, end: 0, bottom: 0 };

function VideoPage({ uri, active }: { uri: string; active: boolean }) {
  const p = useVideoPlayer(uri, (pl) => { pl.loop = false; });
  if (!active) p.pause();
  return <VideoView player={p} style={{ width: '100%', height: '100%' }} nativeControls contentFit="contain" />;
}

export function MediaViewer({ items, index, onClose, onDelete, onShow }: { items: ChatMessage[]; index: number | null; onClose: () => void; onDelete?: (m: ChatMessage) => void; /** porta al messaggio con cui è stata mandata */ onShow?: (m: ChatMessage) => void }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [cur, setCur] = useState(index ?? 0);
  useEffect(() => { if (index != null) setCur(index); }, [index]);
  if (index == null) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <FlatList
          data={items}
          horizontal pagingEnabled
          initialScrollIndex={index}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(m) => m.id}
          onMomentumScrollEnd={(e) => setCur(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item, index: i }) => (
            <View style={{ width, justifyContent: 'center' }}>
              {item.kind === 'video' ? <VideoPage uri={item.media!.uri} active={i === cur} /> : <Image source={{ uri: item.media!.uri }} style={{ width: '100%', height: '100%' }} contentFit="contain" />}
              {item.text ? <Text style={{ position: 'absolute', bottom: insets.bottom + 16, start: 16, end: 16, color: '#fff', textAlign: 'center', fontSize: 15 }}>{item.text}</Text> : null}
            </View>
          )}
        />
        <Pressable onPress={onClose} hitSlop={14} style={{ position: 'absolute', top: insets.top + 10, start: 16 }} accessibilityLabel={translateText("Chiudi")}><Icon name="x" size={28} color="#fff" /></Pressable>
        <Text style={{ position: 'absolute', top: insets.top + 16, alignSelf: 'center', color: '#fff', fontSize: 13 }}>{cur + 1} / {items.length}</Text>
        {onDelete && items[cur] && <Pressable onPress={() => onDelete(items[cur])} hitSlop={14} style={{ position: 'absolute', top: insets.top + 10, end: 16 }} accessibilityLabel={translateText("Elimina")}><Icon name="trash" size={24} color="#fff" /></Pressable>}
        {onShow && items[cur] ? <Pressable onPress={() => onShow(items[cur]!)} accessibilityRole="button" style={{ position: 'absolute', bottom: insets.bottom + (items[cur]!.text ? 56 : 18), alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(30,34,44,0.9)', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 11 }}><Icon name="comment" size={17} color="#fff" /><Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>Vai al messaggio</Text></Pressable> : null}
        <ModalToast />
      </View>
    </Modal>
  );
}

export function FileCard({ m, onLongPress }: { m: ChatMessage; onLongPress?: () => void }) {
  const c = useChatColors();
  const ext = (m.media?.name ?? '').split('.').pop()?.toUpperCase().slice(0, 4) ?? 'FILE';
  return (
    <Pressable onPress={() => { if (m.media?.uri?.startsWith('dm:')) { toast('Sto scaricando il file: riprova tra un attimo'); void fetchDmFiles(undefined, true); return; } void openDocument({ uri: m.media?.uri, name: m.media?.name ?? 'Documento', mime: m.media?.mime }); }} onLongPress={onLongPress} delayLongPress={280} accessibilityRole="button" accessibilityLabel={`Apri ${m.media?.name ?? 'il documento'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.quoteBg, borderRadius: 10, padding: 10, minWidth: 200 }}>
      <View style={{ width: 38, height: 44, borderRadius: 6, backgroundColor: '#e5484d', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>{ext}</Text></View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={2} style={{ color: c.theirsText, fontSize: 14 }}>{m.media?.name ?? 'Documento'}</Text>
        <Text style={{ color: c.meta, fontSize: 11 }}>{fmtSize(m.media?.size)} {ext}</Text>
      </View>
    </Pressable>
  );
}

export function LocationCard({ m, onLongPress }: { m: ChatMessage; onLongPress?: () => void }) {
  const c = useChatColors();
  const l = m.location!;
  return (
    <Pressable onPress={() => void Linking.openURL(`https://maps.google.com/?q=${l.lat},${l.lng}`)} onLongPress={onLongPress} delayLongPress={280} style={{ minWidth: 210 }}>
      <View style={{ height: 96, borderRadius: 10, backgroundColor: c.light ? '#cfe3d4' : '#1e3b34', alignItems: 'center', justifyContent: 'center' }}><Icon name="location" size={36} color={c.light ? '#2f6b45' : '#7be0b0'} /></View>
      <Text style={{ color: c.theirsText, fontSize: 14, marginTop: 6 }}>{l.label ?? 'Posizione condivisa'}</Text>
      <Text style={{ color: c.meta, fontSize: 11 }}>{l.lat.toFixed(5)}, {l.lng.toFixed(5)} · tocca per aprire la mappa</Text>
    </Pressable>
  );
}

export function ContactCard({ m }: { m: ChatMessage }) {
  const c = useChatColors();
  const [open, setOpen] = useState(false);
  const name = m.contact?.name ?? 'Contatto';
  const phone = m.contact?.phone;
  const run = async (fn: () => Promise<unknown> | void) => {
    try { await fn(); } catch (e) { alertT('Non riuscito', e instanceof Error ? e.message : String(e)); }
  };
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={translateText(`Contatto ${name}: azioni`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 200 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.quoteBg, alignItems: 'center', justifyContent: 'center' }}><Icon name="contact" size={22} color={c.theirsText} /></View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.theirsText, fontSize: 15, fontWeight: '600' }}>{name}</Text>
          {phone ? <Text style={{ color: c.meta, fontSize: 12 }}>{phone}</Text> : null}
          <Text style={{ color: c.read, fontSize: 11, marginTop: 2 }}>Tocca per chiamare o salvare</Text>
        </View>
      </Pressable>
      <Sheet visible={open} title={name} onClose={() => setOpen(false)}>
        {phone ? <Body muted style={{ marginBottom: 12 }}>{phone}</Body> : <Body muted style={{ marginBottom: 12 }}>Nessun numero in questo contatto.</Body>}
        {phone ? <Btn title="Chiama" icon="phone" onPress={() => { setOpen(false); void run(() => Linking.openURL(`tel:${cleanPhone(phone)}`)); }} /> : null}
        <Btn ghost title="Salva in rubrica" icon="contact" style={{ marginTop: 8 }} onPress={() => { setOpen(false); setTimeout(() => void run(() => saveContactToBook(name, phone)), 300); }} />
        {phone ? <Btn ghost title="Copia numero" icon="copy" style={{ marginTop: 8 }} onPress={() => { setOpen(false); void run(async () => { await Clipboard.setStringAsync(phone); toast('Numero copiato'); }); }} /> : null}
      </Sheet>
    </>
  );
}

export function PollCard({ m, me, onVote }: { m: ChatMessage; me: string; onVote: (optId: string) => void }) {
  const c = useChatColors();
  const p = m.poll!;
  const total = p.options.reduce((s, o) => s + o.votes.length, 0);
  return (
    <View style={{ minWidth: 230 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Icon name="poll" size={17} color={c.theirsText} /><Text style={{ color: c.theirsText, fontSize: 15, fontWeight: '700', flex: 1 }}>{p.q}</Text></View>
      <Text style={{ color: c.meta, fontSize: 11, marginBottom: 6 }}>{p.multi ? 'Seleziona una o più opzioni' : 'Seleziona un’opzione'}</Text>
      {p.options.map((o) => {
        const mineVote = o.votes.includes(me);
        const pct = total ? o.votes.length / total : 0;
        return (
          <Pressable key={o.id} onPress={() => onVote(o.id)} style={{ marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 }}><Icon name={mineVote ? 'checksquare' : 'square'} size={17} color={mineVote ? c.read : c.meta} /><Text style={{ color: c.theirsText, fontSize: 14, flex: 1 }}>{o.t}</Text></View>
              <Text style={{ color: c.meta, fontSize: 13 }}>{o.votes.length}</Text>
            </View>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: c.quoteBg, marginTop: 3 }}><View style={{ height: 4, borderRadius: 2, width: `${pct * 100}%`, backgroundColor: c.read }} /></View>
          </Pressable>
        );
      })}
      <Text style={{ color: c.meta, fontSize: 11 }}>{total} {total === 1 ? 'voto' : 'voti'}</Text>
    </View>
  );
}


export const wallpapers: Record<string, { label: string; dark: string; light: string }> = {
  default: { label: 'LifePilot', dark: '#07090d', light: '#eef1f6' },
  verde: { label: 'Verde', dark: '#0e2a22', light: '#d6ecdf' },
  blu: { label: 'Blu', dark: '#0f1f33', light: '#d8e6f7' },
  viola: { label: 'Viola', dark: '#241a38', light: '#e6dcf5' },
  nero: { label: 'Nero', dark: '#000000', light: '#ffffff' },
};
export const wallColor = (key: string | undefined, c: { light: boolean }) => { const w = wallpapers[key ?? 'default'] ?? wallpapers.default; return c.light ? w.light : w.dark; };
