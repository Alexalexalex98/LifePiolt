import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DocView } from '@/components/doc/DocView';
import { ShareToChat } from '@/components/ShareToChat';
import { Btn, Page } from '@/components/ui';
import { livePhoto } from '@/lib/driveSave';
import { printFile, saveFile, shareOut } from '@/lib/fileOut';

/** Visualizzatore di documenti: PDF e immagini si leggono qui, si mandano in chat, si stampano, si salvano o si danno ad altre app. */
export default function DocViewPage() {
  const p = useLocalSearchParams<{ uri?: string; name?: string }>();
  const raw = String(p.uri ?? ''), uri = livePhoto(raw) ?? raw, name = String(p.name ?? 'Documento');
  const [send, setSend] = useState(false);
  return (
    <Page id="docView" back title={name} scroll={false}>
      {/* in alto: in basso le bolle di Theia e del portafoglio coprirebbero i pulsanti */}
      <Btn icon="send" title="Manda a una persona su LifePilot" onPress={() => setSend(true)} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 10 }}>
        <Btn small ghost title="Stampa" onPress={() => { void printFile(uri, name); }} />
        <Btn small ghost title="Salva sul telefono" onPress={() => { void saveFile(uri, name); }} />
        <Btn small ghost icon="share" title="Altre app" onPress={() => { void shareOut(uri, name); }} />
      </View>
      <View style={{ flex: 1, borderRadius: 16, overflow: 'hidden', backgroundColor: '#0b0e14' }}>{uri ? <DocView uri={uri} name={name} /> : null}</View>
      <ShareToChat file={send ? { uri, name, image: /\.(jpe?g|png|heic|webp)$/i.test(name) } : null} onClose={() => setSend(false)} />
    </Page>
  );
}
