# Projet Authentification & Dashboards

Application web d'authentification avec dashboards selon le rôle (Admin, Manager, Membre).

## Technologies

- Node.js + Express
- EJS (moteur de templates)
- PostgreSQL (Neon)
- bcrypt (hachage des mots de passe)
- express-session (gestion des sessions)
- express-flash (messages flash)

## Installation

```bash
npm install
```

## Configuration

1. Copier `.env.example` en `.env`
2. Renseigner `DATABASE_URL` avec l'URL Neon PostgreSQL
3. Exécuter `config/init.sql` dans la base de données pour créer la table
4. Exécuter `npm run setup` pour créer les comptes de test avec des mots de passe hashés

## Lancement

```bash
npm start
```

Ou en mode développement :

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

## Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@example.com | password123 |
| Manager | manager@example.com | password123 |
| Membre | member@example.com | password123 |

> Les comptes sont créés par le script `npm run setup` avec des hash bcrypt valides.

## Structure du projet

- Inscription avec validation
- Connexion avec vérification du mot de passe
- Redirection selon le rôle
- Dashboard Admin : gestion des utilisateurs, statistiques, modification des rôles, blocage/déblocage
- Dashboard Manager : vue de l'équipe, statistiques limitées
- Dashboard Membre : profil personnel, modification du nom et du mot de passe
- Protection des routes par rôle
- Design sombre responsive avec animations

## Structure du projet

```
Projet A/
├── config/
│   ├── db.js
│   └── init.sql
├── controllers/
├── middleware/
│   └── auth.js
├── public/
│   └── css/
│       └── style.css
├── routes/
│   ├── auth.js
│   ├── admin.js
│   ├── manager.js
│   └── member.js
├── views/
│   ├── partials/
│   │   ├── layout.ejs
│   │   ├── auth.ejs
│   │   └── 404.ejs
│   ├── auth/
│   │   ├── register.ejs
│   │   └── login.ejs
│   ├── admin/
│   │   └── dashboard.ejs
│   ├── manager/
│   │   └── dashboard.ejs
│   └── member/
│       └── dashboard.ejs
├── .env.example
├── package.json
└── server.js
```

## Licence

MIT
