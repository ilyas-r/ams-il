import 'dotenv/config';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { prisma, testerConnexion, fermerConnexion } from './prisma.js';
import http from 'node:http';
import { Server } from 'socket.io';
import { initVideoSync, oublierSalonEnMemoire } from './sockets/videoSync.js';
import { initChat } from './sockets/chat.js';
import { initPresence, listerSessionsEnLigne, deconnecterMembre, fermerSalonEnLigne } from './sockets/presence.js';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import {
  validerNomSalon,
  validerSlotsSalon,
  genererCodeSalon,
  formaterSalon,
  validerPseudoMembre,
  estSessionValide,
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

initPresence(io);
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

// Lit le JWT s'il est présent, sans refuser la requête s'il manque.
// Renvoie l'identifiant du compte, ou null pour un invité.
function lireIdCompteOptionnel(req) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return null;
  }

  try {
    const decoded = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);

    return Number.isInteger(decoded.id_compte) ? decoded.id_compte : null;
  } catch {
    return null;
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

    const compteActuel = await prisma.compte.findUnique({
      where: { idCompte: req.id_compte },
      select: { username: true, pseudo: true }
    });

    if (!compteActuel) {
      return res.status(404).json({
        erreur: 'Utilisateur introuvable.'
      });
    }
    // Vérif nom user
    const regexUsername = /^(?=.{3,16}$)[A-Za-z][A-Za-z0-9.]*[A-Za-z0-9]$/;
    if (username !== compteActuel.username && !regexUsername.test(username)) {
      return res.status(400).json({
        erreur: "Nom d'utilisateur invalide."
      });
    }

    // Vérif pseudo
    const regexPseudo = /^[^\s]{3,16}$/;
    if (pseudo !== compteActuel.pseudo && !regexPseudo.test(pseudo)) {
      return res.status(400).json({
        erreur: "Nom d'affichage invalide."
      });
    }
    // Vérif nv mdp (si renseigné)
    const regexPassword = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[&*<>%_.-])[A-Za-z0-9&*<>%_.-]{8,32}$/;
    if (password && !regexPassword.test(password)) {
      return res.status(400).json({
        erreur: 'Format du mot de passe invalide.'
      });
    }

    // Hachage nv mdp
    let passwordHash = null;

    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const donnees = { username, pseudo };

    if (passwordHash) {
      donnees.passwordHash = passwordHash;
    }

    // Modification dans la base de données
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
    // Nom d'utilisateur déjà pris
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
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        erreur: 'Veuillez entrer votre mot de passe.'
      });
    }

    // Récupérer le compte de l'utilisateur connecté
    const utilisateur = await prisma.compte.findUnique({
      where: { idCompte: req.id_compte }
    });

    if (!utilisateur) {
      return res.status(404).json({
        erreur: 'Utilisateur introuvable.'
      });
    }

    // Vérifier le mot de passe
    const motDePasseCorrect = await bcrypt.compare(
      password,
      utilisateur.passwordHash
    );

    if (!motDePasseCorrect) {
      return res.status(401).json({
        erreur: 'Mot de passe incorrect.'
      });
    }

    // Supprimer le compte
    await prisma.compte.delete({
      where: { idCompte: req.id_compte }
    });

    return res.json({
      message: 'Compte supprimé avec succès.'
    });

  } catch (err) {
    console.error('[suppression profil]', err.message);

    return res.status(500).json({
      erreur: 'Erreur lors de la suppression du compte.'
    });
  }
});

// Historique des vidéos regardées par l'utilisateur connecté.
// Trié du plus récent au plus ancien.
app.get('/api/historique', verifierToken, async (req, res) => {
  try {
    const limite = Math.min(
      Math.max(Number(req.query.limit) || 100, 1),
      200
    );

    const entrees = await prisma.historique.findMany({
      where: { idCompte: req.id_compte },
      orderBy: { watchedAt: 'desc' },
      take: limite,
      select: {
        idHistorique: true,
        videoUrl: true,
        titre: true,
        watchedAt: true,
      },
    });

    return res.json({
      historique: entrees.map((entree) => ({
        id_historique: entree.idHistorique,
        titre: entree.titre,
        url: entree.videoUrl,
        regarde_le: entree.watchedAt,
      })),
    });

  } catch (err) {
    console.error('[historique]', err.message);

    return res.status(500).json({
      erreur: "Impossible de récupérer l'historique des vidéos."
    });
  }
});

