const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const { pool } = require('../config/db');

router.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Inscription' });
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    req.flash('error_msg', 'Tous les champs sont obligatoires');
    return res.redirect('/auth/register');
  }

  try {
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      req.flash('error_msg', 'Cet email est déjà utilisé');
      return res.redirect('/auth/register');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
      [name, email, hashedPassword, 'member']
    );

    req.flash('success_msg', 'Inscription réussie ! Vous pouvez maintenant vous connecter');
    res.redirect('/auth/login');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur serveur lors de l\'inscription');
    res.redirect('/auth/register');
  }
});

router.get('/login', (req, res) => {
  res.render('auth/login', { title: 'Connexion' });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    req.flash('error_msg', 'Email et mot de passe sont obligatoires');
    return res.redirect('/auth/login');
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      req.flash('error_msg', 'Email ou mot de passe incorrect');
      return res.redirect('/auth/login');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      req.flash('error_msg', 'Email ou mot de passe incorrect');
      return res.redirect('/auth/login');
    }

    if (user.blocked) {
      req.flash('error_msg', 'Votre compte a été bloqué. Contactez un administrateur.');
      return res.redirect('/auth/login');
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    req.flash('success_msg', `Bienvenue ${user.name} !`);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur serveur lors de la connexion');
    res.redirect('/auth/login');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error(err);
    res.redirect('/auth/login');
  });
});

module.exports = router;
