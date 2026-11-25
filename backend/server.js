import 'dotenv/config';
import express from 'express';
import { pool, testerConnexion } from './db.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Permet de lire le JSON envoyé dans le corps des requêtes.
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

// Toute route inconnue renvoie une 404 en JSON.
app.use((req, res) => {
  res.status(404).json({ erreur: 'Route inconnue.' });
});

// Gestionnaire d'erreurs global (les 4 paramètres sont obligatoires).
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erreur: 'Erreur interne du serveur.' });
});

const serveur = app.listen(PORT, async () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);

  try {
    const version = await testerConnexion();
    console.log(`[db] Connecté : ${version.split(' ').slice(0, 2).join(' ')}`);
  } catch (err) {
    console.error(`[db] Connexion impossible : ${err.message}`);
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
