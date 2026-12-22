import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('tapping Send twice creates one lead and one email', async () => {
  const t = await startTestServer();
  const body = { name: 'A', email: 'a@test.example', message: 'Hi', submission_id: 'abc-123' };
  const send = () => t.request('/api/leads', { method: 'POST', body });

  const [first, second] = await Promise.all([send(), send()]);
  const leads = t.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n;
  const mails = t.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n;
  await t.close();

  assert.equal(leads, 1);
  assert.equal(mails, 1);
  assert.equal(first.body.id, second.body.id);
});