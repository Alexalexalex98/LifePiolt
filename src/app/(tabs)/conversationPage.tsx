import { ChatBackdrop } from '@/components/chat/ChatBackdrop';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { Text, TextInput } from '@/components/T';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bubble } from '@/components/chat/Bubble';
import { Composer } from '@/components/chat/Composer';
import { OnceViewer, TimedSheet, type OnceShown } from '@/components/chat/Once';
import { timedLabel } from '@/lib/chatTimed';
import { dropLocal, openOnce } from '@/social/dmFiles';
import type { SharePayload } from '@/components/chat/ShareSheets';
import { MediaViewer, fontPx, useChatColors, wallColor } from '@/components/chat/parts';
import { DeleteSheet, InfoSheet, MessageActions, PickChatsSheet, copyText, type Action } from '@/components/chat/sheets';
import { UserAvatar } from '@/components/network';
import { Body, Item, Sheet, IL } from '@/components/ui';
import { KeyboardDock } from '@/components/KeyboardDock';
import { useKeyboardInset } from '@/hooks/use-keyboard-inset';
import { startCall, scheduleCall, simulateIncoming } from '@/lib/callActions';
import { canUse } from '@/lib/ready';
import { pinnedFor } from '@/lib/groupCall';
import { useNow } from '@/lib/enroll';
import { PinnedCalls } from '@/components/chat/PinnedCalls';
import { shouldScrollToEnd } from '@/lib/keyboardInset';
import { useTheme } from '@/hooks/use-theme';
import type { Picked } from '@/lib/chatMedia';
import { searchHits } from '@/lib/chatList';
import { simulateDelivery, simulateRsvp } from '@/lib/chatSim';
import { go, goBack } from '@/lib/nav';
import { useApp } from '@/store/app';
import { dayLabel, dmId, isMuted, previewOf, useChat, visibleMsgs, type ChatMessage, type Poll } from '@/store/chat';
import { askTheiaAbout } from '@/store/theia';
import { effectiveTier } from '@/lib/club';
import { mkey, useClub } from '@/store/club';
import { canSendInClub, simulateChatReply } from '@/store/clubFlow';
import { dayKey } from '@/lib/format';
import { useLife } from '@/store/life';
import { toast } from '@/store/toast';
import { Icon } from '@/lib/icons';
import { translateText } from '@/i18n/core';

type Row = { type: 'day'; key: string; label: string } | { type: 'unread'; key: string; n: number } | { type: 'msg'; key: string; m: ChatMessage; showSender: boolean };

