process.env.TZ = 'UTC'; // Lambda jaisa

import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';
import { runDigest } from '../server/lib/digest.js';

test('digest includes leads received just after midnight IST', async () => {
  const { db, close } = await startTestServer();
  db.prepare('INSERT INTO leads (name, email, message, created_at) VALUES (?, ?, ?, ?)')
    .run('Night Lead', 'n@test.example', 'hi', '2026-12-21T20:30:00.000Z'); // 22 Dec, 2:00 AM IST

  const result = await runDigest(db, { send: async () => {} }, new Date('2026-12-23T09:00:00+05:30'));
  await close();

  assert.equal(result.count, 1);
});