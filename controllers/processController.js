const processModel = require('../models/processModel');
const { insertLog } = require('../database/db');

function list(req, res) {
  const q = (req.query.q || '').trim();
  const department = (req.query.department || '').trim();
  const status = (req.query.status || '').trim();
  const dateFrom = (req.query.date_from || '').trim();
  const dateTo = (req.query.date_to || '').trim();

  const { rows, total } = processModel.list({ q, department, status, dateFrom, dateTo });
  const departments = processModel.distinctDepartments().map((d) => d.department);

  res.render('processes/list', {
    title: 'Texnologik jarayonlar',
    user: req.user,
    processes: rows,
    total,
    filters: { q, department, status, dateFrom, dateTo },
    departments,
    canEdit: req.user.role === 'admin' || req.user.role === 'operator',
  });
}

function showNew(req, res) {
  res.render('processes/form', {
    title: 'Yangi jarayon',
    user: req.user,
    mode: 'create',
    proc: null,
    errors: null,
  });
}

function showEdit(req, res) {
  const proc = processModel.findById(Number(req.params.id));
  if (!proc) {
    req.setFlash('error', 'Jarayon topilmadi.');
    return res.redirect('/processes');
  }
  res.render('processes/form', {
    title: 'Jarayonni tahrirlash',
    user: req.user,
    mode: 'edit',
    proc,
    errors: null,
  });
}

function create(req, res) {
  const data = {
    process_name: req.body.process_name,
    department: req.body.department,
    protection_type: req.body.protection_type,
    responsible_person: req.body.responsible_person,
    status: req.body.status,
    note: req.body.note,
  };
  const created = processModel.create(data);
  insertLog(req.user.id, 'jarayon_qo‘shildi', JSON.stringify({ id: created.id, nom: created.process_name }));
  req.setFlash('success', 'Jarayon saqlandi.');
  res.redirect('/processes');
}

function update(req, res) {
  const id = Number(req.params.id);
  const existing = processModel.findById(id);
  if (!existing) {
    req.setFlash('error', 'Jarayon topilmadi.');
    return res.redirect('/processes');
  }
  const data = {
    process_name: req.body.process_name,
    department: req.body.department,
    protection_type: req.body.protection_type,
    responsible_person: req.body.responsible_person,
    status: req.body.status,
    note: req.body.note,
  };
  processModel.update(id, data);
  insertLog(req.user.id, 'jarayon_tahrirlandi', JSON.stringify({ id, nom: data.process_name }));
  req.setFlash('success', 'O‘zgarishlar saqlandi.');
  res.redirect('/processes');
}

function remove(req, res) {
  const id = Number(req.params.id);
  const existing = processModel.findById(id);
  if (!existing) {
    req.setFlash('error', 'Jarayon topilmadi.');
    return res.redirect('/processes');
  }
  processModel.remove(id);
  insertLog(req.user.id, 'jarayon_o‘chirildi', JSON.stringify({ id, nom: existing.process_name }));
  req.setFlash('success', 'Jarayon o‘chirildi.');
  res.redirect('/processes');
}

module.exports = { list, showNew, showEdit, create, update, remove };
