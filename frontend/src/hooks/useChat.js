import { useEffect, useState } from 'react';

export function useChat(socket, roomId) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    function rejoindreChat() {
      socket.emit('chat:join', roomId);
    }

    function onMessage(nouveauMessage) {
      setMessages((precedents) => [...precedents, nouveauMessage]);
    }

    socket.on('connect', rejoindreChat);
    socket.on('chat:message', onMessage);

    if (socket.connected) {
      rejoindreChat();
    }

    return () => {
      socket.off('connect', rejoindreChat);
      socket.off('chat:message', onMessage);
    };
  }, [socket, roomId]);

  function envoyerMessage(texte) {
    socket.emit('chat:send', { contenu: texte });
  }

  return {
    messages,
    envoyerMessage,
  };
}
