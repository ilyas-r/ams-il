import 'dotenv/config';
import express from 'express';
import { pool, testerConnexion } from './db.js';
import http from 'node:http';
import { Server } from 'socket.io';
import { initVideoSync } from './sockets/videoSync.js';
import bcrypt from 'bcryptjs';
import cors from 'cors';

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cors({
  origin: CORS_ORIGIN
}));

app.use(express.json());

const serveur = http.createServer(app);
const io = new Server(serveur, {
  cors: {
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

initVideoSync(io);

// Permet de lire le JSON envoy dans le corps des requêtes.
app.use(express.json());

// Route de test (état du serveur et état de la base de données).
app.get('/api/sante', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({ statut: 'ok', base: 'ok' });
  } catch (err) {
    console.error('[db]', err.message);
    return res
      .status(503)
      .json({ statut: 'ok', base: 'ko' });
  }
});

// Inscription d'un nouvel utilisateur
app.post('/api/inscription', async (req, res) => {
  try {
    const { username, pseudo, password } = req.body;

    // Vérification des champs
    if (!username || !pseudo || !password) {
      return res.status(400).json({
        erreur: 'Tous les champs sont obligatoires.'
      });
    }

    if (username.length > 16 || pseudo.length > 16) {
      return res.status(400).json({
        erreur: 'Le username et le pseudo doivent faire 16 caractères maximum.'
      });
    }

    // Hachage du mot de passe
    const passwordHash = await bcrypt.hash(password, 10);

    // Insertion dans PostgreSQL
    const { rows } = await pool.query(
      `INSERT INTO compte (username, pseudo, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id_compte, username, pseudo, created_at`,
      [username, pseudo, passwordHash]
    );

    return res.status(201).json({
      message: 'Compte créé avec succès.',
      utilisateur: rows[0]
    });

  } catch (err) {
    // Username déjà utilisé
    if (err.code === '23505') {
      return res.status(409).json({
        erreur: "Ce nom d'utilisateur est déjà utilisé."
      });
    }

    console.error('[inscription]', err.message);

    return res.status(500).json({
      erreur: 'Erreur lors de la création du compte.'
    });
  }
});

// Toute route inconnue renvoie une 404 en JSON.
app.use((req, res) => {
  res.status(404).json({ erreur: 'Route inconnue.' });
});

// Gestionnaire d'erreurs global (les 4 paramètres sont obligatoires).
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erreur: 'Erreur interne du serveur.' });
});


serveur.listen(PORT, async () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);

  try {
    const version = await testerConnexion();
    console.log('[db] Connexion PostgreSQL réussie');
  } catch (err) {
    console.error('[db] Connexion impossible :', err.message);
  }
});

async function arreter(signal) {
  console.log(`\nArrêt (${signal})...`);
  serveur.close();
  await pool.end().catch(() => {});
  process.exit(0);
}

process.on('SIGINT', () => arreter('SIGINT'));
process.on('SIGTERM', () => arreter('SIGTERM'));
