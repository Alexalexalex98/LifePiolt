import test from 'node:test';
import assert from 'node:assert/strict';
import { a4Html } from '../src/lib/a4.ts';
import { findMarks, previewText, searchHits, searchText } from '../src/lib/chatList.ts';
import { TIMED, adoptTimer, timedLabel } from '../src/lib/chatTimed.ts';
import { planIncoming, planOutgoing } from '../src/lib/friendsCore.ts';

test('i tempi sono quelli chiesti: 1, 8, 12 e 24 ore', () => {
  assert.deepEqual(TIMED.map(([, s]) => s / 3600), [0, 1, 8, 12, 24]);
  assert.equal(timedLabel(43200), '12 ore'); assert.equal(timedLabel(), 'Disattivati'); assert.equal(timedLabel(7 * 86400), '7 giorni');
});
test('il timer vale per tutti e due, senza che uno annulli la scelta dell\'altro', () => {
  assert.deepEqual(adoptTimer({}, 3600), { peerTtl: 3600, change: 3600 }); // l'altro lo accende
  assert.deepEqual(adoptTimer({ disappearingSec: 3600 }, 0), { peerTtl: 0 }); // l'ho acceso io e lui non lo sa ancora
  assert.deepEqual(adoptTimer({ disappearingSec: 3600, peerTtl: 3600 }, 0), { peerTtl: 0, change: 0 }); // lo spegne lui
});
test('cerca una parola o una frase, senza badare ad accenti e maiuscole', () => {
  assert.deepEqual(findMarks('Perché no? PERCHE sì', 'perchè'), [[0, 6], [11, 17]]); assert.deepEqual(findMarks('ciao', '  '), []);
  const m = (id, text, x = {}) => ({ id, from: 'A', kind: 'text', text, ts: 1, ...x });
  assert.deepEqual(searchHits([m('1', 'ci vediamo alle otto'), m('2', 'no'), m('3', 'Ci vediamo domani')], 'ci vediamo').map((x) => x.id), ['3', '1']);
  const once = m('4', 'segreto', { kind: 'image', viewOnce: true }); assert.ok(!searchText(once).includes('segreto')); assert.ok(!previewText(once).includes('segreto'));
});
test('a tempo e «una sola volta» viaggiano con il messaggio; quello già scaduto non parte', () => {
  const now = 1e12; const f = [{ id: 'u1', chat: 'Anna', name: 'Anna', status: 'accepted', since: 0 }];
  assert.deepEqual(planOutgoing([{ id: 'a', from: 'me', kind: 'text', text: 'x', ts: now, expiresAt: now - 1 }, { id: 'b', from: 'me', kind: 'text', text: 'x', ts: now, expiresAt: now + 1 }], 'me', 0, new Set(), now).send.map((x) => x.id), ['b']);
  const [r] = planIncoming([{ id: 'r', sender: 'u1', recipient: 'me', body: 'guarda', created_at: '2026-12-26T10:00:00Z', ttl: 3600, expires_at: '2026-12-26T11:00:00Z', once: true, file: { path: 'u1/me/a.jpg', name: 'a.jpg', kind: 'image' } }], 'me', f, new Set(), new Set()).todo;
  assert.deepEqual([r.ttl, r.expiresAt, r.once, r.opened, r.maxViews, r.left], [3600, Date.parse('2026-12-26T11:00:00Z'), true, false, 1, 1]);
  const [q] = planIncoming([{ id: 'q', sender: 'u1', recipient: 'me', body: 'x', created_at: '2026-12-26T10:00:00Z', once: true, max_views: 3, views: 1, file: { path: 'u1/me/b.jpg', name: 'b.jpg', kind: 'image' } }], 'me', f, new Set(), new Set()).todo; assert.deepEqual([q.maxViews, q.left], [3, 2]);
  assert.match(previewText({ id: 'z', from: 'A', kind: 'image', ts: 1, viewOnce: true, maxViews: 3 }).text ?? previewText({ id: 'z', from: 'A', kind: 'image', ts: 1, viewOnce: true, maxViews: 3 }), /3 visualizzazioni/);
});
test('ogni pagina del PDF è un A4', () => { const h = a4Html(['AA', 'BB'], 'pt'); assert.match(h, /size:595pt 842pt/); assert.equal(h.split('<img').length, 3); });
