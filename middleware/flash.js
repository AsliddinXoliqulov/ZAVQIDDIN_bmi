/**
 * Sessiya asosida xabarlar (muvaffaqiyat / xato).
 */
function flashMiddleware(req, res, next) {
  const f = req.session.flash;
  req.session.flash = null;
  res.locals.flash = f || null;
  req.setFlash = (type, message) => {
    req.session.flash = { type, message };
  };
  next();
}

module.exports = { flashMiddleware };
