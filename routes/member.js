const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const { pool } = require('../config/db');

router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.session.user.id;
    const result = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id = $1', [userId]);

    res.render('member/dashboard', {
      title: 'Dashboard Membre',
      user: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur lors du chargement du profil');
    res.redirect('/');
  }
});

router.post('/profile/update-name', async (req, res) => {
  const { name } = req.body;
  const userId = req.session.user.id;

  if (!name || name.trim().length < 2) {
    req.flash('error_msg', 'Le nom doit contenir au moins 2 caractères');
    return res.redirect('/member/dashboard');
  }

  try {
    await pool.query('UPDATE users SET name = $1 WHERE id = $2', [name.trim(), userId]);
    req.session.user.name = name.trim();
    req.flash('success_msg', 'Nom mis à jour avec succès');
    res.redirect('/member/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur lors de la mise à jour du nom');
    res.redirect('/member/dashboard');
  }
});

router.post('/profile/update-password', async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const userId = req.session.user.id;

  if (!currentPassword || !newPassword || !confirmPassword) {
    req.flash('error_msg', 'Tous les champs sont obligatoires');
    return res.redirect('/member/dashboard');
  }

  if (newPassword !== confirmPassword) {
    req.flash('error_msg', 'Les nouveaux mots de passe ne correspondent pas');
    return res.redirect('/member/dashboard');
  }

  if (newPassword.length < 6) {
    req.flash('error_msg', 'Le mot de passe doit contenir au moins 6 caractères');
    return res.redirect('/member/dashboard');
  }

  try {
    const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    const user = result.rows[0];

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      req.flash('error_msg', 'Mot de passe actuel incorrect');
      return res.redirect('/member/dashboard');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hashedPassword, userId]);
    req.flash('success_msg', 'Mot de passe mis à jour avec succès');
    res.redirect('/member/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur lors de la mise à jour du mot de passe');
    res.redirect('/member/dashboard');
  }
});

module.exports = router;
