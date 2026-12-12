import { useEffect, useState } from 'react';
import { socket } from '../services/socket';
import { obtenirPseudoLocal, obtenirSessionId } from '../services/session';
import { extraireIdYoutube } from '../utils/youtube';
import { useLangue } from '../i18n/useLangue';
import { traduire } from '../i18n/traductions';

// Gère la connexion Socket.io, la liste de lecture et l'état de la vidéo
// synchronisée pour un salon.
export function useVideoSync(roomId) {
  const { t } = useLangue();
  const [estConnecte, setEstConnecte] = useState(socket.connected);
  const [etatVideo, setEtatVideo] = useState(null);
  const [playlist, setPlaylist] = useState([]);
  const [estCreateur, setEstCreateur] = useState(false);
  const [erreur, setErreur] = useState('');
  // 'expulse' ou 'banni' : le créateur a retiré l'utilisateur du salon.
  const [exclusion, setExclusion] = useState(null);

  useEffect(() => {
    const sessionId = obtenirSessionId();

    function onConnect() {
      setEstConnecte(true);
      socket.emit('room:join', {
        roomId,
        sessionId,
        pseudo: obtenirPseudoLocal(),
        token: localStorage.getItem('token') || null,
      });
    }

    function onDisconnect() {
      setEstConnecte(false);
    }

    function onVideoState(nouvelEtat) {
      setErreur('');
      setEtatVideo(nouvelEtat);
    }

    function onPlaylistState(liste) {
      setPlaylist(Array.isArray(liste) ? liste : []);
    }

    function onRole(data) {
      setEstCreateur(Boolean(data && data.estCreateur));
    }

    function onVideoError(data) {
      setErreur(data.message || traduire('video.erreurChargement'));
    }

    function onPlaylistError(data) {
      setErreur(data && data.message ? data.message : traduire('playlist.erreurAction'));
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

    function onSupprime() {
      setExclusion('supprime');
      socket.disconnect();
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('video:state', onVideoState);
    socket.on('playlist:state', onPlaylistState);
    socket.on('salon:role', onRole);
    socket.on('video:error', onVideoError);
    socket.on('playlist:error', onPlaylistError);
    socket.on('salon:refuse', onRefuse);
    socket.on('salon:expulse', onExpulse);
    socket.on('salon:banni', onBanni);
    socket.on('salon:supprime', onSupprime);

    socket.connect();

    // Si le socket était déjà connecté (par exemple lors d'un remontage),
    // l'événement 'connect' ne se déclenchera pas : on rejoint le salon ici.
    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('video:state', onVideoState);
      socket.off('playlist:state', onPlaylistState);
      socket.off('salon:role', onRole);
      socket.off('video:error', onVideoError);
      socket.off('playlist:error', onPlaylistError);
      socket.off('salon:refuse', onRefuse);
      socket.off('salon:expulse', onExpulse);
      socket.off('salon:banni', onBanni);
      socket.off('salon:supprime', onSupprime);
      socket.disconnect();
    };
  }, [roomId]);

  function ajouterVideo(lien) {
    setErreur('');

    if (!extraireIdYoutube(lien)) {
      setErreur(t('video.lienInvalide'));
      return false;
    }

    socket.emit('playlist:add', { url: lien });
    return true;
  }

  function supprimerVideo(idVideo) {
    setErreur('');
    socket.emit('playlist:remove', { idVideo });
  }

  function reordonnerPlaylist(ids) {
    setErreur('');
    socket.emit('playlist:reorder', { ids });
  }

  return {
    socket,
    estConnecte,
    etatVideo,
    playlist,
    estCreateur,
    erreur,
    exclusion,
    ajouterVideo,
    supprimerVideo,
    reordonnerPlaylist,
  };
}
