import { ChatBgSheet } from '@/components/chat/ChatBgSheet';
import { wallLabel } from '@/lib/chatBg';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Pressable, Share, View } from 'react-native';
import { Text } from '@/components/T';

import { PickPeopleSheet } from '@/components/chat/NewChat';
import { MediaViewer, wallpapers } from '@/components/chat/parts';
import { UserAvatar } from '@/components/network';
import { Body, Btn, Card, Item, Page, Row, Sheet, TabRow, IL } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { TimedSheet } from '@/components/chat/Once';
import { translateText } from '@/i18n/core';
import { timedLabel } from '@/lib/chatTimed';
import { openDocument } from '@/lib/openDoc';
import { fmtSize } from '@/lib/chatMedia';
import { fmtDur } from '@/lib/chatList';
import { go, goBack } from '@/lib/nav';
import { useApp } from '@/store/app';
import { dayLabel, fmtClock, isMuted, previewOf, urlRe, useChat, visibleMsgs } from '@/store/chat';
import { useNet } from '@/store/network';
import { toast } from '@/store/toast';
import { confirmDelete } from '@/lib/confirm';
import { Icon } from '@/lib/icons';
import { WRITE_LABEL, effectiveTier } from '@/lib/club';
import { memberCounts, mkey, useClub } from '@/store/club';
import { leaveClub } from '@/store/clubFlow';
import { dayLong } from '@/components/club/format';


/** Porta al messaggio nella chat. */
function ToMsg({ onPress }: { onPress: () => void }) { const t = useTheme(); return <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={translateText('Vai al messaggio')} style={{ padding: 6 }}><Icon name="comment" size={18} color={t.muted} /></Pressable>; }

