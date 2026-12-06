import { useEffect, useState } from 'react';

function recupererPseudoLocal() {
  try {
    const brut = localStorage.getItem('utilisateur');
    if (!brut) return null;
    const utilisateur = JSON.parse(brut);
    return utilisateur && utilisateur.pseudo ? utilisateur.pseudo : null;
  } catch {
    return null;
  }
}

export function useChat(socket, roomId) {
  const [messages, setMessages] = useState([]);
  const [pseudoActuel, setPseudoActuel] = useState(() => recupererPseudoLocal() || '');

  useEffect(() => {
    function rejoindreChat() {
      const pseudo = recupererPseudoLocal();
      socket.emit('chat:join', { roomId, pseudo });
    }

    function onMessage(nouveauMessage) {
      setMessages((precedents) => [...precedents, nouveauMessage]);
    }

    function onPseudo(pseudoAttribue) {
      setPseudoActuel(pseudoAttribue);
    }

    socket.on('connect', rejoindreChat);
    socket.on('chat:message', onMessage);
    socket.on('chat:pseudo', onPseudo);

    if (socket.connected) {
      rejoindreChat();
    }

    return () => {
      socket.off('connect', rejoindreChat);
      socket.off('chat:message', onMessage);
      socket.off('chat:pseudo', onPseudo);
    };
  }, [socket, roomId]);

  function envoyerMessage(texte) {
    socket.emit('chat:send', { contenu: texte });
  }

  return {
    messages,
    pseudoActuel,
    envoyerMessage,
  };
}
