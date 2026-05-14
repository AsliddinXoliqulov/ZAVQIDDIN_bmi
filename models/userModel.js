const { db } = require('../database/db');

const userById = db.prepare('SELECT * FROM users WHERE id = ?');
const userByUsername = db.prepare('SELECT * FROM users WHERE username = ?');
const userByEmail = db.prepare('SELECT * FROM users WHERE email = ?');

function findById(id) {
  return userById.get(id);
}

function findByUsername(username) {
  return userByUsername.get(username);
}

function findByEmail(email) {
  return userByEmail.get(email);
}

function createUser({ full_name, username, email, password_hash, role = 'operator' }) {
  const info = db
    .prepare(
      `INSERT INTO users (full_name, username, email, password_hash, role)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(full_name, username, email, password_hash, role);
  return findById(info.lastInsertRowid);
}

function updateLoginMeta(id, { ip_address, browser, last_login }) {
  db.prepare(
    `UPDATE users SET ip_address = ?, browser = ?, last_login = ? WHERE id = ?`
  ).run(ip_address, browser, last_login, id);
}

function updatePasswordHash(id, password_hash) {
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(password_hash, id);
}

function countUsers() {
  return db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
}

function countByRole(role) {
  return db.prepare('SELECT COUNT(*) AS c FROM users WHERE role = ?').get(role).c;
}

module.exports = {
  findById,
  findByUsername,
  findByEmail,
  createUser,
  updateLoginMeta,
  updatePasswordHash,
  countUsers,
  countByRole,
};
