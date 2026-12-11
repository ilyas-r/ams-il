import { useEffect, useRef, useState } from 'react';
import { obtenirSessionId } from '../services/session';
import { useLangue } from '../i18n/useLangue';
import { traduire } from '../i18n/traductions';

const LONGUEUR_MAX_MESSAGE = 500;
const DELAI_ANTISPAM_MS = 3000;

function recupererPseudoLocal() {
  try {
    const brut = localStorage.getItem('utilisateur');
    if (brut) {
      const utilisateur = JSON.parse(brut);
      if (utilisateur && utilisateur.pseudo) return utilisateur.pseudo;
    }
  } catch {
    // On retombe sur le pseudo d'invité ci-dessous.
  }

  return localStorage.getItem('pseudoInvite');
}

export function useChat(socket, roomId) {
  const { t } = useLangue();
  const [messages, setMessages] = useState([]);
  const [pseudoActuel, setPseudoActuel] = useState(() => recupererPseudoLocal() || '');
  const [erreurChat, setErreurChat] = useState('');
  const dernierEnvoiRef = useRef(0);

  useEffect(() => {
    const sessionId = obtenirSessionId();

    function rejoindreChat() {
      socket.emit('chat:join', { roomId, sessionId });
    }

    function onHistory(listeMessages) {
      setMessages(listeMessages);
    }

    function onMessage(nouveauMessage) {
      setMessages((precedents) => [...precedents, nouveauMessage]);
    }

    function onPseudo(pseudoAttribue) {
      setPseudoActuel(pseudoAttribue);
    }

    function onError(data) {
      setErreurChat(data && data.message ? data.message : traduire('chat.erreurEnvoi'));
    }

    socket.on('connect', rejoindreChat);
    socket.on('chat:history', onHistory);
    socket.on('chat:message', onMessage);
    socket.on('chat:pseudo', onPseudo);
    socket.on('chat:error', onError);

    if (socket.connected) {
      rejoindreChat();
    }

    return () => {
      socket.off('connect', rejoindreChat);
      socket.off('chat:history', onHistory);
      socket.off('chat:message', onMessage);
      socket.off('chat:pseudo', onPseudo);
      socket.off('chat:error', onError);
    };
  }, [socket, roomId]);

  function envoyerMessage(texte) {
    setErreurChat('');

    const contenu = texte.trim();

    if (contenu.length === 0) {
      setErreurChat(t('chat.erreurVide'));
      return false;
    }

    if (contenu.length > LONGUEUR_MAX_MESSAGE) {
      setErreurChat(t('chat.erreurLong', { max: LONGUEUR_MAX_MESSAGE }));
      return false;
    }

    const maintenant = Date.now();
    const tempsEcoule = maintenant - dernierEnvoiRef.current;
    if (tempsEcoule < DELAI_ANTISPAM_MS) {
      const secondesRestantes = Math.ceil((DELAI_ANTISPAM_MS - tempsEcoule) / 1000);
      setErreurChat(t('chat.erreurAntispam', { secondes: secondesRestantes }));
      return false;
    }

    dernierEnvoiRef.current = maintenant;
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
