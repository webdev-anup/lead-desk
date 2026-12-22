import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('leads today is read from the database, using the IST day', async () => {
  const clock = () => new Date('2026-12-22T10:00:00+05:30');
  const t = await startTestServer({ clock });
  const add = t.db.prepare('INSERT INTO leads (name, email, message, created_at) VALUES (?, ?, ?, ?)');
  add.run('Today', 'a@test.example', 'hi', '2026-12-21T20:30:00.000Z');     // 22 Dec 2 AM IST
  add.run('Yesterday', 'b@test.example', 'hi', '2026-12-21T17:00:00.000Z'); // 21 Dec 10:30 PM IST

  const res = await t.request('/api/stats');
  await t.close();

  assert.equal(res.body.leadsToday, 1);
});