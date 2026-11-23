import express from 'express';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Permet de lire le JSON envoyé dans le corps des requêtes.
app.use(express.json());

// Route de test pour vérifier que le serveur répond.
app.get('/api/sante', (req, res) => {
  res.json({ statut: 'ok' });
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

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
