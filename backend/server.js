import 'dotenv/config';
import express from 'express';
import { prisma, testerConnexion, fermerConnexion } from './prisma.js';
import http from 'node:http';
import { Server } from 'socket.io';
import { initVideoSync } from './sockets/videoSync.js';
import { initChat } from './sockets/chat.js';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import {
  validerNomSalon,
  genererCodeSalon,
  formaterSalon,
} from './utils/salon.js';

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cors({
  origin: CORS_ORIGIN
}));

// Permet de lire le JSON envoy dans le corps des requêtes.
app.use(express.json());

const serveur = http.createServer(app);
const io = new Server(serveur, {
  cors: {
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

initVideoSync(io);
initChat(io);


 // Vérification du JWT
function verifierToken(req, res, next) {
  const authorization = req.headers.authorization;

  // Vérification de la présence du token
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({
      erreur: 'Vous devez être connecté.'
    });
  }

  const token = authorization.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // On récupère l'identifiant du compte
    req.id_compte = decoded.id_compte;

    next();

  } catch (err) {
    return res.status(401).json({
      erreur: 'Token invalide ou expiré.'
    });
  }
}


 // Récupération du profil de l'utilisateur connecté
app.get('/api/profil', verifierToken, async (req, res) => {
  try {
    const utilisateur = await prisma.compte.findUnique({
      where: { idCompte: req.id_compte },
      select: {
        idCompte: true,
        username: true,
        pseudo: true,
      },
    });

    if (!utilisateur) {
      return res.status(404).json({
        erreur: 'Utilisateur introuvable.'
      });
    }

    return res.json({
      id_compte: utilisateur.idCompte,
      username: utilisateur.username,
      pseudo: utilisateur.pseudo,
    });

  } catch (err) {
    console.error('[profil]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de récupérer le profil.'
    });
  }
});


 // Modification du profil de l'utilisateur connecté
app.put('/api/profil', verifierToken, async (req, res) => {
  try {
    const { username, pseudo, password } = req.body;

    if (!username || !pseudo) {
      return res.status(400).json({
        erreur: 'Le username et le pseudo sont obligatoires.'
      });
    }

    if (username.length > 16 || pseudo.length > 16) {
      return res.status(400).json({
        erreur: 'Le username et le pseudo doivent faire 16 caractères maximum.'
      });
    }

    if (password && (password.length < 8 || password.length > 32)) {
      return res.status(400).json({
        erreur: 'Le mot de passe doit faire entre 8 et 32 caractères.'
      });
    }
    let passwordHash = null;

    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const donnees = { username, pseudo };

    if (passwordHash) {
      donnees.passwordHash = passwordHash;
    }

    const utilisateur = await prisma.compte.update({
      where: { idCompte: req.id_compte },
      data: donnees,
      select: {
        idCompte: true,
        username: true,
        pseudo: true,
        updatedAt: true,
      },
    });

    return res.json({
      message: 'Profil modifié avec succès.',
      utilisateur: {
        id_compte: utilisateur.idCompte,
        username: utilisateur.username,
        pseudo: utilisateur.pseudo,
        updated_at: utilisateur.updatedAt,
      },
    });

  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        erreur: "Ce nom d'utilisateur est déjà utilisé."
      });
    }

    if (err.code === 'P2025') {
      return res.status(404).json({
        erreur: 'Utilisateur introuvable.'
      });
    }

    console.error('[modification profil]', err.message);

    return res.status(500).json({
      erreur: 'Erreur lors de la modification du profil.'
    });
  }
});

// Suppression du profil
app.delete('/api/profil', verifierToken, async (req, res) => {
  try {
    await prisma.compte.delete({
      where: { idCompte: req.id_compte },
      select: { idCompte: true },
    });

    return res.json({ message: 'Compte supprimé avec succès.' });

  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ erreur: 'Utilisateur introuvable.' });
    }

    console.error('[suppression profil]', err.message);
    return res.status(500).json({
      erreur: 'Erreur lors de la suppression du compte.'
    });
  }
});

