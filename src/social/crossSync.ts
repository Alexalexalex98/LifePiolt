import * as Location from 'expo-location';
import { AppState, Platform } from 'react-native';

import { crossMe, crossPing, liveList, livePing, liveStart, liveStop } from '@/lib/peopleApi';
import { registerPush } from '@/lib/push';
import { useApp } from '@/store/app';
import { usePrefs } from '@/store/prefs';

/** «Ci siamo incrociati»: solo se l'hai acceso, solo con l'app aperta, una posizione ogni 25 secondi: chi si incontra lo sa in circa mezzo minuto. Il server non risponde mai chi c'è vicino. */
let started = false; let busy = false; let live = false; let liveBusy = false;

/** Chiede i permessi quando lo accendi. null = tutto a posto, altrimenti il perché. */
export async function allowCross(): Promise<string | null> {
  if (Platform.OS === 'web') return 'Si accende dal telefono, non dal browser.';
  try {
    const p = await Location.requestForegroundPermissionsAsync();
    if (!p.granted) return 'Serve il permesso della posizione: puoi darlo da Impostazioni > LifePilot > Posizione.';
    void registerPush(true); return null;
  } catch { return 'La posizione non è disponibile su questo telefono.'; }
}

export async function crossTick(): Promise<void> {
  if (busy || Platform.OS === 'web' || !usePrefs.getState().crossOn || useApp.getState().demo || AppState.currentState !== 'active') return;
  busy = true;
  try {
    if (!(await Location.getForegroundPermissionsAsync()).granted) return;
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    if (usePrefs.getState().crossOn) await crossPing(coords.latitude, coords.longitude, coords.accuracy);
  } catch { /* senza posizione non succede niente */ } finally { busy = false; }
}

/** Mostra dove sono a chi ho appena incrociato, per 15 minuti. null = partita, altrimenti il perché. */
export async function startLive(to: string): Promise<string | null> {
  if (Platform.OS === 'web') return 'La posizione si condivide dal telefono, non dal browser.';
  const no = await allowCross(); if (no) return no;
  try {
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const r = await liveStart(to, coords.latitude, coords.longitude, coords.accuracy); if (!r.ok) return r.message;
    live = true; return null;
  } catch { return 'Non riesco a leggere la tua posizione: riprova.'; }
}
export async function endLive(): Promise<string | null> { live = false; const r = await liveStop(); return r.ok ? null : r.message; }
async function liveTick(): Promise<void> {
  if (!live || liveBusy || AppState.currentState !== 'active') return; liveBusy = true;
  try {
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    if (live) { const r = await livePing(coords.latitude, coords.longitude, coords.accuracy); if (r.ok && r.data === 0) live = false; }
  } catch { /* si riprova tra poco */ } finally { liveBusy = false; }
}
/** Dopo un riavvio: se stavo ancora condividendo, riprendo ad aggiornare. */
const resume = () => { if (usePrefs.getState().crossOn && !useApp.getState().demo) void liveList().then((r) => { if (r.ok && r.data.mine.length) live = true; }); };

export function startCrossSync(): void {
  if (started || Platform.OS === 'web') return; started = true;
  // la scelta vera sta sul server: se l'hai spento da un altro telefono, si spegne anche qui
  if (usePrefs.getState().crossOn) void crossMe().then((r) => { if (r.ok) usePrefs.getState().setCrossOn(r.data.enabled); });
  resume(); void crossTick();
  AppState.addEventListener('change', (s) => { if (s === 'active') { void crossTick(); void liveTick(); } });
  setInterval(() => { void crossTick(); }, 25000); setInterval(() => { void liveTick(); }, 10000);
}
