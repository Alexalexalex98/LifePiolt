import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Body, Btn, Card, H, Input, Pill, Row, Toggle } from '@/components/ui';
import { t as tl } from '@/i18n/core';
import { LOOK } from '@/lib/findPeople';
import { myHints, saveHints, saveLook, type Hints } from '@/lib/peopleApi';
import { INTEREST_CATALOG, useInterests } from '@/store/interests';
import { toast } from '@/store/toast';

/** «Fatti trovare»: cosa può usare chi mi ha conosciuto per ritrovarmi. Spento di partenza; niente si copia da solo dal telefono. */
export function FindSettings() {
  const [h, setH] = useState<Hints | null>(null); const [word, setWord] = useState(''); const [busy, setBusy] = useState(false); const [dirty, setDirty] = useState(false);
  const it = useInterests();
  useEffect(() => { let on = true; void myHints().then((r) => { if (on && r.ok) setH(r.data); }); return () => { on = false; }; }, []);
  if (!h) return null;
  if (!h.adult) return <Card><H>Fatti trovare dagli indizi</H><Body small muted>{tl('Per la sicurezza di tutti questa funzione è solo per chi ha almeno 18 anni.')}</Body></Card>;
  const save = async (n: Hints) => { const old = h; setH(n); setBusy(true); let r = await saveHints(n); if (r.ok) { const l = await saveLook(n.look); r = l.ok ? { ok: true, data: { ...r.data, look: n.look } } : l; } setBusy(false); if (r.ok) { setH(r.data); setDirty(false); } else { setH(old); toast(r.message); } return r.ok; };
  const edit = (p: Partial<Hints>) => { setH({ ...h, ...p }); setDirty(true); };
  const add = (l: string[]) => { const now = new Set(h.interests.map((x) => x.toLowerCase())); edit({ interests: [...h.interests, ...l.map((x) => x.trim()).filter((x) => x && !now.has(x.toLowerCase()))].slice(0, 15) }); };
  const pick = (k: string, v: string, many?: boolean) => { const f = `${k}:${v}`; const on = h.look.includes(f); edit({ look: on ? h.look.filter((x) => x !== f) : [...h.look.filter((x) => many || !x.startsWith(`${k}:`)), f].slice(0, 12) }); };
  const mine = [...INTEREST_CATALOG.filter((c) => it.selected.includes(c.id)).map((c) => c.label), ...it.custom.map((c) => c.label)];
  return (
    <Card>
      <H>Fatti trovare dagli indizi</H>
      <Toggle label={tl('Trovami')} value={h.enabled} onChange={(v) => { void save({ ...h, enabled: v }); }} hint={tl('Chi ti ha conosciuto ti ritrova da quello che si ricorda: cosa ti piace, come sei, la città. Anche senza sapere il tuo nome. Vale solo ciò che scegli qui sotto, più la tua bio e i tuoi post pubblici. Se è spento, dagli indizi non ti trova nessuno.')} />
      {h.enabled ? (
        <>
          <Input placeholder="Cosa ti piace? Es. canguri" value={word} onChangeText={setWord} returnKeyType="done" onSubmitEditing={() => { add(word.split(',')); setWord(''); }} />
          <Row gap={8} style={{ justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: 8 }}>
            <Btn small ghost icon="plus" title="Aggiungi" onPress={() => { add(word.split(',')); setWord(''); }} />
            {mine.length && !h.interests.length ? <Btn small ghost title="Parti dai miei interessi" onPress={() => add(mine)} /> : null}
          </Row>
          {h.interests.length ? <Row gap={6} style={{ justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: 8 }}>{h.interests.map((x) => <Pill key={x} icon="x" label={x} onPress={() => edit({ interests: h.interests.filter((y) => y !== x) })} />)}</Row> : null}
          <Input placeholder="Città (facoltativa)" value={h.city} onChangeText={(city) => edit({ city })} maxLength={60} style={{ marginTop: 8 }} />
          <Body bold style={{ marginTop: 10 }}>{tl('Come sei (facoltativo)')}</Body>
          {LOOK.map((g) => (
            <View key={g.k} style={{ marginTop: 8 }}>
              <Body small muted>{tl(g.label)}</Body>
              <Row gap={6} style={{ justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: 4 }}>{g.v.map((v) => <Pill key={v} label={v} on={h.look.includes(`${g.k}:${v}`)} onPress={() => pick(g.k, v, g.many)} />)}</Row>
            </View>
          ))}
          <Body small muted style={{ marginTop: 6 }}>{tl('Non scrivere indirizzi, orari o luoghi dove vai spesso.')}</Body>
          {dirty ? <Btn icon="check" disabled={busy} title="Salva" onPress={() => { void save(h).then((ok) => { if (ok) toast('Salvato'); }); }} style={{ marginTop: 8 }} /> : null}
        </>
      ) : null}
      <Toggle label={tl('Ricevo saluti da chi non conosco')} value={h.allow_hello} onChange={(v) => { void save({ ...h, allow_hello: v }); }} hint={tl('Massimo 2 messaggi a persona, senza link. Poi decidi tu se accettare, rifiutare o bloccare.')} />
    </Card>
  );
}
