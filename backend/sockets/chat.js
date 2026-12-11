import { rejoindreSalon } from './presence.js';

const messagesParSalon = {};
const dernierEnvoiParSocket = {};

const LONGUEUR_MAX_MESSAGE = 500;
const DELAI_ANTISPAM_MS = 3000;

function genererPseudoInvite() {
  const numero = Math.floor(100 + Math.random() * 900);
  return `Invité-${numero}`;
}

function nettoyerChatSiVide(io, idSalon) {
  const membres = io.sockets.adapter.rooms.get(idSalon);
  if (!membres || membres.size === 0) {
    delete messagesParSalon[idSalon];
  }
}

export function initChat(io) {
  io.on('connection', (socket) => {
    socket.on('chat:join', async (data) => {
      const donnees = typeof data === 'string'
        ? { roomId: data }
        : (data || {});

      const acces = await rejoindreSalon(io, socket, donnees);

      if (!acces.ok) {
        socket.emit('chat:error', { message: acces.erreur });
        return;
      }

      const idSalon = acces.code;
      const pseudo = acces.pseudo || genererPseudoInvite();

      socket.data.chatRoomId = idSalon;
      socket.data.pseudo = pseudo;

      if (!messagesParSalon[idSalon]) {
        messagesParSalon[idSalon] = [];
      }

      socket.emit('chat:pseudo', pseudo);
      socket.emit('chat:history', messagesParSalon[idSalon]);
    });

    socket.on('chat:send', (data) => {
      const idSalon = socket.data.chatRoomId;
      if (!idSalon || !socket.rooms.has(idSalon)) return;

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

      if (!messagesParSalon[idSalon]) {
        messagesParSalon[idSalon] = [];
      }

      const message = {
        id: `${maintenant}-${Math.random().toString(36).slice(2, 8)}`,
        pseudo: socket.data.pseudo || genererPseudoInvite(),
        contenu: contenu,
        envoyeLe: maintenant,
      };

      messagesParSalon[idSalon].push(message);

      io.to(idSalon).emit('chat:message', message);
    });

    socket.on('disconnect', () => {
      delete dernierEnvoiParSocket[socket.id];

      const idSalon = socket.data.chatRoomId;
      if (idSalon) {
        nettoyerChatSiVide(io, idSalon);
      }
    });
  });
}