// Création d'un salon.
app.post('/api/salons', verifierToken, async (req, res) => {
  try {
    const resultat = validerNomSalon(req.body ? req.body.nom : undefined);

    if (!resultat.valide) {
      return res.status(400).json({ erreur: resultat.erreur });
    }

    // On retente la génération du code en cas de collision (très rare).
    for (let tentative = 0; tentative < 5; tentative += 1) {
      const code = genererCodeSalon();

      try {
        const { rows } = await pool.query(
          `INSERT INTO salon (id_compte, nom, code, status)
           VALUES ($1, $2, $3, 1)
           RETURNING id_salon, nom, code, status, created_at`,
          [req.id_compte, resultat.nom, code]
        );

        return res.status(201).json({
          message: 'Salon créé avec succès.',
          salon: formaterSalon(rows[0]),
        });

      } catch (err) {
        // 23505 = violation d'unicité : le code existe déjà, on réessaie.
        if (err.code === '23505') {
          continue;
        }

        throw err;
      }
    }

    return res.status(500).json({
      erreur: 'Impossible de générer un code de salon unique. Réessaie.',
    });

  } catch (err) {
    if (err.code === '23503') {
      return res.status(401).json({
        erreur: 'Compte introuvable. Reconnecte-toi.'
      });
    }

    console.error('[création salon]', err.message);

    return res.status(500).json({
      erreur: 'Erreur lors de la création du salon.'
    });
  }
});

// Liste des salons de l'utilisateur connecté.
// À déclarer avant toute route /api/salons/:code.
app.get('/api/salons/mine', verifierToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id_salon, nom, code, status, created_at
       FROM salon
       WHERE id_compte = $1
       ORDER BY created_at DESC`,
      [req.id_compte]
    );

    return res.json({
      salons: rows.map(formaterSalon),
    });

  } catch (err) {
    console.error('[mes salons]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de récupérer vos salons.'
    });
  }
});

// Aperçu public d'un salon à partir de son code d'invitation.
app.get('/api/salons/:code', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();

    if (code === '') {
      return res.status(400).json({ erreur: 'Code de salon invalide.' });
    }

    const { rows } = await pool.query(
      `SELECT s.id_salon, s.nom, s.code, s.status, s.created_at,
              c.pseudo AS createur_pseudo
       FROM salon s
       JOIN compte c ON c.id_compte = s.id_compte
       WHERE s.code = $1`,
      [code]
    );

    if (rows.length === 0) {
      return res.status(404).json({ erreur: "Ce salon n'existe pas." });
    }

    return res.json({
      salon: {
        ...formaterSalon(rows[0]),
        createur_pseudo: rows[0].createur_pseudo,
      },
    });

  } catch (err) {
    console.error('[aperçu salon]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de récupérer le salon.'
    });
  }
});

// Route de test (état du serveur et état de la base de données).
app.get('/api/sante', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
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

    const passwordHash = await bcrypt.hash(password, 10);

    const utilisateur = await prisma.compte.create({
      data: {
        username,
        pseudo,
        passwordHash,
      },
      select: {
        idCompte: true,
        username: true,
        pseudo: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: 'Compte créé avec succès.',
      utilisateur: {
        id_compte: utilisateur.idCompte,
        username: utilisateur.username,
        pseudo: utilisateur.pseudo,
        created_at: utilisateur.createdAt,
      },
    });

  } catch (err) {
    // Username déjà utilisé
    if (err.code === 'P2002') {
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


// Connexion d'un utilisateur
app.post('/api/connexion', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        erreur: 'Tous les champs sont obligatoires.'
      });
    }

    const utilisateur = await prisma.compte.findUnique({
      where: { username },
    });

    if (!utilisateur) {
      return res.status(401).json({
        erreur: 'Identifiants incorrects.'
      });
    }

    const motDePasseValide = await bcrypt.compare(
      password,
      utilisateur.passwordHash
    );

    if (!motDePasseValide) {
      return res.status(401).json({
        erreur: 'Identifiants incorrects.'
      });
    }

    // Création du JWT
    const token = jwt.sign(
      { id_compte: utilisateur.idCompte },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.json({
      message: 'Connexion réussie.',
      token: token,
      utilisateur: {
        id_compte: utilisateur.idCompte,
        username: utilisateur.username,
        pseudo: utilisateur.pseudo
      }
    });

  } catch (err) {
    console.error('[connexion]', err.message);

    return res.status(500).json({
      erreur: 'Erreur lors de la connexion.'
    });
  }
});


// Toute route inconnue renvoie une 404 en JSON.
app.use((req, res) => {
  res.status(404).json({ erreur: 'Route inconnue.' });
});

// Gestionnaire d'erreurs global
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
  await fermerConnexion().catch(() => {});
  process.exit(0);
}

process.on('SIGINT', () => arreter('SIGINT'));
process.on('SIGTERM', () => arreter('SIGTERM'));


