import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { AppState, Platform } from 'react-native';

import { t as tl } from '@/i18n/core';
import { newest, shouldSend, wantBackground, type Fix } from '@/lib/crossBg';
import { crossMe, crossPing, liveList, livePing, liveStart, liveStop } from '@/lib/peopleApi';
import { registerPush } from '@/lib/push';
import { useApp } from '@/store/app';
import { usePrefs } from '@/store/prefs';

/** «Ci siamo incrociati»: solo se l'hai acceso, una posizione ogni 25 secondi: chi si incontra lo sa in circa mezzo minuto. Il server non risponde mai chi c'è vicino.
 *  Con il telefono in tasca funziona solo se accendi anche il secondo interruttore. Il permesso resta «mentre usi l'app», mai «sempre»: Android mostra una notifica fissa, iPhone l'indicatore blu, e chiudendo l'app del tutto si ferma. */
let started = false; let busy = false; let liveUntil = 0; let liveBusy = false;

/** Sto mostrando dove sono? Scade da sola dopo 15 minuti anche senza rete. */
const live = () => Date.now() < liveUntil;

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
    liveUntil = Date.now() + 15 * 60000; void syncBg(); return null;
  } catch { return 'Non riesco a leggere la tua posizione: riprova.'; }
}
export async function endLive(): Promise<string | null> { liveUntil = 0; void syncBg(); const r = await liveStop(); return r.ok ? null : r.message; }
async function liveTick(): Promise<void> {
  if (!live() || liveBusy || AppState.currentState !== 'active') return; liveBusy = true;
  try {
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    if (live()) { const r = await livePing(coords.latitude, coords.longitude, coords.accuracy); if (r.ok && r.data === 0) { liveUntil = 0; void syncBg(); } }
  } catch { /* si riprova tra poco */ } finally { liveBusy = false; }
}
// ---------- telefono in tasca ----------
const TASK = 'lp-incroci';
let sent: Fix | null = null; let sentLive = 0; let checked = 0; let bgBusy = false; let lining: Promise<void> = Promise.resolve();
const wanted = () => wantBackground({ crossOn: usePrefs.getState().crossOn, crossBg: usePrefs.getState().crossBg, live: live(), demo: useApp.getState().demo });

/** Accende o spegne la lettura a schermo spento secondo le scelte del momento. Si può accendere solo con l'app davanti. */
export function syncBg(): Promise<void> {
  if (Platform.OS === 'web') return Promise.resolve();
  lining = lining.then(async () => {
    const on = await Location.hasStartedLocationUpdatesAsync(TASK);
    if (!wanted()) { if (on) await Location.stopLocationUpdatesAsync(TASK); return; }
    if (on || AppState.currentState !== 'active' || !(await Location.getForegroundPermissionsAsync()).granted) return;
    await Location.startLocationUpdatesAsync(TASK, {
      accuracy: Location.Accuracy.High, timeInterval: 20000, deferredUpdatesInterval: 10000, pausesUpdatesAutomatically: false, showsBackgroundLocationIndicator: true,
      foregroundService: { notificationTitle: tl('LifePilot usa la tua posizione'), notificationBody: tl('Per gli incroci con chi conosci. Lo spegni da «Il mio codice» o chiudendo l\'app.'), killServiceOnDestroy: true },
    });
  }).catch(() => undefined);
  return lining;
}

/** Va chiamata nello scope globale di _layout: il sistema consegna qui le posizioni a schermo spento. */
export function defineCrossTask(): void {
  if (Platform.OS === 'web') return;
  try {
    TaskManager.defineTask<{ locations?: Location.LocationObject[] }>(TASK, async ({ data, error }) => {
      if (error || AppState.currentState === 'active' || bgBusy) return; // con l'app davanti ci pensano i timer qui sotto
      if (!usePrefs.persist.hasHydrated() || !useApp.persist.hasHydrated()) return;
      if (!wanted()) { void syncBg(); return; }
      const fix = newest(data?.locations ?? [], Date.now()); if (!fix) return;
      bgBusy = true;
      try {
        if (live() && fix.at - sentLive >= 10000) { sentLive = fix.at; const r = await livePing(fix.lat, fix.lng, fix.acc); if (r.ok && r.data === 0) { liveUntil = 0; void syncBg(); } }
        const p = usePrefs.getState(); if (!p.crossOn || !p.crossBg) return;
        // ogni 10 minuti ricontrollo sul server: se l'hai spento da un altro telefono, si spegne anche qui
        if (fix.at - checked > 600000) { checked = fix.at; const r = await crossMe(); if (r.ok && !r.data.enabled) { p.setCrossOn(false); return; } }
        if (shouldSend(sent, fix)) { const r = await crossPing(fix.lat, fix.lng, fix.acc); if (r.ok) sent = fix; }
      } finally { bgBusy = false; }
    });
  } catch { /* in Expo Go o senza modulo nativo: resta la versione con l'app aperta */ }
}

/** Dopo un riavvio: se stavo ancora condividendo, riprendo ad aggiornare. */
const resume = () => { if (usePrefs.getState().crossOn && !useApp.getState().demo) void liveList().then((r) => { if (r.ok && r.data.mine.length) { liveUntil = Math.min(Date.now() + 15 * 60000, Math.max(...r.data.mine.map((m) => Date.parse(m.until)))); void syncBg(); } }); };

export function startCrossSync(): void {
  if (started || Platform.OS === 'web') return; started = true;
  // la scelta vera sta sul server: se l'hai spento da un altro telefono, si spegne anche qui
  if (usePrefs.getState().crossOn) void crossMe().then((r) => { if (r.ok) usePrefs.getState().setCrossOn(r.data.enabled); });
  // qualunque cosa spenga gli incroci (interruttore, uscita dall'account, altro telefono, demo) ferma subito anche la lettura in tasca
  usePrefs.subscribe((s, p) => { if (s.crossOn !== p.crossOn || s.crossBg !== p.crossBg) void syncBg(); });
  useApp.subscribe((s, p) => { if (s.demo !== p.demo) void syncBg(); });
  void syncBg(); resume(); void crossTick();
  AppState.addEventListener('change', (s) => { if (s === 'active') { void syncBg(); void crossTick(); void liveTick(); } });
  setInterval(() => { void crossTick(); }, 25000); setInterval(() => { void liveTick(); }, 10000);
}
