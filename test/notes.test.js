import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { openDb, migrate } from '../server/db.js';

test('old notes keep their text after all migrations', () => {
  const db = openDb(':memory:');
  const dir = 'server/migrations';
  const files = readdirSync(dir).sort();
  // database jaisa 003 se pehle tha, ek purane note ke saath
  for (const f of files.slice(0, 2)) db.exec(readFileSync(`${dir}/${f}`, 'utf8'));
  db.exec(`INSERT INTO users VALUES (1, 'A', 'a@test.example', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'L', 'l@test.example', 'hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'old note');`);
  db.exec('CREATE TABLE schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  for (const f of files.slice(0, 2)) db.prepare("INSERT INTO schema_migrations VALUES (?, 'x')").run(f);

  migrate(db);

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'old note');
});