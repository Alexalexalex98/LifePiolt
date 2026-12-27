import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import * as rules from '../src/lib/crossBg.ts';

/** Fa girare il vero crossSync.ts con un telefono finto: posizione, sistema e server simulati. */
async function phone() {
  const st = { app: 'active', now: 1_000_000, running: false, calls: [], task: null, live: 1, enabled: true, onApp: [] };
  const store = (v) => { const subs = []; let s = v; return { getState: () => s, set: (p) => { const old = s; s = { ...s, ...p }; subs.forEach((f) => f(s, old)); }, subscribe: (f) => subs.push(f), persist: { hasHydrated: () => true } }; };
  const usePrefs = store({ crossOn: true, crossBg: false }); usePrefs.set({ setCrossOn: (crossOn) => usePrefs.set(crossOn ? { crossOn } : { crossOn, crossBg: false }) });
  const useApp = store({ demo: false });
  const at = () => ({ coords: { latitude: 46 + st.now / 1e9, longitude: 9, accuracy: 5 }, timestamp: st.now });
  const ok = (data) => async (...a) => { st.calls.push([data.n, ...a]); return { ok: true, data: typeof data.v === 'function' ? data.v() : data.v }; };
  const env = {
    Location: { Accuracy: { High: 4 }, requestForegroundPermissionsAsync: async () => ({ granted: true }), getForegroundPermissionsAsync: async () => ({ granted: true }), getCurrentPositionAsync: async () => at(),
      hasStartedLocationUpdatesAsync: async () => st.running, stopLocationUpdatesAsync: async () => { st.running = false; }, startLocationUpdatesAsync: async () => { assert.equal(st.app, 'active', 'si accende solo con l\'app davanti'); st.running = true; } },
    TaskManager: { defineTask: (_, f) => { st.task = f; } },
    AppState: { get currentState() { return st.app; }, addEventListener: (_, f) => st.onApp.push(f) }, Platform: { OS: 'ios' }, tl: (x) => x, ...rules,
    crossMe: ok({ n: 'me', v: () => ({ enabled: st.enabled }) }), crossPing: ok({ n: 'ping' }), liveList: ok({ n: 'list', v: { mine: [] } }), livePing: ok({ n: 'live', v: () => st.live }), liveStart: ok({ n: 'start' }), liveStop: ok({ n: 'stop' }),
    registerPush: async () => {}, useApp, usePrefs, setInterval: () => 0, Date: { now: () => st.now, parse: Date.parse },
  };
  const src = stripTypeScriptTypes(readFileSync(new URL('../src/social/crossSync.ts', import.meta.url), 'utf8')).replace(/^import .*$/gm, '').replace(/^export /gm, '');
  const m = new Function(...Object.keys(env), `${src}\nreturn { startCrossSync, defineCrossTask, startLive, endLive, syncBg };`)(...Object.values(env));
  const settle = () => new Promise((r) => { setTimeout(r, 5); });
  m.defineCrossTask(); m.startCrossSync(); await settle();
  const move = async (ms) => { st.now += ms; await st.task({ data: { locations: [at()] } }); await settle(); };
  const count = (n) => st.calls.filter((c) => c[0] === n).length;
  return { st, m, usePrefs, useApp, move, settle, count };
}

test('di partenza in tasca non legge niente; con l\'interruttore sì; spegnendolo si ferma subito', async () => {
  const p = await phone(); assert.equal(p.st.running, false);
  p.usePrefs.set({ crossBg: true }); await p.settle(); assert.equal(p.st.running, true);
  p.st.app = 'background'; const n = p.count('ping'); await p.move(20000); await p.move(20000); await p.move(20000); assert.ok(p.count('ping') > n);
  p.usePrefs.getState().setCrossOn(false); await p.settle(); assert.equal(p.st.running, false); assert.equal(p.usePrefs.getState().crossBg, false);
  const k = p.count('ping'); await p.move(60000); assert.equal(p.count('ping'), k);
});
test('se lo spegni da un altro telefono, entro 10 minuti si ferma anche questo', async () => {
  const p = await phone(); p.usePrefs.set({ crossBg: true }); await p.settle(); p.st.app = 'background'; await p.move(20000);
  p.st.enabled = false; for (let i = 0; i < 32; i++) await p.move(20000); assert.equal(p.st.running, false); assert.equal(p.usePrefs.getState().crossOn, false);
});
test('mostro dove sono: continua anche con Maps aperto, poi si ferma da solo dopo 15 minuti, anche se il server non risponde', async () => {
  const p = await phone(); assert.equal(await p.m.startLive('x'), null); await p.settle(); assert.equal(p.st.running, true);
  p.st.app = 'background'; await p.move(20000); assert.equal(p.count('live'), 1); assert.equal(p.count('ping'), 1, 'senza l\'interruttore in tasca non parte la ricerca di incroci');
  for (let i = 0; i < 50; i++) await p.move(20000); assert.equal(p.st.running, false); assert.ok(p.count('live') <= 46);
});
test('fermando la condivisione, o quando il server dice che è finita, si smette subito', async () => {
  const p = await phone(); await p.m.startLive('x'); await p.settle(); p.st.app = 'background'; await p.m.endLive(); await p.settle(); assert.equal(p.st.running, false); assert.equal(p.count('stop'), 1);
  const q = await phone(); await q.m.startLive('x'); await q.settle(); q.st.app = 'background'; q.st.live = 0; await q.move(20000); await q.settle(); assert.equal(q.st.running, false);
});
test('in demo non legge mai la posizione', async () => {
  const p = await phone(); p.usePrefs.set({ crossBg: true }); await p.settle(); p.useApp.set({ demo: true }); await p.settle(); assert.equal(p.st.running, false);
});
