import test from 'node:test';
import assert from 'node:assert/strict';
import { canUse, NOT_READY_TEXT, READY } from '../src/lib/ready.ts';

test('un servizio non collegato resta spento negli account veri e si prova nella demo', () => {
  for (const s of Object.keys(READY)) {
    assert.equal(canUse(s, true), true);
    assert.equal(canUse(s, false), READY[s]);
    assert.ok(NOT_READY_TEXT[s]);
  }
});
