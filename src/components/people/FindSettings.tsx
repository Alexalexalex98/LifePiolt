import { useEffect, useState } from 'react';

import { Body, Btn, Card, H, Input, Pill, Row, Toggle } from '@/components/ui';
import { t as tl } from '@/i18n/core';
import { myHints, saveHints, type Hints } from '@/lib/peopleApi';
import { INTEREST_CATALOG, useInterests } from '@/store/interests';
import { toast } from '@/store/toast';

/** «Fatti trovare»: cosa può usare chi mi ha conosciuto per ritrovarmi. Spento di partenza; niente si copia da solo dal telefono. */
export function FindSettings() {
  const [h, setH] = useState<Hints | null>(null); const [word, setWord] = useState(''); const [busy, setBusy] = useState(false); const [dirty, setDirty] = useState(false);
  const it = useInterests();
  useEffect(() => { let on = true; void myHints().then((r) => { if (on && r.ok) setH(r.data); }); return () => { on = false; }; }, []);
  if (!h) return null;
  if (!h.adult) return <Card><H>Fatti trovare dagli indizi</H><Body small muted>{tl('Per la sicurezza di tutti questa funzione è solo per chi ha almeno 18 anni.')}</Body></Card>;
  const save = async (n: Hints) => { const old = h; setH(n); setBusy(true); const r = await saveHints(n); setBusy(false); if (r.ok) { setH(r.data); setDirty(false); } else { setH(old); toast(r.message); } return r.ok; };
  const edit = (p: Partial<Hints>) => { setH({ ...h, ...p }); setDirty(true); };
  const add = (l: string[]) => { const now = new Set(h.interests.map((x) => x.toLowerCase())); edit({ interests: [...h.interests, ...l.map((x) => x.trim()).filter((x) => x && !now.has(x.toLowerCase()))].slice(0, 15) }); };
  const mine = [...INTEREST_CATALOG.filter((c) => it.selected.includes(c.id)).map((c) => c.label), ...it.custom.map((c) => c.label)];
  return (
    <Card>
      <H>Fatti trovare dagli indizi</H>
      <Toggle label={tl('Trovami da quello che mi piace')} value={h.enabled} onChange={(v) => { void save({ ...h, enabled: v }); }} hint={tl('Chi ti ha conosciuto scrive il tuo nome e quello che si ricorda, per esempio «canguri». Vale solo ciò che scrivi qui sotto, più la tua bio e i tuoi post pubblici.')} />
      {h.enabled ? (
        <>
          <Input placeholder="Cosa ti piace? Es. canguri" value={word} onChangeText={setWord} returnKeyType="done" onSubmitEditing={() => { add(word.split(',')); setWord(''); }} />
          <Row gap={8} style={{ justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: 8 }}>
            <Btn small ghost icon="plus" title="Aggiungi" onPress={() => { add(word.split(',')); setWord(''); }} />
            {mine.length && !h.interests.length ? <Btn small ghost title="Parti dai miei interessi" onPress={() => add(mine)} /> : null}
          </Row>
          {h.interests.length ? <Row gap={6} style={{ justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: 8 }}>{h.interests.map((x) => <Pill key={x} icon="x" label={x} onPress={() => edit({ interests: h.interests.filter((y) => y !== x) })} />)}</Row> : null}
          <Input placeholder="Città (facoltativa)" value={h.city} onChangeText={(city) => edit({ city })} maxLength={60} style={{ marginTop: 8 }} />
          <Body small muted style={{ marginTop: 6 }}>{tl('Non scrivere indirizzi, orari o luoghi dove vai spesso.')}</Body>
          {dirty ? <Btn icon="check" disabled={busy} title="Salva" onPress={() => { void save(h).then((ok) => { if (ok) toast('Salvato'); }); }} style={{ marginTop: 8 }} /> : null}
        </>
      ) : null}
      <Toggle label={tl('Ricevo saluti da chi non conosco')} value={h.allow_hello} onChange={(v) => { void save({ ...h, allow_hello: v }); }} hint={tl('Massimo 2 messaggi a persona, senza link. Poi decidi tu se accettare, rifiutare o bloccare.')} />
    </Card>
  );
}
