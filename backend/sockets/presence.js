import jwt from 'jsonwebtoken';
import { prisma } from '../prisma.js';
import { estSessionValide, validerPseudoMembre } from '../utils/salon.js';

// Présence en mémoire : { [codeSalon]: Map<sessionId, Set<socketId>> }
const enLigneParSalon = new Map();

// Suppressions différées des salons vides : { [codeSalon]: timeout }
const timersSuppressionSalon = new Map();

// Cas F5 : évite de supprimer le salon parce que le seul utilisateur recharge la page.
const DELAI_SUPP_SALON_VIDE = 10_000;

// Nettoyage de sécurité : un salon créé mais jamais rejoint (ou dont la
// suppression a été perdue lors d'un redémarrage) ne doit pas rester
// indéfiniment. On lui laisse un délai pour que le lien d'invitation puisse
// être partagé et utilisé.
const DELAI_GRACE_SALON_JAMAIS_ACTIF = 10 * 60_000;
const INTERVALLE_NETTOYAGE_SALONS = 60_000;
const DELAI_PREMIER_NETTOYAGE = 30_000;

// Annule la suppression différée si quelqu'un rejoint le salon ou si le créateur le supprime.
function annulerSuppressionDifferee(code) {
  const timer = timersSuppressionSalon.get(code);
  if (timer) {
    clearTimeout(timer);
    timersSuppressionSalon.delete(code);
  }
}

// Lance un délai quand il ne reste plus personne dans le salon, afin de le supprimer.
function planifierSuppressionSiVide(code) {
  annulerSuppressionDifferee(code);

  const timer = setTimeout(async () => {
    timersSuppressionSalon.delete(code);

    // Dernière vérification : quelqu'un a pu revenir entre-temps.
    if (listerSessionsEnLigne(code).length > 0) return;

    try {
      // La suppression du salon supprime aussi ses membres, messages, vidéos
      // et bannissements (ON DELETE CASCADE).
      // Un salon suspendu (status 0) est conservé : ses membres peuvent revenir
      // et seul le créateur peut le supprimer.
      const resultat = await prisma.salon.deleteMany({
        where: { code, status: 1 },
      });

      if (resultat.count > 0) {
        console.log(`[presence] salon vide supprimé automatiquement : ${code}`);
      }
    } catch (err) {
      console.error('[presence] suppression auto (salon vide) :', err.message);
    }
  }, DELAI_SUPP_SALON_VIDE);

  timersSuppressionSalon.set(code, timer);
  console.log(
    `[presence] salon vide ${code} : suppression programmée dans ${
      DELAI_SUPP_SALON_VIDE / 1000
    } s.`
  );
}

// Supprime les salons vides qui ont échappé à la suppression différée :
// - salon créé mais jamais rejoint ;
// - salon dont le dernier membre est parti pendant un redémarrage du serveur.
// Les salons avec au moins une personne connectée sont toujours conservés.
async function nettoyerSalonsSansMembresEnLigne() {
  try {
    const seuil = new Date(Date.now() - DELAI_GRACE_SALON_JAMAIS_ACTIF);
    const salons = await prisma.salon.findMany({
      where: { status: 1, createdAt: { lt: seuil } },
      select: { idSalon: true, code: true },
    });

    for (const salon of salons) {
      if (listerSessionsEnLigne(salon.code).length > 0) continue;

      const resultat = await prisma.salon.deleteMany({
        where: { idSalon: salon.idSalon, status: 1 },
      });

      if (resultat.count > 0) {
        console.log(
          `[presence] salon inactif supprimé automatiquement : ${salon.code}`
        );
      }
    }
  } catch (err) {
    console.error('[presence] nettoyage des salons inactifs :', err.message);
  }
}

function demarrerNettoyageSalonsInactifs() {
  const lancer = () => {
    nettoyerSalonsSansMembresEnLigne();
  };

  // On laisse d'abord aux clients le temps de se reconnecter après un
  // redémarrage du serveur, sinon leurs salons seraient vus comme vides.
  setTimeout(() => {
    lancer();
    setInterval(lancer, INTERVALLE_NETTOYAGE_SALONS);
  }, DELAI_PREMIER_NETTOYAGE);
}

