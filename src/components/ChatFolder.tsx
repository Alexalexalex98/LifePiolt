import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { UserAvatar } from '@/components/network';
import { Text } from '@/components/T';
import { Body, Btn, Card, Empty, Item, Row, TabRow } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { linkChatFile, livePhoto } from '@/lib/driveSave';
import { Icon } from '@/lib/icons';
import { go } from '@/lib/nav';
import { dayLabel, useChat } from '@/store/chat';
import { useLife, type DriveFile } from '@/store/life';

/** Collega a LifeDrive anche foto e file passati in chat prima che esistesse questa cartella. */
export function tidyChatFiles(): void {
  const { chats, messages } = useChat.getState();
  for (const c of Object.values(chats)) if (c.type !== 'club') for (const m of messages[c.id] ?? []) if (m.media?.uri) linkChatFile(c, m);
}

/** La cartella «Chat» di LifeDrive: una riga per persona o gruppo, e dentro foto, video e documenti che vi siete mandati. */
export function ChatFolder({ q, open, onOpen, onFile }: { q: string; open: string | null; onOpen: (id: string | null) => void; onFile: (f: DriveFile) => void }) {
  const t = useTheme(); const drive = useLife((s) => s.drive); const chats = useChat((s) => s.chats); const [tab, setTab] = useState('Media');
  const by = new Map<string, { who: string; ts: number; files: { f: DriveFile; ts: number }[] }>();
  for (const f of drive) for (const id of new Set((f.chats ?? []).map((c) => c.id))) {
    const refs = f.chats!.filter((c) => c.id === id); const ts = Math.max(...refs.map((r) => r.ts)); const g = by.get(id) ?? { who: chats[id]?.name ?? refs[0]!.who, ts: 0, files: [] };
    g.files.push({ f, ts }); g.ts = Math.max(g.ts, ts); by.set(id, g);
  }
  const cur = open ? by.get(open) : undefined;
  if (!cur) {
    const people = [...by].filter(([, g]) => g.who.toLowerCase().includes(q)).sort((a, b) => b[1].ts - a[1].ts);
    if (!people.length) return <Card><Empty text="Qui trovi foto, video e documenti delle chat, divisi per persona." /></Card>;
    return <Card>{people.map(([id, g], i) => (
      <Item key={id} last={i === people.length - 1} onPress={() => onOpen(id)}>
        <Row><Row style={{ flex: 1, justifyContent: 'flex-start' }} gap={12}>{chats[id]?.type === 'group' ? <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#5b8def33', alignItems: 'center', justifyContent: 'center' }}><Icon name="users" size={20} color={t.text} /></View> : <UserAvatar name={g.who} size={42} />}<View style={{ flex: 1 }}><Body bold numberOfLines={1}>{g.who}</Body><Body small muted>{`${g.files.length} file · ${tl(dayLabel(g.ts))}`}</Body></View></Row><Icon name="chevron-right" size={18} color={t.muted} /></Row>
      </Item>))}</Card>;
  }
  const list = cur.files.filter(({ f }) => f.n.toLowerCase().includes(q)).sort((a, b) => b.ts - a.ts);
  const media = list.filter(({ f }) => f.photo || f.folder === 'Foto' || f.folder === 'Video'); const docs = list.filter((x) => !media.includes(x));
  return (
    <Card>
      <Row><Pressable onPress={() => onOpen(null)} hitSlop={10} accessibilityRole="button" accessibilityLabel={tl('Tutte le chat')} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}><Icon name="arrow-left" size={20} color={t.text} /><Body bold numberOfLines={1} style={{ flex: 1 }}>{cur.who}</Body></Pressable>{chats[open!] ? <Btn small ghost title="Apri la chat" onPress={() => go('conversationPage', { id: open! })} /> : null}</Row>
      <View style={{ height: 10 }} />
      <TabRow options={['Media', 'Documenti']} value={tab} onChange={setTab} />
      {tab === 'Media' ? (media.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>{media.map(({ f }) => (
        <Pressable key={f.id} onPress={() => onFile(f)} accessibilityRole="button" accessibilityLabel={f.n} style={{ width: '32.3%', aspectRatio: 1, borderRadius: 6, overflow: 'hidden', backgroundColor: t.item }}><Image source={{ uri: livePhoto(f.uri) }} style={{ width: '100%', height: '100%' }} contentFit="cover" />{/video/i.test(f.n) || /\.(mp4|mov)$/i.test(f.uri ?? '') ? <View style={{ position: 'absolute', end: 4, bottom: 4 }}><Icon name="play" size={14} color="#fff" fill="#fff" /></View> : null}</Pressable>))}</View> : <Body small muted>Nessuna foto o video condiviso.</Body>)
        : docs.length ? docs.map(({ f, ts }, i) => <Item key={f.id} last={i === docs.length - 1} onPress={() => onFile(f)}><Row><Row style={{ flex: 1, justifyContent: 'flex-start' }} gap={10}><Icon name="file" size={20} color={t.muted} /><Body numberOfLines={1} style={{ flex: 1 }}>{f.n}</Body></Row><Text style={{ color: t.muted, fontSize: 12 }}>{tl(dayLabel(ts))}</Text></Row></Item>) : <Body small muted>Nessun documento condiviso.</Body>}
    </Card>
  );
}
