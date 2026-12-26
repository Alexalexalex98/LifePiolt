import { useEffect } from 'react';
import { Pressable, View } from 'react-native';

import { useToday } from '@/components/casa/shared';
import { Text } from '@/components/T';
import { Body, Btn, Card, Empty } from '@/components/ui';
import { useInk, useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { Icon } from '@/lib/icons';
import { go } from '@/lib/nav';
import { openDocument } from '@/lib/openDoc';
import { WARRANTY_FOLDER, productExpiry, remaining, sortPurchases, statusOf } from '@/lib/warranty';
import { docOf, tidyWarranties } from '@/lib/warrantyDrive';
import { useLife } from '@/store/life';
import { useWarranty } from '@/store/warranty';

const fmt = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

/** La cartella «Garanzie» di LifeDrive: cosa è in garanzia, quando è stato comprato e quando scade si legge subito; toccando si apre il documento. */
export function WarrantyFolder({ q }: { q: string }) {
  const th = useTheme(); const ink = useInk(); const today = useToday();
  const items = useWarranty((s) => s.items); const drive = useLife((s) => s.drive);
  useEffect(() => { tidyWarranties(); }, []);
  const list = sortPurchases(items, today).filter((p) => `${p.store} ${p.file ?? ''} ${p.products.map((x) => x.name).join(' ')}`.toLowerCase().includes(q));
  const known = new Set(items.map((p) => docOf(p)?.uri).filter(Boolean));
  const loose = drive.filter((f) => f.folder === WARRANTY_FOLDER && !known.has(f.uri) && f.n.toLowerCase().includes(q));
  const tone = { attiva: '#22c55e', 'in scadenza': '#f59e0b', scaduta: th.danger };
  return (
    <>
      <Btn small icon="plus" title="Aggiungi una garanzia" onPress={() => go('warranties', { add: '1', t: String(Date.now()) })} />
      <View style={{ height: 12 }} />
      {!list.length && !loose.length ? <Card><Empty text="Qui trovi scontrini e garanzie: aggiungi il primo con una foto o un file." /></Card> : null}
      {list.map((p) => {
        const d = docOf(p);
        return (
          <Pressable key={p.id} accessibilityRole="button" onPress={() => { if (d) void openDocument({ uri: d.uri, name: d.name }); else go('warranties'); }} style={{ marginBottom: 12, padding: 16, borderRadius: 20, backgroundColor: th.card, borderWidth: 1, borderColor: th.border, gap: 14 }}>
            {p.products.map((x) => {
              const e = productExpiry(p, x); const c = ink(tone[statusOf(e, today)]);
              return (
                <View key={x.id} style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: c + '22', alignItems: 'center', justifyContent: 'center' }}><Icon name="shield" size={20} color={c} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: th.text, fontSize: 17, fontWeight: '800' }}>{x.name}</Text>
                    <Body small muted>{`${tl('Comprato il')} ${fmt(p.date)}${p.store ? ` · ${p.store}` : ''}`}</Body>
                    <Body small bold>{`${tl('In garanzia fino al')} ${fmt(e)}`}</Body>
                    <Text style={{ color: c, fontSize: 13, fontWeight: '800', marginTop: 2 }}>{tl(remaining(today, e).label)}</Text>
                  </View>
                </View>
              );
            })}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="file" size={14} color={th.muted} /><Body small muted numberOfLines={1} style={{ flex: 1 }}>{d ? d.name : tl('Nessun documento allegato')}</Body></View>
          </Pressable>
        );
      })}
      {loose.map((f) => (
        <Card key={f.id}>
          <Body bold numberOfLines={1}>{f.n}</Body>
          <Body small muted>Non so ancora cosa c'è in garanzia: leggo il documento e segno le date.</Body>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Btn small title="Leggi i dati" onPress={() => go('warranties', { file: f.id, t: String(Date.now()) })} />
            <Btn small ghost title="Apri" onPress={() => { void openDocument({ uri: f.uri, name: f.n }); }} />
          </View>
        </Card>
      ))}
    </>
  );
}
