const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DB_PATH = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pm-app-')), 'test.db');
const app = require('../app');

let server;
let base;
before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('GET /api/projects returns seeded projects', async () => {
  const res = await fetch(`${base}/api/projects`);
  assert.equal(res.status, 200);
  const projects = await res.json();
  assert.ok(Array.isArray(projects) && projects.length > 0);
});

test('POST then DELETE a project', async () => {
  const res = await fetch(`${base}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      project_name: 'Smoke Test Project', bureau: 'QA', status: 'Not Started',
      priority: 'Low', start_date: '2026-01-01', end_date: null, description: 'Created by smoke test',
    }),
  });
  assert.equal(res.status, 200);
  const { id } = await res.json();
  assert.ok(id);
  const del = await fetch(`${base}/api/projects/${id}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
});
