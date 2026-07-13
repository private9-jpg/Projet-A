const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');

router.get('/dashboard', async (req, res) => {
  try {
    const teamResult = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE role = $1 OR role = $2 ORDER BY created_at DESC', ['member', 'manager']);

    const statsResult = await pool.query('SELECT role, COUNT(*) as count FROM users GROUP BY role');
    const stats = { total: 0, manager: 0, member: 0 };
    statsResult.rows.forEach(row => {
      stats[row.role] = parseInt(row.count);
      stats.total += parseInt(row.count);
    });

    res.render('manager/dashboard', {
      title: 'Dashboard Manager',
      team: teamResult.rows,
      stats
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Erreur lors du chargement du dashboard');
    res.redirect('/');
  }
});

module.exports = router;