// Création d'un salon.
// Le créateur est automatiquement inscrit comme membre du salon.
app.post('/api/salons', verifierToken, async (req, res) => {
  try {
    const corps = req.body || {};
    const resultat = validerNomSalon(corps.nom);

    if (!resultat.valide) {
      return res.status(400).json({ erreur: resultat.erreur });
    }

    const resultatSlots = validerSlotsSalon(corps.slots);

    if (!resultatSlots.valide) {
      return res.status(400).json({ erreur: resultatSlots.erreur });
    }

    const sessionId = typeof corps.sessionId === 'string'
      ? corps.sessionId.trim()
      : '';

    if (sessionId !== '' && !estSessionValide(sessionId)) {
      return res.status(400).json({ erreur: 'Session invalide.' });
    }

    // Un client peut ne pas fournir de session (ancienne version du frontend).
    // On en génère une pour que le créateur soit tout de même inscrit.
    const sessionIdMembre = sessionId === '' ? randomUUID() : sessionId;

    const compte = await prisma.compte.findUnique({
      where: { idCompte: req.id_compte },
      select: { pseudo: true },
    });

    if (!compte) {
      return res.status(401).json({
        erreur: 'Compte introuvable. Reconnecte-toi.'
      });
    }

    // On retente la génération du code en cas de collision (très rare).
    for (let tentative = 0; tentative < 5; tentative += 1) {
      const code = genererCodeSalon();

      try {
        const salon = await prisma.salon.create({
          data: {
            idCompte: req.id_compte,
            nom: resultat.nom,
            code,
            status: 1,
            slots: resultatSlots.slots,
            // Le créateur rejoint le salon dès sa création : l'inscription
            // est créée en même temps que le salon.
            membres: {
              create: {
                idCompte: req.id_compte,
                pseudo: compte.pseudo,
                sessionId: sessionIdMembre,
              },
            },
          },
        });

        return res.status(201).json({
          message: 'Salon créé avec succès.',
          salon: formaterSalon(salon),
        });

      } catch (err) {
        // P2002 = violation d'unicité : le code existe déjà, on réessaie.
        if (err.code === 'P2002') {
          continue;
        }

        throw err;
      }
    }

    return res.status(500).json({
      erreur: 'Impossible de générer un code de salon unique. Réessaie.',
    });

  } catch (err) {
    if (err.code === 'P2003') {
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
    const salons = await prisma.salon.findMany({
      where: { idCompte: req.id_compte },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      salons: salons.map(formaterSalon),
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

    const salon = await prisma.salon.findUnique({
      where: { code },
      include: {
        compte: { select: { pseudo: true } },
      },
    });

    if (!salon) {
      return res.status(404).json({ erreur: "Ce salon n'existe pas." });
    }

    const idCompte = lireIdCompteOptionnel(req);

    return res.json({
      salon: {
        ...formaterSalon(salon),
        createur_pseudo: salon.compte.pseudo,
        est_createur: idCompte !== null && idCompte === salon.idCompte,
      },
    });

  } catch (err) {
    console.error('[aperçu salon]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de récupérer le salon.'
    });
  }
});

// Rejoindre un salon : avec un compte (JWT) ou en invité (pseudo + session).
app.post('/api/salons/:code/rejoindre', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();

    if (code === '') {
      return res.status(400).json({ erreur: 'Code de salon invalide.' });
    }

    const corps = req.body || {};
    const sessionId = typeof corps.sessionId === 'string'
      ? corps.sessionId.trim()
      : '';

    if (!estSessionValide(sessionId)) {
      return res.status(400).json({ erreur: 'Session invalide.' });
    }

    const idCompte = lireIdCompteOptionnel(req);
    let pseudo;

    if (idCompte !== null) {
      const compte = await prisma.compte.findUnique({
        where: { idCompte },
        select: { pseudo: true },
      });

      if (!compte) {
        return res.status(401).json({
          erreur: 'Compte introuvable. Reconnecte-toi.'
        });
      }

      pseudo = compte.pseudo;

    } else {
      const resultat = validerPseudoMembre(corps.pseudo);

      if (!resultat.valide) {
        return res.status(400).json({ erreur: resultat.erreur });
      }

      pseudo = resultat.pseudo;
    }

    const salon = await prisma.salon.findUnique({
      where: { code },
      include: {
        compte: { select: { pseudo: true } },
      },
    });

    if (!salon) {
      return res.status(404).json({ erreur: "Ce salon n'existe pas." });
    }

    const membreExistant = await prisma.membreSalon.findUnique({
      where: {
        idSalon_sessionId: {
          idSalon: salon.idSalon,
          sessionId,
        },
      },
    });

    // Un salon fermé n'accepte plus de nouveaux membres,
    // mais ceux qui en font déjà partie peuvent revenir.
    if (salon.status !== 1 && !membreExistant) {
      return res.status(403).json({ erreur: 'Ce salon est fermé.' });
    }

    const filtreCompte = idCompte === null || idCompte === undefined
      ? []
      : [{ idCompte }];

    const bannissement = await prisma.bannissement.findFirst({
      where: {
        idSalon: salon.idSalon,
        OR: [{ sessionId }, ...filtreCompte],
      },
    });

    if (bannissement) {
      return res.status(403).json({
        erreur: 'Tu as été banni de ce salon.',
      });
    }

    const membre = await prisma.membreSalon.upsert({
      where: {
        idSalon_sessionId: {
          idSalon: salon.idSalon,
          sessionId,
        },
      },
      update: {
        pseudo,
        idCompte,
      },
      create: {
        idSalon: salon.idSalon,
        idCompte,
        pseudo,
        sessionId,
      },
    });

    return res.json({
      message: 'Salon rejoint.',
      salon: {
        ...formaterSalon(salon),
        createur_pseudo: salon.compte.pseudo,
      },
      membre: {
        id_membre: membre.idMembre,
        pseudo: membre.pseudo,
        id_compte: membre.idCompte,
      },
      invite: idCompte === null,
    });

  } catch (err) {
    console.error('[rejoindre salon]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de rejoindre le salon.'
    });
  }
});

