import { useEffect, useState } from 'react';
import { socket } from '../services/socket';
import { obtenirSessionId } from '../services/session';
import { extraireIdYoutube } from '../utils/youtube';
import { useLangue } from '../i18n/useLangue';
import { traduire } from '../i18n/traductions';

// Gère la connexion Socket.io et l'état de la vidéo synchronisée pour un salon.
export function useVideoSync(roomId) {
  const { t } = useLangue();
  const [estConnecte, setEstConnecte] = useState(socket.connected);
  const [etatVideo, setEtatVideo] = useState(null);
  const [erreur, setErreur] = useState('');
  // 'expulse' ou 'banni' : le créateur a retiré l'utilisateur du salon.
  const [exclusion, setExclusion] = useState(null);

  useEffect(() => {
    const sessionId = obtenirSessionId();

    function onConnect() {
      setEstConnecte(true);
      socket.emit('room:join', { roomId, sessionId });
    }

    function onDisconnect() {
      setEstConnecte(false);
    }

    function onVideoState(nouvelEtat) {
      setErreur('');
      setEtatVideo(nouvelEtat);
    }

    function onVideoError(data) {
      setErreur(data.message || traduire('video.erreurChargement'));
    }

    function onRefuse(data) {
      setErreur((data && data.message) || traduire('video.erreurEntrer'));
    }

    function onExpulse() {
      setExclusion('expulse');
      socket.disconnect();
    }

    function onBanni() {
      setExclusion('banni');
      socket.disconnect();
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('video:state', onVideoState);
    socket.on('video:error', onVideoError);
    socket.on('salon:refuse', onRefuse);
    socket.on('salon:expulse', onExpulse);
    socket.on('salon:banni', onBanni);

    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('video:state', onVideoState);
      socket.off('video:error', onVideoError);
      socket.off('salon:refuse', onRefuse);
      socket.off('salon:expulse', onExpulse);
      socket.off('salon:banni', onBanni);
      socket.disconnect();
    };
  }, [roomId]);

  function chargerVideo(lien) {
    setErreur('');

    if (!extraireIdYoutube(lien)) {
      setErreur(t('video.lienInvalide'));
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
    exclusion,
    chargerVideo,
  };
}
