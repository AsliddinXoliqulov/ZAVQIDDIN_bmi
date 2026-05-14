const crypto = require('crypto');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const { insertLog } = require('../database/db');

function clientMeta(req) {
  const ip =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    '';
  const browser = req.headers['user-agent'] || '';
  return { ip_address: ip, browser };
}

function configurePassport() {
  passport.use(
    new LocalStrategy({ usernameField: 'username', passwordField: 'password' }, (username, password, done) => {
      try {
        const user = userModel.findByUsername(username);
        if (!user) {
          insertLog(null, 'kirish_muvaffaqiyatsiz', JSON.stringify({ username, sabab: 'foydalanuvchi_topilmadi' }));
          return done(null, false, { message: "Login yoki parol noto'g'ri." });
        }
        const ok = bcrypt.compareSync(password, user.password_hash);
        if (!ok) {
          insertLog(user.id, 'kirish_muvaffaqiyatsiz', JSON.stringify({ username: user.username }));
          return done(null, false, { message: "Login yoki parol noto'g'ri." });
        }
        return done(null, user);
      } catch (e) {
        return done(e);
      }
    })
  );

  const googleId = process.env.GOOGLE_CLIENT_ID;
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/auth/google/callback';

  if (googleId && googleSecret) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: googleId,
          clientSecret: googleSecret,
          callbackURL,
        },
        (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            const displayName = profile.displayName || email || 'Google foydalanuvchi';
            if (!email) {
              insertLog(null, 'google_kirish_xato', JSON.stringify({ sabab: 'email_mavjud_emas' }));
              return done(null, false, { message: 'Google hisobida email topilmadi.' });
            }

            let user = userModel.findByEmail(email);
            if (!user) {
              const base = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_');
              let username = base;
              let n = 1;
              while (userModel.findByUsername(username)) {
                username = `${base}_${n++}`;
              }
              const randomHash = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 12);
              user = userModel.createUser({
                full_name: displayName,
                username,
                email,
                password_hash: randomHash,
                role: 'operator',
              });
              insertLog(user.id, "ro'yxatdan_o'tish_google", JSON.stringify({ email }));
            }
            return done(null, user);
          } catch (e) {
            return done(e);
          }
        }
      )
    );
  }

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser((id, done) => {
    try {
      const user = userModel.findById(id);
      if (!user) return done(null, false);
      done(null, {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      });
    } catch (e) {
      done(e);
    }
  });
}

module.exports = { configurePassport, clientMeta };