// Charge un salon par son code et vérifie que l'appelant en est le créateur.
// Répond elle-même en cas d'erreur et renvoie null.
async function chargerSalonCreateur(req, res) {
  const code = String(req.params.code || '').trim().toUpperCase();

  if (code === '') {
    res.status(400).json({ erreur: 'Code de salon invalide.' });
    return null;
  }

  const salon = await prisma.salon.findUnique({ where: { code } });

  if (!salon) {
    res.status(404).json({ erreur: "Ce salon n'existe pas." });
    return null;
  }

  if (salon.idCompte !== req.id_compte) {
    res.status(403).json({
      erreur: 'Seul le créateur du salon peut modérer les membres.',
    });
    return null;
  }

  return salon;
}

// Charge un membre d'un salon que le créateur a le droit de modérer.
async function chargerMembreModerable(req, res) {
  const salon = await chargerSalonCreateur(req, res);
  if (!salon) return null;

  const idMembre = Number(req.params.idMembre);

  if (!Number.isInteger(idMembre) || idMembre <= 0) {
    res.status(400).json({ erreur: 'Membre invalide.' });
    return null;
  }

  const membre = await prisma.membreSalon.findFirst({
    where: { idMembre, idSalon: salon.idSalon },
  });

  if (!membre) {
    res.status(404).json({ erreur: "Ce membre n'est pas dans ce salon." });
    return null;
  }

  if (membre.idCompte !== null && membre.idCompte === salon.idCompte) {
    res.status(400).json({
      erreur: 'Tu ne peux pas modérer ton propre compte.',
    });
    return null;
  }

  return { salon, membre };
}

