const logModel = require('../models/logModel');

/** Admin va auditor jurnallarni ko‘rishi mumkin */
function list(req, res) {
  const limit = Math.min(Number(req.query.limit) || 100, 500);
  const rows = logModel.recent(limit);
  res.render('logs/list', {
    title: 'Tizim jurnali',
    user: req.user,
    logs: rows,
  });
}

module.exports = { list };
