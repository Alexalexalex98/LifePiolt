import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { FindPerson } from '@/components/people/FindPerson';
import { LiveMeet } from '@/components/people/LiveMeet';
import { ProfilePreview } from '@/components/people/ProfilePreview';
import { Hellos } from '@/components/people/Hellos';
import { QrScanner } from '@/components/QrScanner';
import { SocialGate } from '@/components/people/SocialGate';
import { Body, Btn, Card, H, Item, Page, Row, Sheet } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { t as tl } from '@/i18n/core';
import { go } from '@/lib/nav';
import { parseQr, type Card as PCard } from '@/lib/people';
import { answerFollow, followRequests, personByCode } from '@/lib/peopleApi';
import { useSocialStatus } from '@/social/socialAccess';
import { serverState, type ServerState } from '@/lib/teams';
import { toast } from '@/store/toast';

/** Trova persone: per nome e cognome, @nome utente, codice o QR. Chi ha il profilo privato si trova solo con il codice o il QR. */
function PeopleInner() {
  const th = useTheme(); const admin = useSocialStatus().admin;
  const [scan, setScan] = useState(false); const [card, setCard] = useState<PCard | null>(null); const [reqs, setReqs] = useState<PCard[]>([]); const [server, setServer] = useState<ServerState | null>(null);
  const loadReqs = async () => { const r = await followRequests(); if (r.ok) setReqs(r.data); };
  useEffect(() => { void serverState().then((s) => { setServer(s); if (s === 'ok') void loadReqs(); }); }, []);

  const scanned = async (raw: string) => {
    setScan(false); const code = parseQr(raw); if (!code) { toast('Questo QR non è di un profilo LifePilot'); return; }
    const r = await personByCode(code); if (r.ok) setCard(r.data); else toast(r.message);
  };
  const answer = async (c: PCard, ok: boolean) => { const r = await answerFollow(c.user_id, ok); toast(r.ok ? (ok ? 'Accettata' : 'Rifiutata') : r.message); await loadReqs(); };

  return (
    <Page id="people" title="Trova persone" back>
      {server && server !== 'ok' ? (
        <Card accent={th.warn}><H>Serve un account</H><Body muted>{tl('La ricerca delle persone serve un account verificato e la connessione al server.')}</Body></Card>
      ) : (
        <>
          <FindPerson />
          <Row gap={8} style={{ justifyContent: 'flex-start', marginBottom: 12, flexWrap: 'wrap' }}>
            <Btn small ghost icon="camera" title="Scansiona un QR" onPress={() => setScan(true)} />
            <Btn small ghost title="Il mio codice" onPress={() => go('myCode')} />{admin ? <Btn small ghost title="Segnalazioni" onPress={() => go('adminReports')} /> : null}
          </Row>
          <LiveMeet />
          <Hellos />
          {reqs.length ? (
            <Card accent={th.warn}>
              <H>Richieste di follow</H>
              {reqs.map((c, i) => (
                <Item key={c.user_id} last={i === reqs.length - 1}>
                  <Row gap={10}><View style={{ flex: 1 }}><Body bold>{c.display_name}</Body>{c.username ? <Body small muted>{`@${c.username}`}</Body> : null}</View><Btn small icon="check" title="Accetta" onPress={() => { void answer(c, true); }} /><Btn small ghost title="Rifiuta" onPress={() => { void answer(c, false); }} /></Row>
                </Item>
              ))}
            </Card>
          ) : null}
        </>
      )}
      <Sheet visible={scan} title="Scansiona il QR di un profilo" onClose={() => setScan(false)}><QrScanner onCode={(t) => { void scanned(t); }} onClose={() => setScan(false)} /></Sheet>
      <ProfilePreview card={card} onClose={() => setCard(null)} onChange={setCard} />
    </Page>
  );
}

export default function People() { return <SocialGate id="people" title="Persone"><PeopleInner /></SocialGate>; }