// Charge un salon par son code et vérifie que l'appelant y a accès
// (créateur ou membre). Répond elle-même en cas d'erreur et renvoie null.
async function chargerSalonMembre(req, res) {
  const code = String(req.params.code || '').trim().toUpperCase();

  if (code === '') {
    res.status(400).json({ erreur: 'Code de salon invalide.' });
    return null;
  }

  const salon = await prisma.salon.findUnique({ where: { code } });

  if (!salon) {
    res.status(404).json({ erreur: "Ce salon n'existe pas." });
    return null;
  }

  if (salon.idCompte === req.id_compte) {
    return salon;
  }

  const sessionId = String(req.query.sessionId || '').trim();

  const membre = sessionId === ''
    ? null
    : await prisma.membreSalon.findFirst({
        where: { idSalon: salon.idSalon, sessionId },
      });

  if (!membre) {
    res.status(403).json({
      erreur: 'Tu dois faire partie de ce salon pour voir ses membres.',
    });
    return null;
  }

  return salon;
}

// Liste des membres d'un salon.
// Visible par le créateur et les membres ; les boutons de modération
// ne sont renvoyés que pour le créateur (peut_moderer).
app.get('/api/salons/:code/membres', async (req, res) => {
  try {
    req.id_compte = lireIdCompteOptionnel(req);
    const salon = await chargerSalonMembre(req, res);
    if (!salon) return;

    const peutModerer = req.id_compte !== null && salon.idCompte === req.id_compte;

    const [membres, bannissements] = await Promise.all([
      prisma.membreSalon.findMany({
        where: { idSalon: salon.idSalon },
        orderBy: { createdAt: 'asc' },
      }),
      peutModerer
        ? prisma.bannissement.findMany({
            where: { idSalon: salon.idSalon },
            orderBy: { createdAt: 'desc' },
          })
        : Promise.resolve([]),
    ]);

    const enLigne = new Set(listerSessionsEnLigne(salon.code));

    // La table membre_salon conserve l'inscription tant que la personne est
    // dans le salon : elle est supprimée au départ (comme dans l'ancien
    // sockets/membres.js). On filtre quand même par présence pour ne jamais
    // afficher une ligne obsolète (reconnexion en cours, salon fermé, etc.).
    const membresConnectes = membres.filter((membre) =>
      enLigne.has(membre.sessionId)
    );

    return res.json({
      peut_moderer: peutModerer,
      membres: membresConnectes.map((membre) => ({
        id_membre: membre.idMembre,
        pseudo: membre.pseudo,
        id_compte: membre.idCompte,
        session_id: membre.sessionId,
        est_createur:
          membre.idCompte !== null && membre.idCompte === salon.idCompte,
        en_ligne: true,
        created_at: membre.createdAt,
      })),
      bannis: bannissements.map((bannissement) => ({
        id_bannissement: bannissement.idBannissement,
        pseudo: bannissement.pseudo,
        id_compte: bannissement.idCompte,
        session_id: bannissement.sessionId,
        created_at: bannissement.createdAt,
      })),
    });

  } catch (err) {
    console.error('[membres salon]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de récupérer les membres du salon.'
    });
  }
});

// Expulser un membre : il sort du salon mais peut revenir.
app.post('/api/salons/:code/membres/:idMembre/expulser', verifierToken, async (req, res) => {
  try {
    const contexte = await chargerMembreModerable(req, res);
    if (!contexte) return;

    const { salon, membre } = contexte;

    await prisma.membreSalon.delete({ where: { idMembre: membre.idMembre } });

    await deconnecterMembre(io, salon.code, membre.sessionId, 'salon:expulse');

    return res.json({
      message: `${membre.pseudo} a été expulsé du salon.`,
      id_membre: membre.idMembre,
    });

  } catch (err) {
    console.error('[expulsion membre]', err.message);

    return res.status(500).json({
      erreur: "Impossible d'expulser ce membre."
    });
  }
});

