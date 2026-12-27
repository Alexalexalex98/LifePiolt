import { useEffect, useState } from 'react';

import { Body, Btn, Card, H, Item, Row, Toggle } from '@/components/ui';
import { t as tl } from '@/i18n/core';
import { crossMe, crossMute, crossSet, type Cross } from '@/lib/peopleApi';
import { allowCross, crossTick } from '@/social/crossSync';
import { usePrefs } from '@/store/prefs';
import { toast } from '@/store/toast';

/** «Ci siamo incrociati»: spento di partenza. Avvisa solo due persone che si conoscono e che l'hanno acceso tutte e due. */
export function Crossings() {
  const [c, setC] = useState<Cross | null>(null); const [busy, setBusy] = useState(false); const setOn = usePrefs((s) => s.setCrossOn); const bg = usePrefs((s) => s.crossBg); const setBg = usePrefs((s) => s.setCrossBg);
  const load = async () => { const r = await crossMe(); if (r.ok) { setC(r.data); setOn(r.data.enabled); } };
  useEffect(() => { let on = true; void crossMe().then((r) => { if (on && r.ok) { setC(r.data); setOn(r.data.enabled); } }); return () => { on = false; }; }, [setOn]);
  if (!c) return null;
  const flip = async (v: boolean) => {
    if (busy) return; setBusy(true);
    const no = v ? await allowCross() : null;
    if (no) toast(no);
    else { const r = await crossSet(v); if (r.ok) { setOn(r.data); if (r.data) void crossTick(); await load(); } else toast(r.message); }
    setBusy(false);
  };
  const pocket = async (v: boolean) => { const no = v ? await allowCross() : null; if (no) toast(no); else setBg(v); };
  const mute = async (id: string, on: boolean) => { const r = await crossMute(id, on); if (r.ok) await load(); else toast(r.message); };
  return (
    <Card>
      <H>Ci siamo incrociati</H>
      <Toggle label={tl('Avvisami se incrocio qualcuno che conosco')} value={c.enabled} onChange={(v) => { void flip(v); }} hint={tl('Se tu e un amico, o una persona che seguite a vicenda, passate a circa 20 metri, l\'avviso arriva subito a tutti e due.')} />
      {c.enabled ? <Toggle label={tl('Anche con il telefono in tasca')} value={bg} onChange={(v) => { void pocket(v); }} hint={tl('Funziona a schermo spento, finché non chiudi del tutto LifePilot. Vedi sempre che è acceso: una notifica fissa su Android, l\'indicatore blu su iPhone. Consuma più batteria.')} /> : null}
      <Body small muted>{tl('Funziona solo se l\'avete acceso entrambi e se tutti e due avete l\'app aperta oppure l\'opzione «in tasca». L\'avviso arriva in circa mezzo minuto. Poi, solo se vuoi, puoi mostrare a quella persona dove sei per 15 minuti. Teniamo un solo punto, mai il percorso, e si cancella entro circa 20 minuti.')}</Body>
      {c.met.map((p) => <Item key={p.user_id}><Row gap={8}><Body bold>{p.display_name}</Body><Btn small ghost title="Mai con questa persona" onPress={() => { void mute(p.user_id, true); }} /></Row></Item>)}
      {c.muted.map((p) => <Item key={p.user_id}><Row gap={8}><Body muted>{`${p.display_name} · ${tl('escluso')}`}</Body><Btn small ghost title="Riammetti" onPress={() => { void mute(p.user_id, false); }} /></Row></Item>)}
    </Card>
  );
}
