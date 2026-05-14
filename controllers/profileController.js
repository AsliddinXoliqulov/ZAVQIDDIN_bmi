const userModel = require('../models/userModel');

/** Foydalanuvchi profili: IP, brauzer, oxirgi kirish (avtomatik identifikatsiya) */
function show(req, res) {
  const full = userModel.findById(req.user.id);
  const safe = { ...full };
  delete safe.password_hash;
  res.render('profile/index', {
    title: 'Profil va sessiya',
    user: req.user,
    profile: safe,
    sessionInfo: {
      maxAge: req.session.cookie && req.session.cookie.maxAge,
      secure: req.session.cookie && req.session.cookie.secure,
    },
  });
}

module.exports = { show };