export default function Conversation() {
  const t = useTheme();
  const c = useChatColors();
  const insets = useSafeAreaInsets();
  const kb = useKeyboardInset();
  const params = useLocalSearchParams<{ id?: string; type?: string; key?: string; jump?: string; find?: string; t?: string }>();
  const id = params.id ?? (params.type === 'group' ? `g:${params.key}` : dmId(params.key ?? ''));
  const me = useApp((s) => s.account.name);
  const demo = useApp((s) => s.demo);
  const chat = useChat((s) => s.chats[id]);
  const allMsgs = useChat((s) => s.messages[id]);
  const settings = useChat((s) => s.settings);
  const blocked = useChat((s) => s.blocked);
  const st = useChat.getState;
  const msgs = useMemo(() => visibleMsgs(allMsgs, me), [allMsgs, me]);
  const list = useRef<FlatList<Row>>(null);
  const club = useClub((s) => (chat?.clubId ? s.clubs[chat.clubId] : undefined));
  const clubMember = useClub((s) => (chat?.clubId ? s.memberships[mkey(chat.clubId, me)] : undefined));
  const [asQuestion, setAsQuestion] = useState(false);
  const [, setTick] = useState(0);

  const [replyTo, setReplyTo] = useState<ChatMessage | undefined>();
  const [editing, setEditing] = useState<ChatMessage | undefined>();
  const [draft, setDraftState] = useState('');
  const [actionMsg, setActionMsg] = useState<ChatMessage | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<ChatMessage[] | null>(null);
  const [infoMsg, setInfoMsg] = useState<ChatMessage | null>(null);
  const [forwarding, setForwarding] = useState<ChatMessage[] | null>(null);
  const [viewer, setViewer] = useState<number | null>(null);
  const [search, setSearch] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [timed, setTimed] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);

  // crea la chat se arrivo da un profilo
  useEffect(() => { if (!chat && id.startsWith('dm:')) st().ensureDm(id.slice(3), me); }, [chat, id, me, st]);

  // bozza
  useEffect(() => { setDraftState(chat?.draft ?? ''); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);
  const setDraft = (v: string) => { setDraftState(v); st().patchChat(id, { draft: v }); };

  // segna come letta quando la schermata è aperta
  useEffect(() => { st().markRead(id, me); }, [id, me, allMsgs?.length, st]);
  useEffect(() => { st().purgeExpired(); const i = setInterval(() => st().purgeExpired(), 15000); return () => clearInterval(i); }, [st]);

  // il divisore "non letti" si calcola una sola volta all'apertura della chat
  const firstUnread = useMemo(() => {
    const lr = useChat.getState().chats[id]?.lastRead ?? 0;
    const list = visibleMsgs(useChat.getState().messages[id], me).filter((m) => m.from !== me && m.kind !== 'system' && m.ts > lr);
    return { id: list[0]?.id ?? null, n: list.length };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const rows = useMemo<Row[]>(() => {
    const src = msgs;
    const out: Row[] = [];
    let lastDay = ''; let lastFrom = ''; let unreadShown = false;
    src.forEach((m) => {
      const d = dayLabel(m.ts);
      if (d !== lastDay) { out.push({ type: 'day', key: 'd' + m.id, label: d }); lastDay = d; lastFrom = ''; }
      if (!unreadShown && m.id === firstUnread.id) { out.push({ type: 'unread', key: 'u', n: firstUnread.n }); unreadShown = true; }
      out.push({ type: 'msg', key: m.id, m, showSender: m.from !== lastFrom });
      lastFrom = m.from;
    });
    return out;
  }, [msgs, firstUnread, me]);
  // ricerca come su WhatsApp: la chat resta intera, si salta da un risultato all'altro e la parola è evidenziata
  const hits = useMemo(() => (search ? searchHits(msgs, search) : []), [msgs, search]);
  const [hit, setHit] = useState(0);
  const toHit = (i: number) => { const m = hits[i]; if (!m) return; setHit(i); jumpTo(m.id); };
  useEffect(() => { if (!search?.trim()) return; const tm = setTimeout(() => { if (hits[0]) toHit(0); }, 250); return () => clearTimeout(tm); }, [search]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (params.find) setSearch(''); }, [params.find, params.t]);
  const [once, setOnce] = useState<OnceShown | null>(null);
  async function showOnce(m: ChatMessage) { const r = await openOnce(m); if (r.uri) setOnce({ uri: r.uri, kind: m.kind, text: m.text, left: r.left, temp: r.temp }); else toast(r.error ?? 'Non riesco ad aprirla'); }

  const clockNow = useNow(15000);
  const pinnedCalls = useMemo(() => pinnedFor(msgs, me, clockNow), [msgs, me, clockNow]);
  const pinnedMsg = useMemo(() => [...msgs].reverse().find((m) => m.pinned && !m.deletedForAll), [msgs]);
  const byId = useMemo(() => Object.fromEntries(msgs.map((m) => [m.id, m])), [msgs]);
  const mediaItems = useMemo(() => msgs.filter((m) => (m.kind === 'image' || m.kind === 'video') && !m.deletedForAll && !m.viewOnce), [msgs]);

  // resta in fondo all'apertura e a ogni nuovo messaggio, anche quando le schede (agenda, inviti...) si disegnano dopo
  const stick = useRef(!params.jump);
  // quando la tastiera si apre (o cambia altezza) l'ultimo messaggio resta in vista, sopra la barra di scrittura
  const prevKb = useRef({ visible: false, height: 0 });
  useEffect(() => {
    const doScroll = shouldScrollToEnd(prevKb.current, kb) && !search;
    prevKb.current = { visible: kb.visible, height: kb.height };
    if (!doScroll) return;
    const tm = setTimeout(() => list.current?.scrollToEnd({ animated: true }), 120);
    return () => clearTimeout(tm);
  }, [kb.visible, kb.height, search]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (search || params.jump) return; stick.current = true; const tm = setTimeout(() => { stick.current = false; }, 1500); return () => clearTimeout(tm); }, [id, msgs.length, search, params.jump]);
  useEffect(() => { if (!params.jump) return; stick.current = false; setSearch(null); const tm = setTimeout(() => jumpTo(params.jump!), 350); return () => clearTimeout(tm); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [params.jump, params.t]);

  const jumpTo = useCallback((mid: string) => {
    const i = rows.findIndex((r) => r.type === 'msg' && r.m.id === mid);
    if (i < 0) { toast('Messaggio non trovato'); return; }
    stick.current = false; list.current?.scrollToIndex({ index: i, animated: true, viewPosition: 0.4 });
    setHighlight(mid); setTimeout(() => setHighlight((h) => (h === mid ? null : h)), 2400);
  }, [rows]);

  const peer = chat?.type === 'dm' ? chat.name : '';
  const isBlocked = !!peer && blocked.includes(peer);
  const left = (chat?.type === 'group' && !chat.members.includes(me)) || (chat?.type === 'club' && !!club && club.owner !== me && effectiveTier(clubMember) === 'none');
  const clubGate = chat?.type === 'club' && club ? canSendInClub(club, allMsgs) : null;
  const clubReason = chat?.type === 'club' ? (left ? 'Non sei più iscritto a questo LifeClub.' : clubGate && !clubGate.ok ? clubGate.reason : undefined) : undefined;
  // in modalità lenta il conto alla rovescia si aggiorna da solo
  useEffect(() => { if (!clubGate?.wait) return; const i = setInterval(() => setTick((n) => n + 1), 1000); return () => clearInterval(i); }, [clubGate?.wait]);
  const gate = () => { if (chat?.type !== 'club' || !club) return true; const g = canSendInClub(club, useChat.getState().messages[id]); if (!g.ok) { toast(g.reason ?? 'Non puoi scrivere qui'); setTick((n) => n + 1); } return g.ok; };
  const title = chat?.name ?? '';
  const font = fontPx(settings.fontSize);

  /* ---- invio ---- */
  function afterSend(mid: string) {
    if (chat?.type === 'club' && club) { if (demo && club.owner !== me && asQuestion) simulateChatReply(club, id, mid); return; }
    if (demo && chat?.type === 'dm') simulateDelivery(id, mid, chat.name, true);
    else if (demo && chat?.type === 'group') simulateDelivery(id, mid, chat.members.find((x) => x !== me) ?? '', false);
  }
  function sendText(text: string) {
    if (!gate()) return;
    if (editing) { st().editMsg(id, editing.id, text); setEditing(undefined); setDraft(''); return; }
    const mid = st().send(id, me, { kind: 'text', text, replyTo: replyTo?.id, ...(chat?.type === 'club' && asQuestion ? { club: { kind: 'question' as const } } : {}) });
    setReplyTo(undefined); setDraftState(''); setAsQuestion(false);
    afterSend(mid);
  }
  function sendPicked(p: Picked, caption?: string, views?: number) {
    if (!gate()) return;
    const mid = st().send(id, me, { kind: p.kind, media: p.media, location: p.location, contact: p.contact, text: caption, replyTo: replyTo?.id, ...(views ? { viewOnce: true, maxViews: views } : {}) });
    setReplyTo(undefined); afterSend(mid);
  }
  function sendVoice(uri: string, durationMs: number, waveform: number[]) {
    if (!gate()) return;
    const mid = st().send(id, me, { kind: 'audio', media: { uri, durationMs, waveform, mime: 'audio/m4a' }, replyTo: replyTo?.id });
    setReplyTo(undefined); afterSend(mid);
  }
  function sendPoll(poll: Poll) {
    if (!gate()) return; afterSend(st().send(id, me, { kind: 'poll', poll })); }
  function sendShare(m: SharePayload) {
    if (!gate()) return;
    const mid = st().send(id, me, { ...m, replyTo: replyTo?.id });
    afterSend(mid); setReplyTo(undefined);
    if (demo && m.kind === 'event' && chat) simulateRsvp(id, mid, chat.members.filter((x) => x !== me));
  }

  /* ---- azioni ---- */
  function onAction(a: Action, emoji?: string) {
    const m = actionMsg; setActionMsg(null);
    if (!m) return;
    if (a === 'react') st().react(id, m.id, me, emoji ?? null);
    if (a === 'reply') { setReplyTo(m); setEditing(undefined); }
    if (a === 'copy') copyText(m);
    if (a === 'forward') setForwarding([m]);
    if (a === 'star') toast(st().toggleStar(id, [m.id], me) ? 'Segnato come importante' : 'Tolto dagli importanti');
    if (a === 'edit') { setEditing(m); setReplyTo(undefined); setDraftState(m.text ?? ''); }
    if (a === 'info') setInfoMsg(m);
    if (a === 'delete') setDeleting([m]);
    if (a === 'select') setSelected([m.id]);
    if (a === 'theia') askAbout([m]);
    if (a === 'task' && m.text) { useLife.getState().addTask({ t: m.text.length > 90 ? m.text.slice(0, 88) + '…' : m.text, done: false }); toast('Aggiunto ai tuoi task'); }
    if (a === 'note' && m.text) { useLife.getState().saveNote(null, `Dalla chat con ${title}:\n${m.text}`); toast('Salvato nelle note'); }
    if (a === 'event' && m.text) {
      const d = new Date(); const h = Math.min(23, d.getHours() + 1);
      useLife.getState().addEvent(dayKey(d), { time: `${String(h).padStart(2, '0')}:00`, title: m.text.length > 60 ? m.text.slice(0, 58) + '…' : m.text });
      toast(`Aggiunto al piano di oggi alle ${String(h).padStart(2, '0')}:00`);
    }
  }
  function askAbout(list: ChatMessage[]) {
    const text = list.map((m) => (m.text ? (list.length > 1 ? `${m.from}: ${m.text}` : m.text) : previewOf(m))).join('\n');
    const img = list.find((m) => m.kind === 'image' && !m.viewOnce)?.media?.uri;
    askTheiaAbout({ text: text || undefined, imageUri: img, source: 'chat', label: list.length > 1 ? `${list.length} messaggi` : `Messaggio di ${list[0].from === me ? 'te' : list[0].from}`, replyToChat: id });
    setSelected([]);
  }
  const selMsgs = selected.map((x) => byId[x]).filter(Boolean);
  const exitSel = () => setSelected([]);

  function openMsg(m: ChatMessage) {
    if (selected.length) setSelected(selected.includes(m.id) ? selected.filter((x) => x !== m.id) : [...selected, m.id]);
  }
  function longPress(m: ChatMessage) {
    if (selected.length) { openMsg(m); return; }
    setActionMsg(m);
  }

  const renderItem = ({ item }: { item: Row }) => {
    if (item.type === 'day') return <View style={{ alignSelf: 'center', backgroundColor: c.quoteBg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4, marginVertical: 8 }}><Text style={{ color: c.meta, fontSize: 12 }}>{item.label}</Text></View>;
    if (item.type === 'unread') return <View style={{ alignSelf: 'center', backgroundColor: c.quoteBg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4, marginVertical: 8 }}><Text style={{ color: c.read, fontSize: 12, fontWeight: '700' }}>{item.n} {item.n === 1 ? 'messaggio non letto' : 'messaggi non letti'}</Text></View>;
    const m = item.m;
    return (
      <Bubble
        m={m} me={me} quoted={m.replyTo ? byId[m.replyTo] : undefined} isGroup={chat?.type === 'group' || chat?.type === 'club'} showSender={item.showSender}
        selected={selected.includes(m.id)} highlight={highlight === m.id} fontSize={font} starred={!!m.starredBy?.includes(me)}
        onPress={() => openMsg(m)} onLongPress={() => longPress(m)}
        onSwipeReply={() => { if (!m.deletedForAll && m.kind !== 'system') { setReplyTo(m); setEditing(undefined); } }}
        onJump={jumpTo}
        onOpenMedia={() => { if (selected.length) openMsg(m); else setViewer(mediaItems.findIndex((x) => x.id === m.id)); }}
        onVote={(o) => st().votePoll(id, m.id, o, me)}
        onReact={(mm) => setActionMsg(mm)}
        mark={search?.trim() || undefined} onOpenOnce={(mm) => { if (selected.length) openMsg(mm); else void showOnce(mm); }}
      />
    );
  };

  if (!chat) return <View style={{ flex: 1, backgroundColor: t.bg }} />;

  return (
    <KeyboardDock style={{ backgroundColor: t.bg }}>
      {/* intestazione */}
      <View style={{ paddingTop: insets.top + 6, paddingBottom: 8, paddingHorizontal: 10, backgroundColor: t.card, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
        {selected.length ? (
          <>
            <Pressable onPress={exitSel} hitSlop={10}><Icon name="x" size={22} color={t.text} /></Pressable>
            <Text style={{ flex: 1, color: t.text, fontSize: 18, fontWeight: '700' }}>{selected.length}</Text>
            {selected.length === 1 && <Pressable onPress={() => { setReplyTo(selMsgs[0]); exitSel(); }} hitSlop={8} accessibilityLabel={translateText("Rispondi")}><Icon name="reply" size={21} color={t.text} /></Pressable>}
            <Pressable onPress={() => { toast(st().toggleStar(id, selected, me) ? 'Segnati come importanti' : 'Tolti dagli importanti'); exitSel(); }} hitSlop={8} accessibilityLabel={translateText("Importante")}><Icon name="star" size={21} color={t.text} /></Pressable>
            <Pressable onPress={() => { const txt = selMsgs.map((m) => m.text).filter(Boolean).join('\n'); if (txt) copyText({ ...selMsgs[0], text: txt }); exitSel(); }} hitSlop={8} accessibilityLabel={translateText("Copia")}><Icon name="copy" size={21} color={t.text} /></Pressable>
            <Pressable onPress={() => askAbout(selMsgs)} hitSlop={8} accessibilityLabel={translateText("Chiedi a Theia")}><Icon name="sparkle" size={21} color={t.text} /></Pressable>
            <Pressable onPress={() => setForwarding(selMsgs)} hitSlop={8} accessibilityLabel={translateText("Inoltra")}><Icon name="forward" size={21} color={t.text} /></Pressable>
            <Pressable onPress={() => setDeleting(selMsgs)} hitSlop={8} accessibilityLabel={translateText("Elimina")}><Icon name="trash" size={21} color={t.danger} /></Pressable>
          </>
        ) : search != null ? (
          <>
            <Pressable onPress={() => setSearch(null)} hitSlop={10}><Icon name="arrow-left" size={22} color={t.text} /></Pressable>
            <TextInput autoFocus value={search} onChangeText={setSearch} placeholder="Cerca nella chat…" placeholderTextColor={t.muted} style={{ flex: 1, color: t.text, fontSize: 16, paddingVertical: 6 }} />
            {search.trim() ? <Text style={{ color: t.muted, fontSize: 12 }}>{hits.length ? `${Math.min(hit + 1, hits.length)}/${hits.length}` : translateText('Nessun risultato')}</Text> : null}
            <Pressable onPress={() => toHit(hit + 1)} disabled={hit + 1 >= hits.length} hitSlop={8} accessibilityRole="button" accessibilityLabel={translateText('Risultato precedente')} style={{ opacity: hit + 1 >= hits.length ? 0.3 : 1, transform: [{ rotate: '90deg' }] }}><Icon name="arrow-left" size={20} color={t.text} /></Pressable>
            <Pressable onPress={() => toHit(hit - 1)} disabled={hit <= 0 || !hits.length} hitSlop={8} accessibilityRole="button" accessibilityLabel={translateText('Risultato successivo')} style={{ opacity: hit <= 0 || !hits.length ? 0.3 : 1, transform: [{ rotate: '-90deg' }] }}><Icon name="arrow-left" size={20} color={t.text} /></Pressable>
          </>
        ) : (
          <>
            <Pressable onPress={goBack} hitSlop={10} accessibilityLabel={translateText("Indietro")}><Icon name="arrow-left" size={24} color={t.text} /></Pressable>
            <Pressable onPress={() => go('chatInfo', { id })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {chat.type === 'club' ? <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: '#e5a10033', alignItems: 'center', justifyContent: 'center' }}><Icon name="lifeclub" size={19} color={t.text} /></View> : chat.type === 'group' ? <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#5b8def33', alignItems: 'center', justifyContent: 'center' }}><Icon name="users" size={19} color={t.text} /></View> : <UserAvatar name={title} size={38} />}
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ color: t.text, fontSize: 17, fontWeight: '700' }}>{title}</Text>
                <Text numberOfLines={1} style={{ color: t.muted, fontSize: 12 }}>{chat.type === 'club' ? 'LifeClub · tocca per le info' : chat.type === 'group' ? chat.members.join(', ') : 'tocca per le info'}</Text>
              </View>
            </Pressable>
            {chat.type !== 'club' && !isBlocked && canUse('calls', demo) ? (
              <>
                <Pressable onPress={() => startCall(id, me, false)} hitSlop={8} accessibilityRole="button" accessibilityLabel={translateText('Chiamata')}><Icon name="phone" size={21} color={t.text} /></Pressable>
                <Pressable onPress={() => startCall(id, me, true)} hitSlop={8} accessibilityRole="button" accessibilityLabel={translateText('Videochiamata')}><Icon name="video" size={22} color={t.text} /></Pressable>
              </>
            ) : null}
            <Pressable onPress={() => setMenu(true)} hitSlop={10} accessibilityLabel={translateText("Menu")}><Icon name="more" size={22} color={t.text} /></Pressable>
          </>
        )}
      </View>

      {chat.disappearingSec ? <View style={{ backgroundColor: c.quoteBg, paddingVertical: 4 }}><Text style={{ color: c.meta, fontSize: 12, textAlign: 'center' }}>I messaggi scompaiono dopo {timedLabel(chat.disappearingSec)}</Text></View> : null}

      <PinnedCalls calls={pinnedCalls} me={me} onJump={(mid) => jumpTo(mid)} />
      {chat.type === 'club' && pinnedMsg && (
        <Pressable onPress={() => jumpTo(pinnedMsg.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: t.card, borderBottomWidth: 1, borderBottomColor: t.border }} accessibilityLabel={translateText("Messaggio fissato")}>
          <Icon name="pin" size={14} color={t.muted} /><Text numberOfLines={1} style={{ flex: 1, color: t.text, fontSize: 13 }}>{pinnedMsg.text}</Text>
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        <ChatBackdrop wall={chat.wallpaper ?? settings.wallpaper} />
      <FlatList
        ref={list}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingVertical: 8 }}
        data={rows}
        keyExtractor={(r) => r.key}
        renderItem={renderItem}
        extraData={[selected, highlight, settings.fontSize, search]}
        onContentSizeChange={() => { if (stick.current && !search) list.current?.scrollToEnd({ animated: false }); }}
        onScrollToIndexFailed={(e) => { list.current?.scrollToOffset({ offset: e.averageItemLength * e.index, animated: false }); setTimeout(() => list.current?.scrollToIndex({ index: e.index, animated: false, viewPosition: 0.4 }), 150); }}
        ListEmptyComponent={<Body muted small style={{ textAlign: 'center', marginTop: 40 }}>Nessun messaggio ancora: scrivi per primo.</Body>}
        keyboardShouldPersistTaps="handled"
        // su Android removeClippedSubviews (attivo di default) taglia e sovrappone le schede alte e di altezza variabile
        removeClippedSubviews={false}
        initialNumToRender={40}
        maxToRenderPerBatch={20}
        windowSize={21}
        onLayout={() => { if (stick.current && !search) list.current?.scrollToEnd({ animated: false }); }}
      />
      </View>

      <View style={{ paddingBottom: 0 }}>
        {chat.type === 'club' && !clubReason && club && club.owner !== me && (
          <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 10, paddingTop: 6, alignItems: 'center' }}>
            <Pressable onPress={() => setAsQuestion(!asQuestion)} accessibilityRole="button" accessibilityState={{ selected: asQuestion }} accessibilityLabel={translateText("Segna come domanda")} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: asQuestion ? '#e5a100' : t.chip }}>
              <Icon name="help" size={13} color={asQuestion ? '#fff' : t.text} /><Text style={{ color: asQuestion ? '#fff' : t.text, fontSize: 12, fontWeight: '700' }}>Domanda</Text>
            </Pressable>
            <Text style={{ color: t.muted, fontSize: 11, flex: 1 }}>{club.chat.slowSec ? `Modalità lenta: un messaggio ogni ${club.chat.slowSec} s` : 'La domanda viene evidenziata per il creatore'}</Text>
          </View>
        )}
        <Composer
          me={me} draft={draft} enterSends={settings.enterSends} fontSize={font}
          replyTo={replyTo} editing={editing}
          disabledReason={isBlocked ? `Hai bloccato ${peer}. Sbloccalo dalle info per scrivere.` : chat.type === 'club' ? clubReason : left ? 'Non sei più un membro di questo gruppo.' : undefined}
          onDraft={setDraft} onSendText={sendText} onSendPicked={sendPicked} onSendVoice={sendVoice} onSendPoll={sendPoll} onSendShare={sendShare} onScheduleCall={chat.type === 'group' && canUse('calls', demo) ? (o) => scheduleCall(id, me, o) : undefined}
          onCancelContext={() => { setReplyTo(undefined); if (editing) { setEditing(undefined); setDraft(''); } }}
        />
      </View>

      <MessageActions m={actionMsg} me={me} onClose={() => setActionMsg(null)} onAction={onAction}
        extra={chat.type === 'club' && club?.owner === me && actionMsg ? [{ label: actionMsg.pinned ? 'Togli dai fissati' : 'Fissa in alto', icon: 'pin', onPress: () => { const m = actionMsg; setActionMsg(null); st().messages[id]?.forEach((x) => { if (x.pinned && x.id !== m.id) st().patchMsg(id, x.id, { pinned: false }); }); st().patchMsg(id, m.id, { pinned: !m.pinned }); toast(m.pinned ? 'Messaggio non più fissato' : 'Messaggio fissato'); } }] : undefined} />
      <DeleteSheet msgs={deleting} me={me} onClose={() => setDeleting(null)} onDone={(mode) => {
        deleting?.forEach((m) => (mode === 'all' ? st().deleteForAll(id, m.id) : null));
        if (mode === 'me') st().deleteForMe(id, deleting?.map((m) => m.id) ?? [], me);
        setDeleting(null); exitSel();
      }} />
      <InfoSheet m={infoMsg} onClose={() => setInfoMsg(null)} />
      <PickChatsSheet visible={!!forwarding} title="Inoltra a…" me={me} onClose={() => setForwarding(null)} onPick={(ids) => { st().forward(ids, forwarding ?? [], me); setForwarding(null); exitSel(); toast(`Inoltrato a ${ids.length} ${ids.length === 1 ? 'chat' : 'chat'}`); }} />
      <MediaViewer items={mediaItems} index={viewer} onClose={() => setViewer(null)} onDelete={(m) => { setViewer(null); setTimeout(() => setDeleting([m]), 350); }} />

      <TimedSheet chatId={id} me={me} visible={timed} onClose={() => setTimed(false)} />
      {once ? <OnceViewer shown={once} onClose={() => { if (once.temp) dropLocal(once.uri); setOnce(null); }} /> : null}
      <Sheet visible={menu} title={title} onClose={() => setMenu(false)}>
        <Item onPress={() => { setMenu(false); go('chatInfo', { id }); }}><IL icon="info">Info {chat.type === 'club' ? 'LifeClub' : chat.type === 'group' ? 'gruppo' : 'contatto'}</IL></Item>
        {chat.type !== 'club' ? <Item onPress={() => { setMenu(false); setTimeout(() => setTimed(true), 350); }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><IL icon="timer">Messaggi a tempo</IL><Body muted small>{timedLabel(chat.disappearingSec)}</Body></View></Item> : null}
        {!!peer && <Item onPress={() => { setMenu(false); go('payments', { to: peer, tab: 'Invia' }); }}><IL icon="coin">Invia LifePoints</IL></Item>}
        <Item onPress={() => { setMenu(false); setSearch(''); }}><IL icon="search">Cerca</IL></Item>
        <Item onPress={() => { setMenu(false); setSelected([msgs[msgs.length - 1]?.id].filter(Boolean) as string[]); }}><IL icon="checksquare">Seleziona messaggi</IL></Item>
        <Item onPress={() => { setMenu(false); go('starredPage', { id }); }}><IL icon="star">Messaggi importanti</IL></Item>
        <Item onPress={() => { setMenu(false); st().patchChat(id, { mutedUntil: isMuted(chat) ? undefined : Date.now() + 8 * 3600000 }); toast(isMuted(chat) ? 'Notifiche riattivate' : 'Chat silenziata per 8 ore'); }}><IL icon={isMuted(chat) ? 'bell' : 'bell-off'}>{isMuted(chat) ? 'Riattiva notifiche' : 'Silenzia (8 ore)'}</IL></Item>
        <Item onPress={() => { setMenu(false); st().patchChat(id, { archived: !chat.archived }); toast(chat.archived ? 'Chat ripristinata' : 'Chat archiviata'); if (!chat.archived) goBack(); }}><IL icon="archive">{chat.archived ? 'Ripristina dagli archivi' : 'Archivia chat'}</IL></Item>
        {demo && chat.type === 'dm' ? <Item onPress={() => { setMenu(false); setTimeout(() => simulateIncoming(false, peer || undefined), 600); }}><IL icon="phone">Prova: chiamata in arrivo (demo)</IL></Item> : null}
        <Item last onPress={() => { setMenu(false); go('chatSettings'); }}><IL icon="gear">Impostazioni chat</IL></Item>
      </Sheet>
    </KeyboardDock>
  );
}
