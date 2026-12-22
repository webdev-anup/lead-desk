import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('manager cannot see or change another team\'s leads', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  const { lastInsertRowid } = t.db
    .prepare('INSERT INTO leads (name, email, message, team) VALUES (?, ?, ?, ?)')
    .run('Acc Lead', 'a@test.example', 'hi', 'accounts');
  const id = Number(lastInsertRowid);

  const list = await t.request('/api/leads', { userId: 2 });
  const one = await t.request(`/api/leads/${id}`, { userId: 2 });
  const note = await t.request(`/api/leads/${id}/notes`, { method: 'POST', userId: 2, body: { text: 'x' } });
  await t.close();

  assert.equal(list.body.length, 0);
  assert.equal(one.status, 404);
  assert.equal(note.status, 404);
});RR