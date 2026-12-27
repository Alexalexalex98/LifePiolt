import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { metres, newest, shouldSend, wantBackground } from '../src/lib/crossBg.ts';

const off = { crossOn: false, crossBg: false, live: false, demo: false };
test('in tasca si legge la posizione solo con tutti e due gli interruttori, o nei 15 minuti di condivisione', () => {
  assert.equal(wantBackground(off), false); assert.equal(wantBackground({ ...off, crossOn: true }), false); assert.equal(wantBackground({ ...off, crossBg: true }), false);
  assert.equal(wantBackground({ ...off, crossOn: true, crossBg: true }), true); assert.equal(wantBackground({ ...off, live: true }), true);
  assert.equal(wantBackground({ crossOn: true, crossBg: true, live: true, demo: true }), false);
});
test('manda più spesso se ti muovi, meno se stai fermo, ma mai oltre i 2 minuti che il server considera', () => {
  const a = { lat: 46.0037, lng: 8.9511, acc: 8, at: 0 }; const b = { ...a, lat: 46.004 };
  assert.ok(Math.abs(metres(a, b) - 33.4) < 1); assert.equal(shouldSend(null, a), true); assert.equal(shouldSend(null, { ...a, acc: 80 }), false);
  assert.equal(shouldSend(a, { ...b, at: 10000 }), false); assert.equal(shouldSend(a, { ...b, at: 25000 }), true);
  assert.equal(shouldSend(a, { ...a, at: 25000 }), false); assert.equal(shouldSend(a, { ...a, at: 80000 }), true);
  let last = a; let gap = 0; for (let t = 20000; t < 3600000; t += 20000) { const n = { ...a, at: t }; if (shouldSend(last, n)) { gap = Math.max(gap, t - last.at); last = n; } } assert.ok(gap < 110000);
});
test('un punto vecchio non si manda mai', () => {
  const p = (timestamp, latitude) => ({ timestamp, coords: { latitude, longitude: 9, accuracy: 5 } });
  assert.equal(newest([p(5000, 1), p(9000, 2), p(7000, 3)], 10000).lat, 2); assert.equal(newest([p(0, 1)], 70000), null); assert.equal(newest([], 0), null);
});
test('l\'app non chiede mai il permesso «sempre» e le due scelte partono spente', () => {
  const { expo } = JSON.parse(readFileSync(new URL('../app.json', import.meta.url))); const loc = expo.plugins.find((x) => x[0] === 'expo-location')[1];
  assert.equal(loc.locationAlwaysAndWhenInUsePermission, false); assert.equal(loc.locationAlwaysPermission, false); assert.ok(!loc.isAndroidBackgroundLocationEnabled);
  assert.ok(loc.isIosBackgroundLocationEnabled && loc.isAndroidForegroundServiceEnabled); assert.ok(expo.android.blockedPermissions.includes('android.permission.ACCESS_BACKGROUND_LOCATION'));
  const sync = readFileSync(new URL('../src/social/crossSync.ts', import.meta.url), 'utf8'); assert.ok(!sync.includes('requestBackgroundPermissions')); assert.match(sync, /showsBackgroundLocationIndicator: true/); assert.match(sync, /killServiceOnDestroy: true/);
  assert.match(readFileSync(new URL('../src/store/prefs.ts', import.meta.url), 'utf8'), /crossOn \? \{ crossOn \} : \{ crossOn, crossBg: false \}/);
});