// Bannir un membre : il est expulsé et ne peut plus revenir.
app.post('/api/salons/:code/membres/:idMembre/bannir', verifierToken, async (req, res) => {
  try {
    const contexte = await chargerMembreModerable(req, res);
    if (!contexte) return;

    const { salon, membre } = contexte;

    const filtreCompte = membre.idCompte === null
      ? []
      : [{ idCompte: membre.idCompte }];

    const dejaBanni = await prisma.bannissement.findFirst({
      where: {
        idSalon: salon.idSalon,
        OR: [{ sessionId: membre.sessionId }, ...filtreCompte],
      },
    });

    if (!dejaBanni) {
      await prisma.bannissement.create({
        data: {
          idSalon: salon.idSalon,
          idCompte: membre.idCompte,
          sessionId: membre.sessionId,
          pseudo: membre.pseudo,
        },
      });
    }

    await prisma.membreSalon.delete({ where: { idMembre: membre.idMembre } });

    await deconnecterMembre(io, salon.code, membre.sessionId, 'salon:banni');

    return res.json({
      message: `${membre.pseudo} a été banni du salon.`,
      id_membre: membre.idMembre,
    });

  } catch (err) {
    console.error('[bannissement membre]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de bannir ce membre.'
    });
  }
});

// Un bannissement est définitif : aucune route ne permet de le lever.
// (La route DELETE /bannis/:idBannissement a été volontairement supprimée.)

// Ouvrir ou fermer un salon (créateur uniquement).
// 1 = ouvert (on peut rejoindre), 0 = fermé (plus de nouveaux membres).
app.patch('/api/salons/:code/statut', verifierToken, async (req, res) => {
  try {
    const salon = await chargerSalonCreateur(req, res);
    if (!salon) return;

    const statut = Number(req.body ? req.body.status : NaN);

    if (statut !== 0 && statut !== 1) {
      return res.status(400).json({
        erreur: 'Statut invalide (0 = fermé, 1 = ouvert).',
      });
    }

    const misAJour = await prisma.salon.update({
      where: { idSalon: salon.idSalon },
      data: { status: statut },
    });

    return res.json({
      message: statut === 1 ? 'Salon ouvert.' : 'Salon fermé.',
      salon: formaterSalon(misAJour),
    });

  } catch (err) {
    console.error('[statut salon]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de modifier le statut du salon.'
    });
  }
});

// Le créateur supprime définitivement le salon, même si des membres y sont.
app.delete('/api/salons/:code', verifierToken, async (req, res) => {
  try {
    const salon = await chargerSalonCreateur(req, res);
    if (!salon) return;

    // Déconnecte tous les membres présents et annule la suppression différée.
    await fermerSalonEnLigne(io, salon.code);
    oublierSalonEnMemoire(salon.code);

    // Suppression en cascade (membres, messages, vidéos, bannissements).
    await prisma.salon.delete({ where: { idSalon: salon.idSalon } });

    return res.json({ message: 'Salon supprimé avec succès.' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ erreur: "Ce salon n'existe pas/plus." });
    }

    console.error('[Suppression Salon]', err.message);

    return res.status(500).json({
      erreur: 'Impossible de supprimer le salon.'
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

// création d'un nouvel utilisateur
app.post('/api/inscription', async (req, res) => {
  try {
    const { username, pseudo, password } = req.body;

    // Vérifier que tous les champs sont remplis
    if (!username || !pseudo || !password) {
      return res.status(400).json({
        erreur: 'Tous les champs sont obligatoires.'
      });
    }

    // Vérification du nom d'utilisateur
    const regexUsername = /^(?=.{3,16}$)[A-Za-z][A-Za-z0-9.]*[A-Za-z0-9]$/;

    if (!regexUsername.test(username)) {
      return res.status(400).json({
        erreur: "Nom d'utilisateur invalide."
      });
    }

    // Vérification du nom d'affichage
    const regexPseudo = /^[^\s]{3,16}$/;

    if (!regexPseudo.test(pseudo)) {
      return res.status(400).json({
        erreur: "Nom d'affichage invalide."
      });
    }

    // Vérification du mot de passe
    const regexPassword = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[&*<>%_.-])[A-Za-z0-9&*<>%_.-]{8,32}$/;

    if (!regexPassword.test(password)) {
      return res.status(400).json({
        erreur: "Mot de passe invalide."
      });
    }

    // Hachage du mot de passe
    const passwordHash = await bcrypt.hash(password, 10);

    // Création du compte dans la base de données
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

    // Création du token pour connecter automatiquement l'utilisateur
    const token = jwt.sign(
      { id_compte: utilisateur.idCompte },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    return res.status(201).json({
      message: 'Compte créé avec succès.',
      token,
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
      { expiresIn: '12h' }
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


