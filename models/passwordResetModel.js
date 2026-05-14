const { db } = require('../database/db');
const crypto = require('crypto');

function createToken(userId, hoursValid = 2) {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + hoursValid * 3600 * 1000).toISOString();
  db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(userId);
  db.prepare(
    `INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)`
  ).run(userId, token, expires);
  return token;
}

function findValidToken(token) {
  return db
    .prepare(
      `SELECT pr.*, u.email, u.username
       FROM password_resets pr
       JOIN users u ON u.id = pr.user_id
       WHERE pr.token = ? AND datetime(pr.expires_at) > datetime('now')`
    )
    .get(token);
}

function consumeToken(token) {
  db.prepare('DELETE FROM password_resets WHERE token = ?').run(token);
}

module.exports = { createToken, findValidToken, consumeToken };
