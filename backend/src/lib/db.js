const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const backendDir = path.resolve(__dirname, '..', '..');
const rootDir = path.resolve(backendDir, '..');
const dataDir = path.join(backendDir, 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPathEnv = process.env.DB_PATH;
const dbPath = dbPathEnv ? path.resolve(rootDir, dbPathEnv) : path.join(dataDir, 'careerai.db');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

const initSqlPath = path.join(rootDir, 'db', 'sqlite-init.sql');
const seedSqlPath = path.join(rootDir, 'db', 'sqlite-seed.sql');

function runSqlFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const sql = fs.readFileSync(filePath, 'utf-8');
  db.exec(sql);
}

function ensureSchema() {
  runSqlFile(initSqlPath);
  try {
    const row = db.prepare('SELECT COUNT(*) as count FROM careers').get();
    if (!row || row.count === 0) {
      runSqlFile(seedSqlPath);
    }
  } catch (err) {
    runSqlFile(seedSqlPath);
  }
}

ensureSchema();

async function query(sql, params = []) {
  const trimmed = sql.trim().toUpperCase();
  if (trimmed.startsWith('SELECT') || trimmed.startsWith('PRAGMA')) {
    return db.prepare(sql).all(params);
  }
  const stmt = db.prepare(sql);
  const result = stmt.run(params);
  return { insertId: result.lastInsertRowid, changes: result.changes };
}

module.exports = { query, db };
