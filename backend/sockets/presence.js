import { prisma } from '../prisma.js';
import { estSessionValide } from '../utils/salon.js';

// Présence en mémoire : { [codeSalon]: Map<sessionId, Set<socketId>> }
const enLigneParSalon = new Map();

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
  return [...registreSalon(code).keys()];
}

function diffuserPresence(io, code) {
  io.to(code).emit('salon:presence', {
    roomId: code,
    enLigne: listerSessionsEnLigne(code),
  });
}

/**
 * Valide l'accès d'un socket à un salon, puis le fait rejoindre.
 * Idempotent : un socket déjà membre du salon n'est pas revérifié.
 *
 * @param {import('socket.io').Server} io
 * @param {import('socket.io').Socket} socket
 * @param {{ roomId?: unknown, sessionId?: unknown }} data
 * @returns {Promise<
 *   { ok: true, code: string, salonId: number, membreId: number, pseudo: string, sessionId: string }
 *   | { ok: false, raison: 'invalide' | 'inconnu' | 'ferme' | 'non_membre' | 'banni', erreur: string }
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

  const membre = await prisma.membreSalon.findUnique({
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

    return {
      ok: false,
      raison: 'non_membre',
      erreur: "Rejoins le salon avant d'entrer.",
    };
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

  await prisma.membreSalon
    .update({
      where: { idMembre: membre.idMembre },
      data: { socketId: socket.id },
    })
    .catch(() => {});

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

  ajouterEnLigne(code, sessionId, socket.id);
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

export function initPresence(io) {
  io.on('connection', (socket) => {
    socket.on('disconnect', () => {
      const salon = socket.data.salon;

      if (!salon) return;

      retirerEnLigne(salon.code, salon.sessionId, socket.id);

      prisma.membreSalon
        .updateMany({
          where: { socketId: socket.id },
          data: { socketId: null },
        })
        .catch(() => {});

      diffuserPresence(io, salon.code);

      if (!listerSessionsEnLigne(salon.code).includes(salon.sessionId)) {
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
