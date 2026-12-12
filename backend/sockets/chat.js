import { prisma } from '../prisma.js';
import { rejoindreSalon } from './presence.js';

const dernierEnvoiParSocket = {};

const LONGUEUR_MAX_MESSAGE = 500;
const DELAI_ANTISPAM_MS = 3000;
const LIMITE_HISTORIQUE_CHAT = 100;

export function initChat(io) {
  io.on('connection', (socket) => {
    socket.on('chat:join', async (data) => {
      const acces = await rejoindreSalon(io, socket, data || {});

      if (!acces.ok) {
        socket.emit('chat:error', { message: acces.erreur });
        return;
      }

      const idSalon = acces.code;
      const pseudo = acces.pseudo;

      socket.data.chatRoomId = idSalon;
      socket.data.chatSalonId = acces.salonId;
      socket.data.idCompte = acces.idCompte ?? null;
      socket.data.pseudo = pseudo;

      socket.emit('chat:pseudo', pseudo);

      try {
        const messagesBdd = await prisma.message.findMany({
          where: { idSalon: acces.salonId },
          include: { compte: { select: { pseudo: true } } },
          orderBy: { sentAt: 'asc' },
          take: LIMITE_HISTORIQUE_CHAT,
        });

        const historique = messagesBdd.map((msg) => ({
          id: String(msg.idMessage),
          pseudo: msg.compte ? msg.compte.pseudo : 'Invité',
          contenu: msg.contenu,
          envoyeLe: msg.sentAt.getTime(),
        }));

        socket.emit('chat:history', historique);
      } catch (err) {
        console.error('Erreur chargement historique chat :', err);
        socket.emit('chat:history', []);
      }
    });

    socket.on('chat:send', async (data) => {
      const idSalon = socket.data.chatRoomId;
      const salonIdBdd = socket.data.chatSalonId;
      if (!idSalon || !salonIdBdd || !socket.rooms.has(idSalon)) return;

      const texteBrut = data && typeof data.contenu === 'string' ? data.contenu : '';
      const contenu = texteBrut.trim();

      if (contenu.length === 0) {
        socket.emit('chat:error', { message: 'Le message ne peut pas être vide' });
        return;
      }

      if (contenu.length > LONGUEUR_MAX_MESSAGE) {
        socket.emit('chat:error', {
          message: `Le message ne doit pas dépasser ${LONGUEUR_MAX_MESSAGE} caractères`,
        });
        return;
      }

      const maintenant = Date.now();
      const dernierEnvoi = dernierEnvoiParSocket[socket.id] || 0;
      const tempsEcoule = maintenant - dernierEnvoi;

      if (tempsEcoule < DELAI_ANTISPAM_MS) {
        const secondesRestantes = Math.ceil((DELAI_ANTISPAM_MS - tempsEcoule) / 1000);
        socket.emit('chat:error', {
          message: `Anti-spam : veuillez patienter ${secondesRestantes} s avant d'envoyer un autre message`,
        });
        return;
      }

      dernierEnvoiParSocket[socket.id] = maintenant;

      try {
        const msgBdd = await prisma.message.create({
          data: {
            idSalon: salonIdBdd,
            idCompte: socket.data.idCompte ?? null,
            contenu,
          },
        });

        const message = {
          id: String(msgBdd.idMessage),
          pseudo: socket.data.pseudo,
          contenu: msgBdd.contenu,
          envoyeLe: msgBdd.sentAt.getTime(),
        };

        io.to(idSalon).emit('chat:message', message);
      } catch (err) {
        console.error('Erreur enregistrement message chat :', err);
        socket.emit('chat:error', {
          message: "Impossible d'enregistrer le message.",
        });
      }
    });

    socket.on('disconnect', () => {
      delete dernierEnvoiParSocket[socket.id];
    });
  });
}
