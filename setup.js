require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('./config/db');

async function setup() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'member',
        blocked BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Table users vérifiée/créée.');

    const testAccounts = [
      { name: 'Admin Principal', email: 'admin@example.com', password: 'password123', role: 'admin' },
      { name: 'Manager Test', email: 'manager@example.com', password: 'password123', role: 'manager' },
      { name: 'Membre Test', email: 'member@example.com', password: 'password123', role: 'member' }
    ];

    for (const account of testAccounts) {
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [account.email]);
      if (existing.rows.length > 0) {
        console.log(`Compte ${account.email} existe déjà, ignoré.`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(account.password, 10);
      await pool.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
        [account.name, account.email, hashedPassword, account.role]
      );
      console.log(`Compte créé : ${account.email} (${account.role})`);
    }

    console.log('Configuration terminée.');
  } catch (err) {
    console.error('Erreur setup:', err.message);
  } finally {
    await pool.end();
  }
}

setup();
