import Database from 'better-sqlite3';

const db = new Database('data/shorturls.db');

// Table creation
db.prepare(`
  CREATE TABLE IF NOT EXISTS shorturls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shortcode TEXT UNIQUE,
    url TEXT,
    createdAt TEXT,
    expiry TEXT,
    totalClicks INTEGER DEFAULT 0,
    clicks TEXT DEFAULT '[]'
  )
`).run();

export default db;
