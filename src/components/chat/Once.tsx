import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';
import { Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/T';
import { Body, Item, Row, Sheet } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { TIMED } from '@/lib/chatTimed';
import { Icon } from '@/lib/icons';
import { useChat, type ChatMessage } from '@/store/chat';

/** Il fumetto di una foto o di un video a visualizzazioni contate (1, 2 o 3): non mostra mai l'anteprima. */
export function OnceCard({ m, mine, color, meta, onOpen, onLongPress }: { m: ChatMessage; mine: boolean; color: string; meta: string; onOpen: () => void; onLongPress: () => void }) {
  const can = !mine && !m.played;
  return (
    <Pressable onPress={can ? onOpen : undefined} onLongPress={onLongPress} delayLongPress={280} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 200, paddingVertical: 4 }}>
      <View style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderStyle: m.played ? 'dashed' : 'solid', borderColor: can ? '#22c55e' : meta, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: can ? '#22c55e' : meta, fontWeight: '800', fontSize: 15 }}>{mine ? m.maxViews ?? 1 : m.left ?? m.maxViews ?? 1}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={{ color, fontSize: 15, fontWeight: '700' }}>{tl(m.kind === 'video' ? 'Video' : 'Foto')}</Text>
        <Text style={{ color: meta, fontSize: 12 }}>{tl(m.played ? 'Aperta' : mine ? ['Si può vedere una volta sola', 'Si può vedere 2 volte', 'Si può vedere 3 volte'][(m.maxViews ?? 1) - 1]! : ['Tocca per vederla una volta', 'Puoi vederla 2 volte', 'Puoi vederla 3 volte'][Math.max(1, m.left ?? m.maxViews ?? 1) - 1]!)}</Text>
      </View>
    </Pressable>
  );
}

function OnceVideo({ uri }: { uri: string }) {
  const p = useVideoPlayer(uri, (x) => { x.loop = false; x.play(); });
  return <VideoView player={p} style={{ width: '100%', height: '100%' }} nativeControls contentFit="contain" allowsPictureInPicture={false} />;
}
export type OnceShown = { uri: string; kind: string; text?: string; left?: number; temp?: boolean };
/** A schermo intero, senza salvare né condividere. Gli screenshot sono bloccati dove il telefono lo permette. */
export function OnceViewer({ shown, onClose }: { shown: OnceShown; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (Platform.OS === 'web') return;
    void ScreenCapture.preventScreenCaptureAsync('once').catch(() => undefined);
    return () => { void ScreenCapture.allowScreenCaptureAsync('once').catch(() => undefined); };
  }, []);
  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {shown.kind === 'video' ? <OnceVideo uri={shown.uri} /> : <Image source={{ uri: shown.uri }} cachePolicy="none" style={{ width: '100%', height: '100%' }} contentFit="contain" />}
        <Pressable onPress={onClose} hitSlop={14} accessibilityRole="button" accessibilityLabel={tl('Chiudi')} style={{ position: 'absolute', top: insets.top + 10, start: 16 }}><Icon name="x" size={28} color="#fff" /></Pressable>
        <Text style={{ position: 'absolute', top: insets.top + 14, alignSelf: 'center', color: '#fff', fontSize: 13 }}>{tl(shown.left === 2 ? 'Puoi vederla ancora 2 volte' : shown.left === 1 ? 'Puoi vederla ancora una volta' : 'Quando chiudi sparisce')}</Text>
        {shown.text ? <Text style={{ position: 'absolute', bottom: insets.bottom + 20, start: 20, end: 20, color: '#fff', textAlign: 'center', fontSize: 16 }}>{shown.text}</Text> : null}
      </View>
    </Modal>
  );
}

/** Scelta del timer: 1, 8, 12 o 24 ore. */
export function TimedSheet({ chatId, me, visible, onClose }: { chatId: string; me: string; visible: boolean; onClose: () => void }) {
  const t = useTheme(); const now = useChat((s) => s.chats[chatId]?.disappearingSec ?? 0);
  return (
    <Sheet visible={visible} title="Messaggi a tempo" onClose={onClose}>
      <Body small muted style={{ marginBottom: 8 }}>I nuovi messaggi, le foto e i file di questa chat si cancellano da soli dopo il tempo scelto, per tutti e due. Quelli già mandati restano.</Body>
      {TIMED.map(([l, s], i) => <Item key={l} last={i === TIMED.length - 1} onPress={() => { if (s !== now) useChat.getState().setDisappearing(chatId, s, me); onClose(); }}><Row><Body>{l}</Body>{now === s ? <Icon name="check" size={17} color={t.accent} stroke={2.5} /> : null}</Row></Item>)}
      <Body small muted style={{ marginTop: 10 }}>Foto e file a tempo non finiscono in LifeDrive. L'altra persona può sempre fotografare lo schermo.</Body>
    </Sheet>
  );
}
