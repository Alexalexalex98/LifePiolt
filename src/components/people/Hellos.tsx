import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Body, Btn, Card, H, Item, Row } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { answerHello, helloList, type HelloCard } from '@/lib/peopleApi';
import { sendReport } from '@/lib/reportsApi';
import { toast } from '@/store/toast';

/** Saluti ricevuti da chi non è ancora un amico: accetti, rifiuti (non lo saprà) o blocchi e segnali. */
export function Hellos() {
  const th = useTheme(); const [list, setList] = useState<HelloCard[]>([]); const [busy, setBusy] = useState(false);
  const load = async () => { const r = await helloList(); if (r.ok) setList(r.data ?? []); };
  useEffect(() => { let on = true; void helloList().then((r) => { if (on && r.ok) setList(r.data ?? []); }); return () => { on = false; }; }, []);
  const act = async (c: HelloCard, a: 'accept' | 'decline' | 'block') => {
    setBusy(true); const r = await answerHello(c.user_id, a);
    if (!r.ok) toast(r.message);
    else {
      if (a === 'block') void sendReport({ kind: 'profile', ref: c.user_id, label: `Saluto: ${c.hello.join(' / ')}`.slice(0, 200), author: c.display_name, authorId: c.user_id, reason: 'offensivo', note: 'Saluto indesiderato' });
      toast(a === 'accept' ? 'Ora potete scrivervi in chat' : a === 'block' ? 'Bloccata e segnalata' : 'Rifiutato: non lo saprà');
      if (a === 'accept') void import('@/social/dmSync').then((m) => m.pullAfterHello()).catch(() => undefined);
    }
    await load(); setBusy(false);
  };
  if (!list.length) return null;
  return (
    <Card accent={th.accent}>
      <H>Saluti per te</H>
      {list.map((c, i) => (
        <Item key={c.user_id} last={i === list.length - 1}>
          <View style={{ gap: 6 }}>
            <Body bold>{c.display_name}</Body>
            {c.hello.map((x, k) => <Body key={k}>{x}</Body>)}
            <Row gap={8} style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
              <Btn small icon="check" disabled={busy} title="Accetta" onPress={() => { void act(c, 'accept'); }} />
              <Btn small ghost disabled={busy} title="Rifiuta" onPress={() => { void act(c, 'decline'); }} />
              <Btn small ghost danger disabled={busy} title="Blocca e segnala" onPress={() => { void act(c, 'block'); }} />
            </Row>
          </View>
        </Item>
      ))}
      <Body small muted>{tl('Finché non accetti può scriverti al massimo 2 messaggi. Se rifiuti non lo viene a sapere.')}</Body>
    </Card>
  );
}
