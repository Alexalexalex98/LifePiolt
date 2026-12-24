import { Platform } from 'react-native';

import { t } from '@/i18n/core';
import { newlyLow, type PantryItem } from '@/lib/fitness/pantry';
import { ensureHandler, ensureKindChannels, isSupported, native } from '@/lib/notify';
import { KINDS, kindEnabled } from '@/lib/notifyKinds';
import { LOW_ACTION, LOW_CATEGORY } from '@/lib/lowStockAction';
import { useApp } from '@/store/app';
import { usePantry } from '@/store/pantry';

/** «Sta finendo»: notifica con il tasto «Metti in lista». Una sola per volta che un prodotto scende sotto la scorta minima. */
export async function notifyLow(items: PantryItem[]): Promise<void> {
  if (!items.length || !isSupported()) return;
  try {
    const app = useApp.getState();
    if (!app.notif?.push || !kindEnabled(app.notifKinds, 'promemoria')) return;
    const N = native(); if (!N) return;
    if ((await N.getPermissionsAsync()).status !== 'granted') return;
    ensureHandler();
    await ensureKindChannels();
    /* aprendo l'app il tasto funziona sempre, anche se l'app era chiusa del tutto */
    await N.setNotificationCategoryAsync(LOW_CATEGORY, [{ identifier: LOW_ACTION, buttonTitle: t('Metti in lista'), options: { opensAppToForeground: true } }]);
    const x = items[0]!;
    const left = `${String(x.qty).replace('.', ',')} ${x.unit}`;
    const one = items.length === 1;
    const title = one ? (x.qty > 0 ? t('{0}: sta finendo', x.name) : t('{0}: è finito', x.name)) : t('In frigo stanno finendo {0} prodotti', items.length);
    const names = items.slice(0, 4).map((i) => i.name).join(', ') + (items.length > 4 ? ` ${t('e altri {0}', items.length - 4)}` : '');
    const body = one ? (x.qty > 0 ? t('In frigo ne restano {0}. Lo metto nella lista della spesa?', left) : t('Lo metto nella lista della spesa?')) : t('{0}. Li metto nella lista della spesa?', names);
    await N.scheduleNotificationAsync({
      content: { title, body, sound: true, categoryIdentifier: LOW_CATEGORY, data: { kind: 'promemoria', ref: 'reminder:low', low: items.map((i) => i.id).join(',') } },
      trigger: Platform.OS === 'android' ? { channelId: KINDS.promemoria.channel.id } : null,
    });
  } catch { /* mai bloccare l'app per una notifica */ }
}

let started = false;
/** Guarda il frigo: appena qualcosa comincia a finire parte l'avviso. */
export function watchLowStock(): void {
  if (started) return;
  started = true;
  usePantry.subscribe((s, p) => {
    if (s.items === p.items || !s.lowAlert) return;
    const low = newlyLow(p.items, s.items, s.shop);
    if (low.length) void notifyLow(low);
  });
}
