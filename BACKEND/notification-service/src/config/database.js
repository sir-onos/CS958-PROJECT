// SQLite configuration 
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const config = require('./config');

const db = new sqlite3.Database(path.join(__dirname, '..', '..', config.dbPath));

const initializeDatabase = () => {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type VARCHAR(50) NOT NULL,
        icon TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        sub_text TEXT,
        color_class TEXT,
        action_button TEXT,
        action_url TEXT,
        user_id TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        is_urgent INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });
};

module.exports = { db, initializeDatabase };