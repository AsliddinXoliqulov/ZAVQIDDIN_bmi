/**
 * Rollar bo‘yicha kirish nazorati (RBAC).
 * @param {...string} roles Ruxsat etilgan rollar ro‘yxati
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      req.setFlash?.('error', 'Kirish rad etildi.');
      return res.redirect('/auth/login');
    }
    if (roles.includes(req.user.role)) return next();
    return res.status(403).render('errors/403', {
      title: '403 — Ruxsat yo‘q',
      user: req.user,
    });
  };
}

/** Operator yoki admin (jarayonlarni tahrirlash) */
function requireProcessEditor(req, res, next) {
  return requireRole('admin', 'operator')(req, res, next);
}

/** Auditor faqat o‘qish — jarayonlar sahifasiga ruxsat, POSTlarni middleware bilan alohida bloklaymiz */
function blockAuditorWrite(req, res, next) {
  if (req.user?.role === 'auditor' && req.method !== 'GET') {
    req.setFlash?.('error', 'Auditor faqat ko‘rish rejimida.');
    return res.redirect('/processes');
  }
  next();
}

module.exports = { requireRole, requireProcessEditor, blockAuditorWrite };
