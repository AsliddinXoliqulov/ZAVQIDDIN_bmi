/**
 * Asosiy Express server: sessiya, Passport, marshrutlar va statik fayllar.
 */
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const passport = require('passport');

require('./database/db');
const { configurePassport } = require('./config/passport');
const { flashMiddleware } = require('./middleware/flash');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const processRoutes = require('./routes/processRoutes');
const logRoutes = require('./routes/logRoutes');
const profileRoutes = require('./routes/profileRoutes');

configurePassport();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const sessionDbDir = path.join(__dirname, 'database');
const sessionSecret = process.env.SESSION_SECRET || 'localhost-dev-secret-ozgartiring';

app.use(
  session({
    store: new SQLiteStore({
      db: 'sessions.sqlite',
      dir: sessionDbDir,
      concurrentDB: true,
    }),
    name: 'himoya.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 8,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    },
  })
);

app.use(flashMiddleware);
app.use(passport.initialize());
app.use(passport.session());

/** Sessiya faolligi va oxirgi murojaat vaqti */
app.use((req, res, next) => {
  if (req.user) {
    req.session.lastAccess = new Date().toISOString();
  }
  res.locals.user = req.user || null;
  res.locals.currentPath = req.path;
  res.locals.sessionLast = req.session.lastAccess || null;
  next();
});

app.get('/', (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  res.render('landing', { title: 'Kiberxavfsizlik boshqaruvi', user: null });
});

app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/processes', processRoutes);
app.use('/logs', logRoutes);
app.use('/profile', profileRoutes);

app.use((req, res) => {
  res.status(404).render('errors/404', { title: '404', user: req.user || null });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('errors/500', {
    title: '500',
    user: req.user || null,
    message: process.env.NODE_ENV === 'development' ? err.message : 'Server xatosi',
  });
});

app.listen(PORT, () => {
  console.log(`Server ishlamoqda: http://localhost:${PORT}`);
});
