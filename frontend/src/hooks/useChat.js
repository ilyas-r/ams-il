import { useEffect, useState } from 'react';

const LONGUEUR_MAX_MESSAGE = 500;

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
  const [erreurChat, setErreurChat] = useState('');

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

    function onError(data) {
      setErreurChat(data && data.message ? data.message : "Erreur lors de l'envoi du message");
    }

    socket.on('connect', rejoindreChat);
    socket.on('chat:message', onMessage);
    socket.on('chat:pseudo', onPseudo);
    socket.on('chat:error', onError);

    if (socket.connected) {
      rejoindreChat();
    }

    return () => {
      socket.off('connect', rejoindreChat);
      socket.off('chat:message', onMessage);
      socket.off('chat:pseudo', onPseudo);
      socket.off('chat:error', onError);
    };
  }, [socket, roomId]);

  function envoyerMessage(texte) {
    setErreurChat('');

    const contenu = texte.trim();

    if (contenu.length === 0) {
      setErreurChat('Le message ne peut pas être vide');
      return false;
    }

    if (contenu.length > LONGUEUR_MAX_MESSAGE) {
      setErreurChat(`Le message ne doit pas dépasser ${LONGUEUR_MAX_MESSAGE} caractères`);
      return false;
    }

    socket.emit('chat:send', { contenu });
    return true;
  }

  return {
    messages,
    pseudoActuel,
    erreurChat,
    envoyerMessage,
  };
}
