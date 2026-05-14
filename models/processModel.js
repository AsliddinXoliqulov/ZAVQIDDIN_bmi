const { db } = require('../database/db');

function list({ q, department, status, dateFrom, dateTo, limit = 200, offset = 0 }) {
  const clauses = ['1=1'];
  const params = [];

  if (q) {
    clauses.push(`(process_name LIKE ? OR responsible_person LIKE ? OR protection_type LIKE ? OR note LIKE ?)`);
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  if (department) {
    clauses.push('department = ?');
    params.push(department);
  }
  if (status) {
    clauses.push('status = ?');
    params.push(status);
  }
  if (dateFrom) {
    clauses.push(`date(created_at) >= date(?)`);
    params.push(dateFrom);
  }
  if (dateTo) {
    clauses.push(`date(created_at) <= date(?)`);
    params.push(dateTo);
  }

  const where = clauses.join(' AND ');
  const rows = db
    .prepare(
      `SELECT * FROM processes WHERE ${where} ORDER BY datetime(created_at) DESC LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  const total = db
    .prepare(`SELECT COUNT(*) AS c FROM processes WHERE ${where}`)
    .get(...params).c;

  return { rows, total };
}

function findById(id) {
  return db.prepare('SELECT * FROM processes WHERE id = ?').get(id);
}

function create(data) {
  const info = db
    .prepare(
      `INSERT INTO processes (process_name, department, protection_type, responsible_person, status, note)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.process_name,
      data.department,
      data.protection_type,
      data.responsible_person,
      data.status,
      data.note || ''
    );
  return findById(info.lastInsertRowid);
}

function update(id, data) {
  db.prepare(
    `UPDATE processes SET
      process_name = ?,
      department = ?,
      protection_type = ?,
      responsible_person = ?,
      status = ?,
      note = ?
     WHERE id = ?`
  ).run(
    data.process_name,
    data.department,
    data.protection_type,
    data.responsible_person,
    data.status,
    data.note || '',
    id
  );
  return findById(id);
}

function remove(id) {
  return db.prepare('DELETE FROM processes WHERE id = ?').run(id);
}

function distinctDepartments() {
  return db.prepare('SELECT DISTINCT department FROM processes ORDER BY department').all();
}

function countAll() {
  return db.prepare('SELECT COUNT(*) AS c FROM processes').get().c;
}

function countByStatus(status) {
  return db.prepare('SELECT COUNT(*) AS c FROM processes WHERE status = ?').get(status).c;
}

module.exports = {
  list,
  findById,
  create,
  update,
  remove,
  distinctDepartments,
  countAll,
  countByStatus,
};
