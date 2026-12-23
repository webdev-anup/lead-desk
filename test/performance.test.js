import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('leads list uses the same number of queries however many leads there are', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  const add = t.db.prepare('INSERT INTO leads (name, email, message, owner_id) VALUES (?, ?, ?, ?)');
  for (let i = 0; i < 20; i++) add.run('L', 'l@test.example', 'hi', 1);

  let queries = 0;
  const prepare = t.db.prepare.bind(t.db);
  t.db.prepare = (sql) => {
    queries += 1;
    return prepare(sql);
  };

  const res = await t.request('/api/leads', { userId: 1 });
  await t.close();

  assert.equal(res.body.length, 20);
  assert.equal(res.body[0].owner_name, 'User 1');
  assert.equal(res.body[0].notes_count, 0);
  assert.ok(queries <= 2, `expected at most 2 queries, got ${queries}`);
});