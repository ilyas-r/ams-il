import { useEffect, useState } from 'react';
import { socket } from '../services/socket';
import { extraireIdYoutube } from '../utils/youtube';

// Gère la connexion Socket.io et l'état de la vidéo synchronisée pour un salon.
export function useVideoSync(roomId) {
  const [estConnecte, setEstConnecte] = useState(socket.connected);
  const [etatVideo, setEtatVideo] = useState(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    function onConnect() {
      setEstConnecte(true);
      socket.emit('room:join', roomId);
    }

    function onDisconnect() {
      setEstConnecte(false);
    }

    function onVideoState(nouvelEtat) {
      setErreur('');
      setEtatVideo(nouvelEtat);
    }

    function onVideoError(data) {
      setErreur(data.message || 'Erreur lors du chargement de la vidéo.');
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('video:state', onVideoState);
    socket.on('video:error', onVideoError);

    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('video:state', onVideoState);
      socket.off('video:error', onVideoError);
      socket.disconnect();
    };
  }, [roomId]);

  function chargerVideo(lien) {
    setErreur('');

    if (!extraireIdYoutube(lien)) {
      setErreur('Lien YouTube invalide. Seules les vidéos YouTube sont acceptées.');
      return false;
    }

    socket.emit('video:change', { url: lien });
    return true;
  }

  return {
    socket,
    estConnecte,
    etatVideo,
    erreur,
    chargerVideo,
  };
}
