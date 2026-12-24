import { View } from 'react-native';

import { Body, Btn, Card, H, Row } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { lowStock, norm } from '@/lib/fitness/pantry';
import { usePantry } from '@/store/pantry';
import { toast } from '@/store/toast';

/** «Sta finendo»: ciò che scarseggia in frigo, con un tocco va nella lista della spesa. `ids` = solo questi prodotti. */
export function LowStockCard({ ids }: { ids?: string[] }) {
  const t = useTheme();
  const items = usePantry((s) => s.items); const shop = usePantry((s) => s.shop); const addLow = usePantry((s) => s.addLow);
  const low = lowStock(items).filter((x) => !ids || ids.includes(x.id));
  if (!low.length) return null;
  const listed = new Set(shop.filter((s) => !s.done).map((s) => norm(s.name)));
  const todo = low.filter((x) => !listed.has(norm(x.name)));
  const add = (which: string[]) => { const n = addLow(which); toast(n === 1 ? tl('Aggiunto alla lista della spesa') : tl('Aggiunti {0} prodotti alla lista della spesa', n)); };
  return (
    <Card accent={t.warn}>
      <H>{tl('Sta finendo')}</H>
      {low.map((x) => (
        <Row key={x.id} gap={8} style={{ marginTop: 6 }}>
          <View style={{ flex: 1 }}><Body>{x.name}</Body><Body small muted>{x.qty > 0 ? `${String(x.qty).replace('.', ',')} ${x.unit}` : tl('Finito')}</Body></View>
          {listed.has(norm(x.name)) ? <Body small muted>{tl('Nella lista')}</Body> : <Btn small ghost icon="plus" title={tl('Metti in lista')} onPress={() => add([x.id])} />}
        </Row>
      ))}
      {todo.length > 1 ? <Btn small style={{ marginTop: 10 }} title={tl('Metti tutto in lista')} onPress={() => add(todo.map((x) => x.id))} /> : null}
    </Card>
  );
}
