const LONGUEUR_MAX_MESSAGE = 500;

function genererPseudoInvite() {
  const numero = Math.floor(100 + Math.random() * 900);
  return `Invité-${numero}`;
}

function validerPseudo(pseudo) {
  if (typeof pseudo !== 'string') {
    return genererPseudoInvite();
  }

  const propre = pseudo.trim();
  if (propre.length < 1 || propre.length > 16) {
    return genererPseudoInvite();
  }

  return propre;
}

export function initChat(io) {
  io.on('connection', (socket) => {
    socket.on('chat:join', (data) => {
      const roomId = data ? data.roomId : '';
      if (typeof roomId !== 'string' || roomId.trim() === '') return;

      const idSalon = roomId.trim();
      const pseudo = validerPseudo(data ? data.pseudo : null);

      socket.join(idSalon);
      socket.data.chatRoomId = idSalon;
      socket.data.pseudo = pseudo;

      socket.emit('chat:pseudo', pseudo);
    });

    socket.on('chat:send', (data) => {
      const idSalon = socket.data.chatRoomId;
      if (!idSalon) return;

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
      const message = {
        id: `${maintenant}-${Math.random().toString(36).slice(2, 8)}`,
        pseudo: socket.data.pseudo || genererPseudoInvite(),
        contenu: contenu,
        envoyeLe: maintenant,
      };

      io.to(idSalon).emit('chat:message', message);
    });
  });
}
