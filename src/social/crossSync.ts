import * as Location from 'expo-location';
import { AppState, Platform } from 'react-native';

import { crossMe, crossPing } from '@/lib/peopleApi';
import { registerPush } from '@/lib/push';
import { useApp } from '@/store/app';
import { usePrefs } from '@/store/prefs';

/** «Ci siamo incrociati»: solo se l'hai acceso, solo con l'app aperta, una posizione al minuto. Il server non risponde mai chi c'è vicino. */
let started = false; let busy = false;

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

export function startCrossSync(): void {
  if (started || Platform.OS === 'web') return; started = true;
  // la scelta vera sta sul server: se l'hai spento da un altro telefono, si spegne anche qui
  if (usePrefs.getState().crossOn) void crossMe().then((r) => { if (r.ok) usePrefs.getState().setCrossOn(r.data.enabled); });
  setInterval(() => { void crossTick(); }, 60000);
}
