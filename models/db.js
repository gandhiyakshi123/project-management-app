const Database = require('better-sqlite3');
const path = require('path');

// Connect to the database
const db = new Database(path.join(__dirname, '../projects.db'));

console.log('Connected to SQLite database!');

module.exports = db;