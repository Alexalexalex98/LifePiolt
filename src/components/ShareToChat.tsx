import { useState } from 'react';

import { Body, Btn, Card, Input, Item, Row, Sheet } from '@/components/ui';
import { t as tl } from '@/i18n/core';
import { useApp } from '@/store/app';
import { useChat } from '@/store/chat';
import { toast } from '@/store/toast';

/** Manda un file a una persona o a un gruppo dentro LifePilot. */
export function ShareToChat({ file, onClose }: { file: { uri?: string; name: string; image?: boolean; size?: number } | null; onClose: () => void }) {
  const [who, setWho] = useState('');
  const me = useApp((s) => s.account.name);
  const chats = useChat((s) => s.chats); const last = useChat((s) => s.messages);
  const close = () => { setWho(''); onClose(); };
  const targets = Object.values(chats).filter((c) => c.type !== 'club' && (c.name ?? '').toLowerCase().includes(who.trim().toLowerCase()))
    .sort((a, b) => ((last[b.id]?.slice(-1)[0]?.ts) ?? 0) - ((last[a.id]?.slice(-1)[0]?.ts) ?? 0));
  const send = (chatId: string, label: string) => {
    if (!file) return;
    useChat.getState().send(chatId, me, { kind: 'file', media: { uri: file.uri ?? '', name: file.name, size: file.size, mime: file.image ? 'image/jpeg' : /\.pdf$/i.test(file.name) ? 'application/pdf' : undefined } });
    close(); toast(tl('«{0}»: messo nella chat con {1}', file.name, label));
  };
  const toNew = () => { const n = who.trim(); if (n) send(useChat.getState().ensureDm(n, me), n); };
  return (
    <Sheet visible={!!file} title={`Condividi «${file?.name ?? ''}»`} onClose={close}>
      <Body small muted style={{ marginBottom: 8 }}>Scegli la chat a cui mandare il file, oppure scrivi il nome di una persona.</Body>
      <Input placeholder="Cerca o scrivi un nome…" value={who} onChangeText={setWho} />
      <Card>
        {targets.length === 0 ? <Body small muted>Nessuna chat trovata.</Body> : targets.slice(0, 12).map((c, i) => (
          <Item key={c.id} last={i === Math.min(targets.length, 12) - 1} onPress={() => send(c.id, c.name ?? 'chat')}>
            <Row><Body style={{ flex: 1 }}>{c.name}</Body><Body small muted>{c.type === 'group' ? 'Gruppo' : 'Chat'}</Body></Row>
          </Item>
        ))}
      </Card>
      {who.trim() && !targets.some((c) => (c.name ?? '').toLowerCase() === who.trim().toLowerCase()) ? <Btn style={{ marginTop: 10 }} title={`Invia a ${who.trim()}`} onPress={toNew} /> : null}
    </Sheet>
  );
}
