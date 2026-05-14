const processModel = require('../models/processModel');
const userModel = require('../models/userModel');
const logModel = require('../models/logModel');

function index(req, res) {
  const processTotal = processModel.countAll();
  const usersTotal = userModel.countUsers();
  const logsTotal = logModel.total();

  const statuses = ['faol', 'nofaol', "ko'rib chiqilmoqda", 'reja'];
  const byStatus = statuses.map((s) => ({ status: s, count: processModel.countByStatus(s) }));

  const usersByRole = ['admin', 'operator', 'auditor'].map((r) => ({
    role: r,
    count: userModel.countByRole(r),
  }));

  const logActions = logModel.countByAction().slice(0, 8);
  const logDays = logModel.countLastDays(7);
  const recent = logModel.recent(12);

  res.render('dashboard/index', {
    title: 'Boshqaruv paneli',
    user: req.user,
    stats: { processTotal, usersTotal, logsTotal },
    byStatus,
    usersByRole,
    logActions,
    logDays,
    recent,
  });
}

module.exports = { index };