function registreSalon(code) {
  if (!enLigneParSalon.has(code)) {
    enLigneParSalon.set(code, new Map());
  }

  return enLigneParSalon.get(code);
}

function ajouterEnLigne(code, sessionId, socketId) {
  const registre = registreSalon(code);

  if (!registre.has(sessionId)) {
    registre.set(sessionId, new Set());
  }

  registre.get(sessionId).add(socketId);
}

function retirerEnLigne(code, sessionId, socketId) {
  const registre = enLigneParSalon.get(code);
  if (!registre) return;

  const sockets = registre.get(sessionId);
  if (!sockets) return;

  sockets.delete(socketId);

  if (sockets.size === 0) {
    registre.delete(sessionId);
  }

  if (registre.size === 0) {
    enLigneParSalon.delete(code);
  }
}

/**
 * Liste les sessionId actuellement connectés à un salon.
 * @param {string} code
 * @returns {string[]}
 */
export function listerSessionsEnLigne(code) {
  const registre = enLigneParSalon.get(code);

  // Ne pas recréer une entrée vide : le salon n'a simplement personne en ligne.
  return registre ? [...registre.keys()] : [];
}

function diffuserPresence(io, code) {
  io.to(code).emit('salon:presence', {
    roomId: code,
    enLigne: listerSessionsEnLigne(code),
  });
}

// Un pseudo est obligatoire pour (re)créer une inscription depuis un socket.
function genererPseudoInvite() {
  return `Invité-${Math.floor(100 + Math.random() * 900)}`;
}

function resoudrePseudo(pseudoRecu) {
  const resultat = validerPseudoMembre(pseudoRecu);
  return resultat.valide ? resultat.pseudo : genererPseudoInvite();
}

// Retrouve le compte associé au jeton envoyé par le client, s'il y en a un.
function extraireIdCompte(token) {
  if (!token || !process.env.JWT_SECRET) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return Number.isInteger(decoded.id_compte) ? decoded.id_compte : null;
  } catch {
    return null;
  }
}

/**
 * Valide l'accès d'un socket à un salon, puis le fait rejoindre.
 * Idempotent : un socket déjà membre du salon n'est pas revérifié.
 *
 * @param {import('socket.io').Server} io
 * @param {import('socket.io').Socket} socket
 * @param {{ roomId?: unknown, sessionId?: unknown, pseudo?: unknown, token?: unknown }} data
 * @returns {Promise<
 *   { ok: true, code: string, salonId: number, membreId: number, pseudo: string, sessionId: string }
 *   | { ok: false, raison: 'invalide' | 'inconnu' | 'ferme' | 'banni', erreur: string }
 * >}
 */
