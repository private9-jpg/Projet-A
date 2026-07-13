require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('express-flash');
const path = require('path');
const { pool } = require('./config/db');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const managerRoutes = require('./routes/manager');
const memberRoutes = require('./routes/member');
const { ensureAuthenticated, ensureRole } = require('./middleware/auth');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));
app.use(flash());

app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.user = req.session.user || null;
  next();
});

app.get('/', (req, res) => {
  if (req.session.user) {
    const role = req.session.user.role;
    if (role === 'admin') return res.redirect('/admin/dashboard');
    if (role === 'manager') return res.redirect('/manager/dashboard');
    return res.redirect('/member/dashboard');
  }
  res.render('auth/login', { title: 'Connexion' });
});

app.use('/auth', authRoutes);
app.use('/admin', ensureAuthenticated, ensureRole('admin'), adminRoutes);
app.use('/manager', ensureAuthenticated, ensureRole('manager'), managerRoutes);
app.use('/member', ensureAuthenticated, ensureRole('member'), memberRoutes);

app.use((req, res) => {
  res.status(404).render('partials/404', { title: 'Page non trouvée' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
