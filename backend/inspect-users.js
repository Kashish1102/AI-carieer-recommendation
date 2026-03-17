const Database = require('better-sqlite3');
const path = require('path');
const dbPath = path.resolve('backend', 'data', 'careerai.db');
const db = new Database(dbPath);
const rows = db.prepare('SELECT id, name, email, password_hash FROM users').all();
console.log(rows);