export async function rejoindreSalon(io, socket, data) {
  const code = String(data && data.roomId ? data.roomId : '').trim().toUpperCase();
  const sessionId = String(data && data.sessionId ? data.sessionId : '').trim();

  if (code === '' || !estSessionValide(sessionId)) {
    return { ok: false, raison: 'invalide', erreur: 'Salon ou session invalide.' };
  }

  const deja = socket.data.salon;

  if (deja && deja.code === code && deja.sessionId === sessionId) {
    return { ok: true, ...deja };
  }

  const salon = await prisma.salon.findUnique({ where: { code } });

  if (!salon) {
    return { ok: false, raison: 'inconnu', erreur: "Ce salon n'existe pas." };
  }

  let membre = await prisma.membreSalon.findUnique({
    where: {
      idSalon_sessionId: {
        idSalon: salon.idSalon,
        sessionId,
      },
    },
  });

  // Un salon fermé n'accepte plus de nouveaux membres,
  // mais les membres déjà inscrits peuvent continuer à y entrer.
  if (!membre) {
    if (salon.status !== 1) {
      return { ok: false, raison: 'ferme', erreur: 'Ce salon est fermé.' };
    }

    // Comme dans l'ancien sockets/membres.js : rejoindre un salon ouvert
    // (re)crée l'inscription. C'est nécessaire maintenant que la ligne du
    // membre est supprimée quand il quitte le salon : sinon, une simple
    // reconnexion Socket.io échouerait.
    membre = await prisma.membreSalon.upsert({
      where: {
        idSalon_sessionId: {
          idSalon: salon.idSalon,
          sessionId,
        },
      },
      update: {},
      create: {
        idSalon: salon.idSalon,
        idCompte: extraireIdCompte(data && data.token),
        pseudo: resoudrePseudo(data && data.pseudo),
        sessionId,
      },
    });
  }

  const filtreCompte = membre.idCompte === null
    ? []
    : [{ idCompte: membre.idCompte }];

  const bannissement = await prisma.bannissement.findFirst({
    where: {
      idSalon: salon.idSalon,
      OR: [{ sessionId }, ...filtreCompte],
    },
  });

  if (bannissement) {
    await prisma.membreSalon
      .delete({ where: { idMembre: membre.idMembre } })
      .catch(() => {});

    return {
      ok: false,
      raison: 'banni',
      erreur: 'Tu as été banni de ce salon.',
    };
  }

  // Un autre gestionnaire (room:join / chat:join) a pu rejoindre le salon
  // pendant qu'on attendait la base : inutile de refaire le travail.
  const dejaRejoint = socket.data.salon;

  if (
    dejaRejoint &&
    dejaRejoint.code === code &&
    dejaRejoint.sessionId === sessionId
  ) {
    return { ok: true, ...dejaRejoint };
  }

  try {
    await prisma.membreSalon.update({
      where: { idMembre: membre.idMembre },
      data: { socketId: socket.id },
    });
  } catch (err) {
    // La ligne a pu être supprimée entre-temps par la déconnexion d'une
    // autre connexion du même membre : on la recrée.
    if (err.code === 'P2025') {
      await prisma.membreSalon
        .create({
          data: {
            idSalon: salon.idSalon,
            idCompte: membre.idCompte,
            pseudo: membre.pseudo,
            sessionId,
            socketId: socket.id,
          },
        })
        .catch(() => {});
    }
  }

  // Le socket a pu se déconnecter pendant les requêtes en base (recherche du
  // salon, du membre, vérification du bannissement...). Dans ce cas le handler
  // « disconnect » est déjà passé : on ne doit surtout pas ajouter une présence
  // fantôme qui resterait affichée comme en ligne pour toujours.
  if (!socket.connected) {
    await prisma.membreSalon
      .updateMany({
        where: { socketId: socket.id },
        data: { socketId: null },
      })
      .catch(() => {});

    return { ok: false, raison: 'invalide', erreur: 'Connexion interrompue.' };
  }

  socket.join(code);

  socket.data.salon = {
    code,
    salonId: salon.idSalon,
    membreId: membre.idMembre,
    idCompte: membre.idCompte,
    estCreateur: membre.idCompte != null && membre.idCompte == salon.idCompte,
    pseudo: membre.pseudo,
    sessionId,
  };

  const etaitDejaEnLigne = registreSalon(code).has(sessionId);
  // quand on rejoint on annuler le cooldown
  annulerSuppressionDifferee(code);

  ajouterEnLigne(code, sessionId, socket.id);

  // Une déconnexion simultanée du même membre a pu supprimer la ligne pendant
  // qu'on rejoignait : on la rétablit avant de diffuser la présence.
  if (salon.status === 1) {
    await prisma.membreSalon
      .upsert({
        where: {
          idSalon_sessionId: {
            idSalon: salon.idSalon,
            sessionId,
          },
        },
        update: {},
        create: {
          idSalon: salon.idSalon,
          idCompte: membre.idCompte,
          pseudo: membre.pseudo,
          sessionId,
        },
      })
      .catch(() => {});
  }

  diffuserPresence(io, code);

  if (!etaitDejaEnLigne) {
    const texteArrivee = `${membre.pseudo} a rejoint le salon.`;

    socket.to(code).emit('salon:notification', {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      texte: texteArrivee,
    });

    io.to(code).emit('chat:message', {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      pseudo: 'Système',
      contenu: texteArrivee,
      envoyeLe: Date.now(),
      systeme: true,
    });
  }

  return { ok: true, ...socket.data.salon };
}

