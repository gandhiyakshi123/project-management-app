const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../projects.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY,
    project_name TEXT NOT NULL,
    bureau TEXT NOT NULL,
    status TEXT NOT NULL,
    priority TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT,
    description TEXT
  )
`);

// Seed sample data on first run so a fresh deploy is not empty.
const { count } = db.prepare('SELECT COUNT(*) AS count FROM projects').get();
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO projects (project_name, bureau, status, priority, start_date, end_date, description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const seed = db.transaction((rows) => {
    for (const row of rows) insert.run(...row);
  });
  seed([
    ['Website Redesign', 'Digital Services', 'In Progress', 'High', '2026-01-05', '2026-03-31', 'Refresh the public website and improve accessibility.'],
    ['VPN Modernization', 'IT Infrastructure', 'In Progress', 'High', '2026-01-12', '2026-04-30', 'Upgrade remote-access infrastructure.'],
    ['Staff Training Program', 'Human Resources', 'Not Started', 'Medium', '2026-02-02', null, 'Plan and deliver staff training sessions.'],
  ]);
}

module.exports = db;
