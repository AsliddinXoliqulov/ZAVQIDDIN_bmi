/**
 * Autentifikatsiya: faqat tizimga kirgan foydalanuvchi.
 */
function requireAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  req.setFlash?.('error', 'Avval tizimga kiring.');
  return res.redirect('/auth/login');
}

module.exports = { requireAuth };
