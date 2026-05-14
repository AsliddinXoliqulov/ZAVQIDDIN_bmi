/**
 * SQLite ulanishi, sxema va boshlang'ich ma'lumotlar.
 * better-sqlite3 — tezkor, sinxron API.
 */
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'app.sqlite');
const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'operator' CHECK(role IN ('admin','operator','auditor')),
      ip_address TEXT,
      browser TEXT,
      last_login TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS processes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      process_name TEXT NOT NULL,
      department TEXT NOT NULL,
      protection_type TEXT NOT NULL,
      responsible_person TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'faol',
      note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT NOT NULL,
      details TEXT,
      action_time TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_logs_action_time ON logs(action_time);
    CREATE INDEX IF NOT EXISTS idx_logs_user_id ON logs(user_id);
    CREATE INDEX IF NOT EXISTS idx_processes_name ON processes(process_name);
    CREATE INDEX IF NOT EXISTS idx_processes_department ON processes(department);
    CREATE INDEX IF NOT EXISTS idx_processes_status ON processes(status);
    CREATE INDEX IF NOT EXISTS idx_processes_created ON processes(created_at);
  `);
}

/** Tizimga yozilgan harakatlarni jurnalga qo'shish */
function insertLog(userId, action, details) {
  const stmt = db.prepare(
    'INSERT INTO logs (user_id, action, details) VALUES (?, ?, ?)'
  );
  stmt.run(userId ?? null, action, details ? String(details) : null);
}

/** Boshlang'ich admin va namuna jarayonlari (bir marta) */
function seed() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (count > 0) return;

  const password = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin123!';
  const hash = bcrypt.hashSync(password, 12);
  db.prepare(
    `INSERT INTO users (full_name, username, email, password_hash, role)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    'Tizim administratori',
    'admin',
    'admin@localhost.local',
    hash,
    'admin'
  );

  const demo = [
    {
      process_name: "Ma'lumotlar shifrlanishi",
      department: 'IT xavfsizlik',
      protection_type: 'AES-256, TLS 1.3',
      responsible_person: 'A. Karimov',
      status: 'faol',
      note: "Server va mijoz o'rtasida shifrlangan aloqa.",
    },
    {
      process_name: 'Kirish nazorati (RBAC)',
      department: 'Axborot xavfsizligi',
      protection_type: 'Rollar va sessiya',
      responsible_person: 'D. Toshmatova',
      status: "ko'rib chiqilmoqda",
      note: "Admin / operator / auditor rollari ajratilgan.",
    },
  ];

  const ins = db.prepare(
    `INSERT INTO processes (process_name, department, protection_type, responsible_person, status, note)
     VALUES (@process_name, @department, @protection_type, @responsible_person, @status, @note)`
  );
  for (const row of demo) ins.run(row);

  insertLog(1, 'tizim_yuklandi', "Boshlang'ich ma'lumotlar yaratildi");
}

migrate();
seed();

module.exports = { db, insertLog };
