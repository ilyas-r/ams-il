export function initChat(io) {
  io.on('connection', (socket) => {
    socket.on('chat:join', (roomId) => {
      if (typeof roomId !== 'string' || roomId.trim() === '') return;

      const idSalon = roomId.trim();
      socket.join(idSalon);
      socket.data.chatRoomId = idSalon;
    });

    socket.on('chat:send', (data) => {
      const idSalon = socket.data.chatRoomId;
      if (!idSalon) return;
      if (!data || typeof data.contenu !== 'string') return;

      const message = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        contenu: data.contenu,
      };

      io.to(idSalon).emit('chat:message', message);
    });
  });
}
