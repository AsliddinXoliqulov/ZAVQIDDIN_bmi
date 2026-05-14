const { db } = require('../database/db');

function recent(limit = 50) {
  return db
    .prepare(
      `SELECT l.*, u.username, u.full_name
       FROM logs l
       LEFT JOIN users u ON u.id = l.user_id
       ORDER BY datetime(l.action_time) DESC
       LIMIT ?`
    )
    .all(limit);
}

function countByAction() {
  return db
    .prepare(
      `SELECT action, COUNT(*) AS c
       FROM logs
       GROUP BY action
       ORDER BY c DESC`
    )
    .all();
}

function countLastDays(days = 7) {
  return db
    .prepare(
      `SELECT date(action_time) AS d, COUNT(*) AS c
       FROM logs
       WHERE date(action_time) >= date('now', ?)
       GROUP BY date(action_time)
       ORDER BY d ASC`
    )
    .all(`-${days - 1} day`);
}

function total() {
  return db.prepare('SELECT COUNT(*) AS c FROM logs').get().c;
}

module.exports = { recent, countByAction, countLastDays, total };