/**
 * Déconnecte tous les sockets d'un membre d'un salon.
 * @param {import('socket.io').Server} io
 * @param {string} code
 * @param {string} sessionId
 * @param {string} evenement
 */
export async function deconnecterMembre(io, code, sessionId, evenement) {
  const sockets = await io.in(code).fetchSockets();

  for (const distant of sockets) {
    if (distant.data && distant.data.salon && distant.data.salon.sessionId === sessionId) {
      distant.emit(evenement, { roomId: code });
      distant.leave(code);
      distant.disconnect(true);
    }
  }
  diffuserPresence(io, code);
}

// Si le créateur supprime le salon, les membres sont déconnectés et prévenus.
export async function fermerSalonEnLigne(io, code) {
  annulerSuppressionDifferee(code);

  const sockets = await io.in(code).fetchSockets();

  for (const distant of sockets) {
    distant.emit('salon:supprime', { roomId: code });
    distant.leave(code);
    distant.disconnect(true);
  }

  enLigneParSalon.delete(code);
}

export function initPresence(io) {
  demarrerNettoyageSalonsInactifs();

  io.on('connection', (socket) => {
    socket.on('disconnect', async () => {
      const salon = socket.data.salon;

      if (!salon) return;

      retirerEnLigne(salon.code, salon.sessionId, socket.id);

      // Ce socket n'est plus le socket actif de l'inscription.
      prisma.membreSalon
        .updateMany({
          where: { socketId: socket.id },
          data: { socketId: null },
        })
        .catch(() => {});

      const encoreEnLigne = listerSessionsEnLigne(salon.code).includes(
        salon.sessionId
      );

      let statutSalon = null;

      if (!encoreEnLigne) {
        try {
          const salonBdd = await prisma.salon.findUnique({
            where: { idSalon: salon.salonId },
            select: { status: true },
          });

          statutSalon = salonBdd ? salonBdd.status : null;

          // Comme dans l'ancien sockets/membres.js : le membre qui quitte le
          // salon est retiré de la liste. Pour un salon fermé, on conserve
          // l'inscription afin qu'il puisse revenir (elle reste masquée par
          // le filtre de présence de l'API).
          if (statutSalon === 1) {
            await prisma.membreSalon.deleteMany({
              where: {
                idSalon: salon.salonId,
                sessionId: salon.sessionId,
              },
            });

            // Une reconnexion du même membre a pu rejoindre le salon pendant
            // la suppression : on recrée alors son inscription.
            if (listerSessionsEnLigne(salon.code).includes(salon.sessionId)) {
              await prisma.membreSalon
                .upsert({
                  where: {
                    idSalon_sessionId: {
                      idSalon: salon.salonId,
                      sessionId: salon.sessionId,
                    },
                  },
                  update: {},
                  create: {
                    idSalon: salon.salonId,
                    idCompte: salon.idCompte ?? null,
                    pseudo: salon.pseudo,
                    sessionId: salon.sessionId,
                  },
                })
                .catch(() => {});
            }
          }
        } catch (err) {
          console.error('[presence] suppression du membre :', err.message);
        }
      }

      // Diffusé après la suppression : les autres clients rechargent ainsi
      // une liste déjà à jour.
      diffuserPresence(io, salon.code);

      // Si personne dans le salon ouvert, on programme sa suppression.
      // Un salon suspendu est conservé jusqu'à ce que le créateur le supprime.
      if (
        statutSalon === 1 &&
        listerSessionsEnLigne(salon.code).length === 0
      ) {
        planifierSuppressionSiVide(salon.code);
      }

      if (!encoreEnLigne) {
        const texteDepart = `${salon.pseudo} a quitté le salon.`;

        socket.to(salon.code).emit('salon:notification', {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          texte: texteDepart,
        });

        io.to(salon.code).emit('chat:message', {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          pseudo: 'Système',
          contenu: texteDepart,
          envoyeLe: Date.now(),
          systeme: true,
        });
      }
    });
  });
}
