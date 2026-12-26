import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, PanResponder, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Text } from '@/components/T';
import { Btn } from '@/components/ui';
import { t as tl } from '@/i18n/core';
import { fullQuad, validQuad, type Pt, type Quad } from '@/lib/paperFind';
import { flattenPaper, openForScan, type ScanBase } from '@/lib/scanPhoto';
import { toast } from '@/store/toast';

const LABELS = ['Angolo in alto a sinistra', 'Angolo in alto a destra', 'Angolo in basso a destra', 'Angolo in basso a sinistra'];

/** Isola lo scontrino dalla foto: gli angoli si trovano da soli e, se serve, si spostano con il dito. */
export function CropSheet({ uri, onDone, onCancel }: { uri: string; onDone: (uri: string) => void; onCancel: () => void }) {
  const insets = useSafeAreaInsets();
  const [base, setBase] = useState<ScanBase | null>(null); const [quad, setQuad] = useState<Quad | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 }); const [busy, setBusy] = useState(false);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => { let on = true; void openForScan(uri).then((b) => { if (!on) return; if (!b) { done.current(uri); return; } setBase(b); setQuad(b.quad ?? fullQuad(b.width, b.height, 0.08)); }); return () => { on = false; }; }, [uri]);
  const k = base && box.w ? Math.min(box.w / base.width, box.h / base.height) : 0;
  const now = useRef({ quad, k, base }); now.current = { quad, k, base };
  const pans = useMemo(() => [0, 1, 2, 3].map((i) => {
    let from: Pt = { x: 0, y: 0 };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { from = now.current.quad?.[i] ?? from; },
      onPanResponderMove: (_e, g) => { const { quad: q, k: z, base: b } = now.current; if (!q || !z || !b) return; const p = { x: Math.max(0, Math.min(b.width, from.x + g.dx / z)), y: Math.max(0, Math.min(b.height, from.y + g.dy / z)) }; setQuad(q.map((o, j) => (j === i ? p : o)) as Quad); },
    });
  }), []);
  const ok = async () => {
    if (!base || !quad) return;
    if (!validQuad(quad, base.width, base.height)) { toast('Sistema gli angoli: devono seguire i bordi del foglio'); return; }
    setBusy(true); const r = await flattenPaper(base, quad); setBusy(false);
    if (!r) toast('Non sono riuscita a ritagliare: tengo la foto intera'); onDone(r ?? base.uri);
  };
  return (
    <Modal visible animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: '#0b0e14', paddingTop: insets.top + 12, paddingBottom: insets.bottom + 14, paddingHorizontal: 18 }}>
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{tl('Ritaglia il documento')}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, textAlign: 'center', marginTop: 4, marginBottom: 12 }}>{base ? tl(base.quad ? 'Ho trovato i bordi. Se serve, sposta gli angoli.' : 'Non distinguo i bordi: porta i quattro angoli su quelli del foglio.') : tl('Cerco i bordi del foglio…')}</Text>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width - 32, h: e.nativeEvent.layout.height - 32 })}>
          {base && quad && k ? (
            <View style={{ width: base.width * k, height: base.height * k }}>
              <Image source={{ uri: base.uri }} style={{ width: '100%', height: '100%' }} accessibilityLabel={tl('Documento')} />
              <Svg width={base.width * k} height={base.height * k} style={{ position: 'absolute' }} pointerEvents="none">
                <Path fillRule="evenodd" fill="rgba(0,0,0,0.5)" d={`M0 0H${base.width * k}V${base.height * k}H0Z M${quad.map((p) => `${p.x * k} ${p.y * k}`).join('L')}Z`} />
                <Path fill="none" stroke="#22c55e" strokeWidth={2.5} d={`M${quad.map((p) => `${p.x * k} ${p.y * k}`).join('L')}Z`} />
              </Svg>
              {quad.map((p, i) => (
                <View key={i} {...pans[i]!.panHandlers} accessible accessibilityLabel={tl(LABELS[i]!)} style={{ position: 'absolute', left: p.x * k - 24, top: p.y * k - 24, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#22c55e', borderWidth: 3, borderColor: '#fff' }} />
                </View>
              ))}
            </View>
          ) : <ActivityIndicator color="#fff" size="large" />}
        </View>
        <View style={{ backgroundColor: '#fff', borderRadius: 14, marginTop: 12 }}><Btn icon="check" disabled={!base || busy} title={busy ? 'Un momento…' : 'Va bene così'} onPress={() => { void ok(); }} /></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          <Text onPress={onCancel} accessibilityRole="button" style={{ color: '#fff', fontSize: 15, fontWeight: '700', padding: 12 }}>{tl('Annulla')}</Text>
          <Text onPress={() => onDone(base?.uri ?? uri)} accessibilityRole="button" style={{ color: '#fff', fontSize: 15, fontWeight: '700', padding: 12 }}>{tl('Usa tutta la foto')}</Text>
        </View>
      </View>
    </Modal>
  );
}
