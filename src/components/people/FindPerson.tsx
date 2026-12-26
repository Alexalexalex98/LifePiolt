import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ProfilePreview } from '@/components/people/ProfilePreview';
import { Text } from '@/components/T';
import { Body, Btn, Card, Empty, H, Input, Item, Pill, Row } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { askSend, logSend } from '@/lib/aiConsent';
import { aiChatRaw, aiServerConfigured } from '@/lib/aiServer';
import { keepPrecise, memoryPrompt, parseMemoryReply, readMemory, whyText, type Clue } from '@/lib/findPeople';
import { Icon } from '@/lib/icons';
import { initials, queryKind, type Card as PCard } from '@/lib/people';
import { findPeople, personByCode, searchPeople } from '@/lib/peopleApi';
import { serverState } from '@/lib/teams';
import { toast } from '@/store/toast';

/** Il ricordo diventa indizi: con l'AI se vuoi, altrimenti con la lettura del telefono. All'AI va solo questa frase, mai i profili degli altri. */
async function clues(memo: string): Promise<Clue[]> {
  const local = readMemory(memo); if (!memo.trim() || !aiServerConfigured) return local;
  if (!(await askSend('data', tl('Solo la descrizione che hai scritto qui, per capire cosa cercare. Non il nome, non i profili degli altri.')))) return local;
  logSend('data', memo.length, [tl('descrizione di una persona da cercare')]);
  const reply = await Promise.race([aiChatRaw(memoryPrompt(memo)).catch(() => ''), new Promise<string>((r) => { setTimeout(() => r(''), 12000); })]);
  const ai = parseMemoryReply(reply); return ai ? keepPrecise(ai, local) : local;
}

/** La finestra della ricerca: il nome (se lo sai) e «Cosa ti ricordi?». Con `onName` disegna anche il campo del nome; senza, il nome sta già nella barra sopra. */
export function FindPanel({ name, onName, onClose }: { name: string; onName?: (v: string) => void; onClose?: () => void }) {
  const th = useTheme(); const [memo, setMemo] = useState(''); const [busy, setBusy] = useState(''); const [list, setList] = useState<PCard[] | null>(null); const [used, setUsed] = useState<Clue[]>([]); const [card, setCard] = useState<PCard | null>(null);
  const search = async () => {
    const who = name.trim(); const k = queryKind(who); const some = memo.trim();
    if (!who && !some) { toast('Scrivi il nome o quello che ti ricordi'); return; }
    if (who.length === 1 || (who && k === 'short' && who.startsWith('@'))) { toast('Scrivi almeno 2 lettere del nome, oppure lascialo vuoto'); return; }
    if (busy) return; setBusy('Cerco…');
    if ((await serverState()) !== 'ok') { setBusy(''); toast('Per cercare le persone serve un account verificato e la connessione'); return; }
    let cl: Clue[] = [];
    if (some && k !== 'code' && k !== 'username') { setBusy('Leggo la descrizione…'); cl = await clues(some); setBusy('Cerco…'); }
    if (!who && cl.length < 2) { setBusy(''); setUsed(cl); setList(null); toast('Senza il nome servono almeno 2 indizi, per esempio «occhi verdi, canguri»'); return; }
    const r = k === 'code' ? await personByCode(who) : k === 'username' ? await searchPeople(who) : await findPeople(who, cl);
    setBusy(''); if (!r.ok) { toast(r.message); return; }
    const found = Array.isArray(r.data) ? r.data : [r.data]; setUsed(cl); setList(found); if (k === 'code' && found.length === 1) setCard(found[0]!);
  };
  const update = (c: PCard) => { setCard(c); setList((l) => l?.map((x) => (x.user_id === c.user_id ? { ...x, ...c } : x)) ?? l); };
  return (
    <View>
      <Card>
        {onName ? (
          <Row gap={6}>
            <Input flex={1} autoFocus placeholder="Come si chiama? (facoltativo)" value={name} onChangeText={onName} autoCapitalize="none" returnKeyType="search" onSubmitEditing={() => { void search(); }} />
            {onClose ? <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={tl('Chiudi la ricerca')} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}><Icon name="x" size={22} color={th.text} /></Pressable> : null}
          </Row>
        ) : null}
        <H>Cosa ti ricordi?</H>
        <Input multiline value={memo} onChangeText={setMemo} maxLength={600} accessibilityLabel="Cosa ti ricordi?" placeholder={tl('Per esempio: occhi verdi, capelli ricci e castani, porta gli occhiali, ama i canguri, vive a Lugano')} />
        <Btn icon="search" disabled={!!busy} title={busy || (onName ? 'Cerca' : 'Trova la persona')} onPress={() => { void search(); }} />
        <Body small muted style={{ marginTop: 8 }}>{tl('Se non ti ricordi il nome bastano due indizi. Trovi solo chi ha acceso «Trovami», e solo da ciò che ha scelto di mostrare.')}</Body>
      </Card>
      {used.length ? <Row gap={6} style={{ justifyContent: 'flex-start', flexWrap: 'wrap', marginBottom: 10, alignItems: 'center' }}><Body small muted>{tl('Ho cercato:')}</Body>{used.map((c) => <Pill key={c.f ?? c.w} label={c.l} />)}</Row> : null}
      {list ? (
        <Card>
          <H>{list.length > 1 && used.length ? 'Dalla più vicina alla descrizione' : 'Risultati'}</H>
          {list.length === 0 ? <Empty text={tl(used.length ? 'Nessuno corrisponde. Forse non ha acceso «Trovami», oppure non ha scritto queste cose di sé. Prova con altri indizi.' : 'Nessuno trovato con questo nome. Forse non è ancora su LifePilot, oppure ha il profilo privato: in quel caso serve il suo codice o il suo QR.')} /> : list.map((c, i) => (
            <Item key={c.user_id} last={i === list.length - 1} onPress={() => setCard(c)}>
              <Row gap={12}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: th.chip, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: th.text, fontWeight: '800' }}>{initials(c.display_name)}</Text></View>
                <View style={{ flex: 1 }}><Body bold>{c.display_name}</Body>{c.username ? <Body small muted>{`@${c.username}`}</Body> : null}{whyText(c) ? <Body small color={c.matched?.length ? th.positive : th.muted}>{whyText(c)}</Body> : null}</View>
                {c.follow ? <Body small muted>{tl(c.follow === 'pending' ? 'Richiesta inviata' : 'Segui già')}</Body> : null}
              </Row>
            </Item>
          ))}
        </Card>
      ) : null}
      <ProfilePreview card={card} onClose={() => setCard(null)} onChange={update} />
    </View>
  );
}

/** Barra di ricerca chiusa: al tocco diventa la finestra con i due campi. */
export function FindPerson() {
  const th = useTheme(); const [open, setOpen] = useState(false); const [name, setName] = useState('');
  if (open) return <FindPanel name={name} onName={setName} onClose={() => { setOpen(false); setName(''); }} />;
  return (
    <Pressable onPress={() => setOpen(true)} accessibilityRole="search" accessibilityLabel={tl('Cerca una persona')} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, borderRadius: 999, paddingHorizontal: 16, backgroundColor: th.input, borderWidth: 1, borderColor: th.inputBorder, marginBottom: 12, opacity: pressed ? 0.7 : 1 })}>
      <Icon name="search" size={19} color={th.muted} /><Text style={{ color: th.muted, fontSize: 16 }}>{tl('Cerca una persona')}</Text>
    </Pressable>
  );
}
