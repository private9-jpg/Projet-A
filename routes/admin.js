const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');

router.get('/dashboard', async (req, res) => {
  try {
    const usersResult = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    const statsResult = await pool.query('SELECT role, COUNT(*) as count FROM users GROUP BY role');

    const stats = { total: 0, admin: 0, manager: 0, member: 0 };
    statsResult.rows.forEach(row => {
      stats[row.role] = parseInt(row.count);
      stats.total += parseInt(row.count);
    });

    res.render('admin/dashboard', {
      title: 'Dashboard Admin',
      users: usersResult.rows,
      stats
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur lors du chargement du dashboard');
    res.redirect('/');
  }
});

router.post('/users/:id/role', async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['admin', 'manager', 'member'].includes(role)) {
    req.flash('error_msg', 'Rôle invalide');
    return res.redirect('/admin/dashboard');
  }

  try {
    await pool.query('UPDATE users SET role = $1 WHERE id = $2', [role, id]);
    req.flash('success_msg', 'Rôle mis à jour avec succès');
    res.redirect('/admin/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur lors de la mise à jour du rôle');
    res.redirect('/admin/dashboard');
  }
});

router.post('/users/:id/toggle-block', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('SELECT blocked FROM users WHERE id = $1', [id]);
    const user = result.rows[0];

    if (!user) {
      req.flash('error_msg', 'Utilisateur non trouvé');
      return res.redirect('/admin/dashboard');
    }

    await pool.query('UPDATE users SET blocked = $1 WHERE id = $2', [!user.blocked, id]);
    req.flash('success_msg', user.blocked ? 'Compte débloqué' : 'Compte bloqué');
    res.redirect('/admin/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur lors de la modification du compte');
    res.redirect('/admin/dashboard');
  }
});

module.exports = router;
