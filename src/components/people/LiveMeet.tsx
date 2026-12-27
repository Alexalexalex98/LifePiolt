import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';

import { Body, Btn, Card, H, Item, Row } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { agoText, mapsUrl } from '@/lib/findPeople';
import { crossMe, liveList, type Cross, type Live } from '@/lib/peopleApi';
import { endLive, startLive } from '@/social/crossSync';
import { usePrefs } from '@/store/prefs';
import { toast } from '@/store/toast';

const left = (until: string) => Math.max(1, Math.ceil((Date.parse(until) - Date.now()) / 60000));

/** Chi hai appena incrociato: puoi mostrare dove sei per 15 minuti e, se lo fa lei, aprire il suo punto in Maps. Ognuno decide solo per sé. */
export function LiveMeet() {
  const th = useTheme(); const on = usePrefs((s) => s.crossOn); const focused = useIsFocused(); const [met, setMet] = useState<Cross['met']>([]); const [live, setLive] = useState<Live>({ mine: [], to_me: [] }); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { const [c, l] = await Promise.all([crossMe(), liveList()]); if (c.ok) setMet(c.data.met); if (l.ok) setLive(l.data); }, []);
  useEffect(() => {
    if (!on || !focused) return;
    const first = setTimeout(() => { void load(); }, 0); const i = setInterval(() => { void load(); }, 10000);
    return () => { clearTimeout(first); clearInterval(i); };
  }, [on, focused, load]);
  if (!on) return null;
  const can = met.filter((p) => p.can_live && !live.mine.some((m) => m.user_id === p.user_id));
  if (!can.length && !live.mine.length && !live.to_me.length) return null;
  const run = async (f: () => Promise<string | null>) => { if (busy) return; setBusy(true); const no = await f(); if (no) toast(no); await load(); setBusy(false); };
  return (
    <Card accent={th.positive}>
      <H>Vi siete incrociati</H>
      {live.to_me.map((p) => (
        <Item key={`t${p.user_id}`}>
          <Body bold>{`${p.display_name} ${tl('ti mostra dove si trova')}`}</Body>
          <Body small muted>{`${tl('Posizione aggiornata')} ${agoText(p.age)} · ${tl('ancora')} ${left(p.until)} min`}</Body>
          <Btn icon="location" title="Apri in Maps" onPress={() => { void Linking.openURL(mapsUrl(p.lat, p.lng)).catch(() => toast('Non riesco ad aprire Maps')); }} style={{ marginTop: 8 }} />
          <Body small muted style={{ marginTop: 6 }}>{tl('In Maps il punto resta fermo: se si sposta, torna qui e riaprilo.')}</Body>
        </Item>
      ))}
      {live.mine.length ? (
        <Item>
          <Body bold>{`${live.mine.map((m) => m.display_name).join(', ')} ${tl(live.mine.length > 1 ? 'vedono dove sei' : 'vede dove sei')}`}</Body>
          <Body small muted>{`${tl('Ancora')} ${Math.max(...live.mine.map((m) => left(m.until)))} min. ${tl('Si aggiorna anche se apri Maps o spegni lo schermo, finché non chiudi del tutto LifePilot.')}`}</Body>
          <Btn danger title="Ferma la condivisione" disabled={busy} onPress={() => { void run(endLive); }} style={{ marginTop: 8 }} />
        </Item>
      ) : null}
      {can.map((p) => (
        <Item key={p.user_id}>
          <Row gap={10}><Body bold>{p.display_name}</Body></Row>
          <Btn ghost icon="location" disabled={busy} title="Mostra dove sono per 15 minuti" onPress={() => { void run(() => startLive(p.user_id)); }} style={{ marginTop: 8 }} />
        </Item>
      ))}
    </Card>
  );
}
