const bcrypt = require('bcrypt');
const passport = require('passport');
const userModel = require('../models/userModel');
const { insertLog } = require('../database/db');
const { clientMeta } = require('../config/passport');
const passwordResetModel = require('../models/passwordResetModel');
const { sendPasswordResetEmail } = require('../utils/mailer');

function showLogin(req, res) {
  if (req.user) return res.redirect('/dashboard');
  res.render('auth/login', {
    title: 'Tizimga kirish',
    user: null,
    googleEnabled: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  });
}

function showRegister(req, res) {
  if (req.user) return res.redirect('/dashboard');
  res.render('auth/register', { title: 'Ro‘yxatdan o‘tish', user: null });
}

function showForgot(req, res) {
  if (req.user) return res.redirect('/dashboard');
  res.render('auth/forgot', { title: 'Parolni unutdingizmi?', user: null });
}

function showReset(req, res) {
  if (req.user) return res.redirect('/dashboard');
  const row = passwordResetModel.findValidToken(req.params.token);
  if (!row) {
    req.setFlash('error', 'Havola eskirgan yoki yaroqsiz.');
    return res.redirect('/auth/forgot');
  }
  res.render('auth/reset', { title: 'Yangi parol', user: null, token: req.params.token });
}

async function postRegister(req, res) {
  const { full_name, username, email, password } = req.body;
  if (userModel.findByUsername(username)) {
    req.setFlash('error', 'Bu login band.');
    return res.redirect('/auth/register');
  }
  if (userModel.findByEmail(email)) {
    req.setFlash('error', 'Bu email allaqachon ro‘yxatdan o‘tgan.');
    return res.redirect('/auth/register');
  }
  const password_hash = bcrypt.hashSync(password, 12);
  const user = userModel.createUser({
    full_name,
    username,
    email,
    password_hash,
    role: 'operator',
  });
  insertLog(user.id, 'ro‘yxatdan_o‘tish', JSON.stringify({ username: user.username }));
  req.setFlash('success', 'Hisob yaratildi. Endi tizimga kiring.');
  res.redirect('/auth/login');
}

function postLogin(req, res, next) {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.setFlash('error', info?.message || 'Kirish muvaffaqiyatsiz.');
      return res.redirect('/auth/login');
    }
    req.session.regenerate((regErr) => {
      if (regErr) return next(regErr);
      req.logIn(user, (e) => {
        if (e) return next(e);
        const meta = clientMeta(req);
        const now = new Date().toISOString();
        userModel.updateLoginMeta(user.id, { ...meta, last_login: now });
        insertLog(user.id, 'kirish', JSON.stringify(meta));
        return res.redirect('/dashboard');
      });
    });
  })(req, res, next);
}

function logout(req, res, next) {
  const uid = req.user?.id;
  req.logout((err) => {
    if (err) return next(err);
    if (uid) insertLog(uid, 'chiqish', null);
    req.session.destroy(() => res.redirect('/auth/login'));
  });
}

async function postForgot(req, res) {
  const email = req.body.email;
  const user = userModel.findByEmail(email);
  if (!user) {
    req.setFlash('success', 'Agar email mavjud bo‘lsa, xat yuborildi.');
    return res.redirect('/auth/forgot');
  }
  const token = passwordResetModel.createToken(user.id, 2);
  const base = (process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const url = `${base}/auth/reset/${token}`;
  try {
    await sendPasswordResetEmail(user.email, url);
    insertLog(user.id, 'parol_tiklash_so‘rovi', JSON.stringify({ email: user.email }));
    req.setFlash('success', 'Ko‘rsatmalar emailga yuborildi (yoki server konsoliga).');
  } catch (e) {
    console.error(e);
    req.setFlash('error', 'Xabar yuborishda xato. Keyinroq urinib ko‘ring.');
  }
  res.redirect('/auth/forgot');
}

function postReset(req, res) {
  const { token } = req.params;
  const row = passwordResetModel.findValidToken(token);
  if (!row) {
    req.setFlash('error', 'Havola eskirgan.');
    return res.redirect('/auth/forgot');
  }
  const hash = bcrypt.hashSync(req.body.password, 12);
  userModel.updatePasswordHash(row.user_id, hash);
  passwordResetModel.consumeToken(token);
  insertLog(row.user_id, 'parol_yangilandi', null);
  req.setFlash('success', 'Parol yangilandi. Tizimga kiring.');
  res.redirect('/auth/login');
}

/** Google OAuth boshlash */
function googleStart(req, res, next) {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    req.setFlash('error', 'Google OAuth sozlanmagan.');
    return res.redirect('/auth/login');
  }
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
}

function googleCallback(req, res, next) {
  passport.authenticate('google', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.setFlash('error', info?.message || 'Google orqali kirish muvaffaqiyatsiz.');
      return res.redirect('/auth/login');
    }
    req.session.regenerate((regErr) => {
      if (regErr) return next(regErr);
      req.logIn(user, (e) => {
        if (e) return next(e);
        const meta = clientMeta(req);
        const now = new Date().toISOString();
        userModel.updateLoginMeta(user.id, { ...meta, last_login: now });
        insertLog(user.id, 'kirish_google', JSON.stringify(meta));
        return res.redirect('/dashboard');
      });
    });
  })(req, res, next);
}

module.exports = {
  showLogin,
  showRegister,
  showForgot,
  showReset,
  postRegister,
  postLogin,
  logout,
  postForgot,
  postReset,
  googleStart,
  googleCallback,
};