export default function ChatInfo() {
  const t = useTheme();
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const me = useApp((s) => s.account.name);
  const chat = useChat((s) => s.chats[id]);
  const settings = useChat((s) => s.settings);
  const messages = useChat((s) => s.messages[id]);
  const blocked = useChat((s) => s.blocked);
  const st = useChat.getState;
  const [tab, setTab] = useState('Media');
  const [viewer, setViewer] = useState<number | null>(null);
  const [sheet, setSheet] = useState<null | 'mute' | 'disappear' | 'wall' | 'clear' | 'delete' | 'leave' | 'add'>(null);
  const [member, setMember] = useState<string | null>(null);

  const club = useClub((s) => (chat?.clubId ? s.clubs[chat.clubId] : undefined));
  const memberships = useClub((s) => s.memberships);
  const msgs = useMemo(() => visibleMsgs(messages, me).filter((m) => !m.deletedForAll && !m.viewOnce).reverse(), [messages, me]); // dal più recente
  const media = msgs.filter((m) => m.kind === 'image' || m.kind === 'video');
  const docs = msgs.filter((m) => m.kind === 'file');
  const voices = msgs.filter((m) => m.kind === 'audio');
  const links = msgs.flatMap((m) => ((m.text ?? '').match(urlRe) ?? []).map((u) => ({ u, ts: m.ts, mid: m.id })));
  const starred = msgs.filter((m) => m.starredBy?.includes(me));

  if (!chat) return <Page id="chatInfo" back><Body muted>Chat non trovata.</Body></Page>;
  const isGroup = chat.type === 'group';
  const isClub = chat.type === 'club' && !!club;
  const clubOwner = isClub && club!.owner === me;
  const clubMs = isClub ? Object.values(memberships).filter((x) => x.clubId === club!.id && x.user !== club!.owner && effectiveTier(x) !== 'none') : [];
  const myM = isClub ? memberships[mkey(club!.id, me)] : undefined;
  const iAmAdmin = chat.admins.includes(me);
  const isBlocked = blocked.includes(chat.name);
  const muted = isMuted(chat);
  const dis = timedLabel(chat.disappearingSec);
  const show = (mid: string) => go('conversationPage', { id, jump: mid, t: String(Date.now()) });

  async function exportChat() {
    const text = [...msgs].reverse().map((m) => `[${dayLabel(m.ts)} ${fmtClock(m.ts)}] ${m.from === 'system' ? '' : m.from + ': '}${previewOf(m)}`).join('\n');
    try { await Share.share({ message: text || 'Chat vuota', title: `Chat con ${chat!.name}` }); } catch { toast('Esportazione annullata'); }
  }

  const sect = (label: string) => <Body small muted style={{ marginTop: 14, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.6 }}>{label}</Body>;

  return (
    <Page id="chatInfo" back>
      <View style={{ alignItems: 'center', marginVertical: 14 }}>
        {isClub ? <View style={{ width: 92, height: 92, borderRadius: 30, backgroundColor: '#e5a10033', alignItems: 'center', justifyContent: 'center' }}><Icon name="lifeclub" size={44} color={t.text} /></View> : isGroup ? <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: '#5b8def33', alignItems: 'center', justifyContent: 'center' }}><Icon name="users" size={44} color={t.text} /></View> : <UserAvatar name={chat.name} size={92} />}
        <Text style={{ color: t.text, fontSize: 24, fontWeight: '800', marginTop: 10 }}>{chat.name}</Text>
        <Body small muted>{isClub ? `LifeClub di ${club!.owner} · ${memberCounts({ memberships }, club!).subscribers} iscritti` : isGroup ? `Gruppo · ${chat.members.length} partecipanti` : 'Contatto'}</Body>
        {isClub && <Btn small ghost style={{ marginTop: 10 }} title="Apri il LifeClub" onPress={() => go('clubPage', { id: club!.id })} />}
        {!isGroup && !isClub && <Btn small ghost style={{ marginTop: 10 }} title="Vedi profilo" onPress={() => go('userProfile', { name: chat.name })} />}
        {(isGroup || isClub) && chat.description ? <Body small style={{ marginTop: 8, textAlign: 'center' }}>{chat.description}</Body> : null}
      </View>

      <Card>
        <TabRow options={['Media', 'Documenti', 'Vocali', 'Link']} value={tab} onChange={setTab} />
        {tab === 'Media' && (media.length === 0 ? <Body small muted>Nessuna foto o video condiviso.</Body> : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            {media.map((m, i) => (
              <Pressable key={m.id} onPress={() => setViewer(i)} style={{ width: '32.5%', aspectRatio: 1, borderRadius: 6, overflow: 'hidden', backgroundColor: t.item }}>
                <Image source={{ uri: m.media?.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                {m.kind === 'video' && <View style={{ position: 'absolute', end: 4, bottom: 4 }}><Icon name="play" size={14} color="#fff" fill="#fff" /></View>}
              </Pressable>
            ))}
          </View>
        ))}
        {tab === 'Documenti' && (docs.length === 0 ? <Body small muted>Nessun documento condiviso.</Body> : docs.map((m, i) => (
          <Item key={m.id} last={i === docs.length - 1} onPress={() => { if (m.media?.uri && !m.media.uri.startsWith('dm:')) void openDocument({ uri: m.media.uri, name: m.media.name ?? 'Documento', mime: m.media.mime }); else toast('Sto scaricando il file: riprova tra un attimo'); }}><Row><View style={{ flex: 1 }}><IL icon="file">{m.media?.name}</IL><Body small muted>{`${m.from === me ? 'Tu' : m.from} · ${dayLabel(m.ts)} ${fmtSize(m.media?.size) ?? ''}`}</Body></View><ToMsg onPress={() => show(m.id)} /></Row></Item>
        )))}
        {tab === 'Vocali' && (voices.length === 0 ? <Body small muted>Nessun vocale.</Body> : voices.map((m, i) => (
          <Item key={m.id} last={i === voices.length - 1} onPress={() => show(m.id)}><Row><IL icon="mic">{`${translateText(m.from === me ? 'Tu' : m.from)} · ${fmtDur(m.media?.durationMs ?? 0)}`}</IL><Body small muted>{dayLabel(m.ts)}</Body></Row></Item>
        )))}
        {tab === 'Link' && (links.length === 0 ? <Body small muted>Nessun link condiviso.</Body> : links.map((l, i) => (
          <Item key={i} last={i === links.length - 1} onPress={() => void Linking.openURL(/^https?:/i.test(l.u) ? l.u : `https://${l.u}`)}><Row><Body numberOfLines={1} color="#34a0f1" style={{ flex: 1 }}>{l.u}</Body><ToMsg onPress={() => show(l.mid)} /></Row></Item>
        )))}
      </Card>

      <Card>
        <Item onPress={() => go('conversationPage', { id, find: '1', t: String(Date.now()) })}><IL icon="search">Cerca nella chat</IL></Item>
        {!isClub ? <Item onPress={() => go('lifedrive', { folder: 'Chat', chat: id })}><IL icon="lifedrive">I file di questa chat in LifeDrive</IL></Item> : null}
        <Item onPress={() => go('starredPage', { id })}><Row><IL icon="star">Messaggi importanti</IL><Body muted>{starred.length}</Body></Row></Item>
        <Item onPress={() => setSheet('mute')}><Row><IL icon="bell-off">Silenzia notifiche</IL><Body muted>{muted ? 'Sì' : 'No'}</Body></Row></Item>
        <Item onPress={() => setSheet('disappear')}><Row><IL icon="timer">Messaggi a tempo</IL><Body muted>{dis}</Body></Row></Item>
        <Item onPress={() => setSheet('wall')}><Row><IL icon="image">Sfondo chat</IL><Body muted>{wallLabel(chat.wallpaper ?? settings.wallpaper, (k) => wallpapers[k]?.label)}</Body></Row></Item>
        <Item onPress={() => st().patchChat(id, { pinned: !chat.pinned })}><Row><IL icon="pin">Fissa in alto</IL><Body muted>{chat.pinned ? 'Sì' : 'No'}</Body></Row></Item>
        <Item last onPress={() => { st().patchChat(id, { archived: !chat.archived }); toast(chat.archived ? 'Chat ripristinata' : 'Chat archiviata'); }}><Row><IL icon="archive">Archivia chat</IL><Body muted>{chat.archived ? 'Sì' : 'No'}</Body></Row></Item>
      </Card>

      {isClub && (
        <Card>
          <Item><Row><IL icon="comment">Chi può scrivere</IL><Body muted>{WRITE_LABEL[club!.chat.write]}</Body></Row></Item>
          {club!.chat.slowSec > 0 && <Item><Row><IL icon="timer">Modalità lenta</IL><Body muted>{`${club!.chat.slowSec} s`}</Body></Row></Item>}
          {!clubOwner && myM && <Item last><Row><IL icon="lifeclub">La tua iscrizione</IL><Body muted>{myM.tier === 'premium' ? (myM.status === 'annullata' ? `Premium fino al ${dayLong(myM.endsAt)}` : 'Premium') : myM.tier === 'free' ? 'Gratis' : 'Follower'}</Body></Row></Item>}
          {clubOwner && <Item last onPress={() => go('clubStudio', { id: club!.id })}><Row><IL icon="edit">Permessi e chat nello Studio</IL></Row></Item>}
        </Card>
      )}
      {isClub && clubOwner && (
        <Card>
          <Body bold>{clubMs.length === 0 ? 'Nessun iscritto su questo telefono' : `${clubMs.length} iscritti su questo telefono`}</Body>
          {clubMs.map((x, i) => (
            <Item key={x.user} last={i === clubMs.length - 1} onPress={() => setMember(x.user)}>
              <Row><Row style={{ justifyContent: 'flex-start', flex: 1 }} gap={10}><UserAvatar name={x.user} size={32} /><Body>{x.user}</Body></Row>{x.mutedByOwner && <Text style={{ color: t.muted, fontSize: 11 }}>SILENZIATO</Text>}</Row>
            </Item>
          ))}
        </Card>
      )}
      {isGroup && (
        <Card>
          <Row><Body bold>{chat.members.length} partecipanti</Body>{iAmAdmin && <Pressable onPress={() => setSheet('add')}><Text style={{ color: t.accent, fontWeight: '700' }}>+ Aggiungi</Text></Pressable>}</Row>
          {chat.members.map((n, i) => (
            <Item key={n} last={i === chat.members.length - 1} onPress={() => n !== me && setMember(n)}>
              <Row><Row style={{ justifyContent: 'flex-start', flex: 1 }} gap={10}><UserAvatar name={n} size={32} /><Body>{n === me ? 'Tu' : n}</Body></Row>{chat.admins.includes(n) && <Text style={{ color: t.accent, fontSize: 11, fontWeight: '700' }}>ADMIN</Text>}</Row>
            </Item>
          ))}
        </Card>
      )}

      <Card>
        <Item onPress={exportChat}><IL icon="share">Esporta chat</IL></Item>
        {!isGroup && <Item onPress={() => { st().block(chat.name, !isBlocked); toast(isBlocked ? `${chat.name} sbloccato` : `${chat.name} bloccato`); }}><Body color={t.danger}>{isBlocked ? `Sblocca ${chat.name}` : `Blocca ${chat.name}`}</Body></Item>}
        <Item onPress={() => { useNet.getState().report(chat.name); toast('Segnalazione inviata, verrà valutata'); }}><Body color={t.danger}>Segnala {isGroup ? 'gruppo' : chat.name}</Body></Item>
        <Item last={!isGroup && !isClub} onPress={() => setSheet('clear')}><Body color={t.danger}>Svuota chat</Body></Item>
        {isGroup && <Item last onPress={() => setSheet('leave')}><Body color={t.danger}>Esci dal gruppo</Body></Item>}
        {isClub && !clubOwner && <Item last onPress={() => {
          const prev = myM;
          confirmDelete(`la tua iscrizione a «${club!.name}»`, () => { const r = leaveClub(club!); toast(r.immediate ? 'Hai lasciato il LifeClub' : `Premium annullato: accesso fino al ${dayLong(r.endsAt)}`); if (r.immediate) go('messagesPage'); }, () => { useClub.getState().putMembership(prev, me, club!.id); }, { title: 'Uscire dal LifeClub?', okLabel: 'Esci', undoMessage: 'Hai lasciato il LifeClub' });
        }}><Body color={t.danger}>Esci dal LifeClub</Body></Item>}
        {!isClub && <Item last onPress={() => setSheet('delete')}><Body color={t.danger}>Elimina chat</Body></Item>}
      </Card>

      <MediaViewer items={media} index={viewer} onClose={() => setViewer(null)} onShow={(m) => { setViewer(null); setTimeout(() => show(m.id), 300); }} />
      {isGroup && <PickPeopleSheet visible={sheet === 'add'} onClose={() => setSheet(null)} addTo={{ chatId: id, existing: chat.members }} />}

      <Sheet visible={sheet === 'mute'} title="Silenzia notifiche" onClose={() => setSheet(null)}>
        {([['8 ore', 8 * 3600000], ['1 settimana', 7 * 86400000], ['Sempre', 3650 * 86400000]] as [string, number][]).map(([l, ms]) => <Item key={l} onPress={() => { st().patchChat(id, { mutedUntil: Date.now() + ms }); setSheet(null); }}><Body>{l}</Body></Item>)}
        <Item last onPress={() => { st().patchChat(id, { mutedUntil: undefined }); setSheet(null); }}><Body>Riattiva notifiche</Body></Item>
      </Sheet>
      <TimedSheet chatId={id} me={me} visible={sheet === 'disappear'} onClose={() => setSheet(null)} />
      <ChatBgSheet visible={sheet === 'wall'} value={chat.wallpaper ?? settings.wallpaper} onPick={(k) => { st().patchChat(id, { wallpaper: k }); }} onClose={() => setSheet(null)} onReopen={() => setSheet('wall')} />
      <Sheet visible={sheet === 'clear'} title="Svuotare la chat?" onClose={() => setSheet(null)}>
        <Item onPress={() => { setSheet(null); confirmDelete('tutti i messaggi di questa chat', () => { st().clearChat(id, false); toast('Chat svuotata'); }); }}><Body color={t.danger}>Svuota tutto</Body></Item>
        <Item last onPress={() => { st().clearChat(id, true); setSheet(null); toast('Chat svuotata (preferiti mantenuti)'); }}><Body>Svuota e tieni i messaggi preferiti</Body></Item>
      </Sheet>
      <Sheet visible={sheet === 'delete'} title="Eliminare la chat?" onClose={() => setSheet(null)}>
        <Body small muted style={{ marginBottom: 10 }}>La chat e i suoi messaggi verranno rimossi da questo dispositivo.</Body>
        <Btn danger title="Elimina" onPress={() => { st().deleteChat(id); setSheet(null); go('messagesPage'); }} />
      </Sheet>
      <Sheet visible={sheet === 'leave'} title="Uscire dal gruppo?" onClose={() => setSheet(null)}>
        <Btn danger title="Esci" onPress={() => { st().leaveGroup(id, me); setSheet(null); goBack(); }} />
      </Sheet>
      <Sheet visible={!!member} title={member ?? ''} onClose={() => setMember(null)}>
        <Item onPress={() => { const n = member!; setMember(null); const d = st().ensureDm(n, me); go('conversationPage', { id: d }); }}><Body>Scrivi a {member}</Body></Item>
        {isClub && clubOwner && member && <Item onPress={() => { const mm = member; setMember(null); const on = !memberships[mkey(club!.id, mm)]?.mutedByOwner; useClub.getState().ownerMuteMember(club!.id, mm, on); toast(on ? `${mm} non può più scrivere` : `${mm} può scrivere di nuovo`); }}><Body>{memberships[mkey(club!.id, member)]?.mutedByOwner ? 'Riabilita a scrivere' : 'Silenzia in questa chat'}</Body></Item>}
        {isClub && clubOwner && member && <Item onPress={() => { const mm = member; setMember(null); confirmDelete(`${mm} dal LifeClub`, () => useClub.getState().ownerRemoveMember(club!.id, mm), undefined, { okLabel: 'Rimuovi' }); }}><Body color={t.danger}>Rimuovi dal LifeClub</Body></Item>}
        <Item onPress={() => { const n = member!; setMember(null); go('userProfile', { name: n }); }}><Body>Vedi profilo</Body></Item>
        {!isClub && iAmAdmin && member && <Item onPress={() => { st().setAdmin(id, member, !chat.admins.includes(member)); setMember(null); }}><Body>{chat.admins.includes(member) ? 'Rimuovi come admin' : 'Rendi admin'}</Body></Item>}
        {!isClub && iAmAdmin && member && <Item last onPress={() => { const m = member; setMember(null); confirmDelete('questa persona dal gruppo', () => st().removeMember(id, m, me), undefined, { okLabel: 'Rimuovi' }); }}><Body color={t.danger}>Rimuovi dal gruppo</Body></Item>}
      </Sheet>
    </Page>
  );
}
