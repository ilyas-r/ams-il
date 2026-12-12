import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ChatBox from '../components/ChatBox';
import PanneauMembres from '../components/PanneauMembres';
import PartageSalon from '../components/PartageSalon';
import YouTubePlayer from '../components/YouTubePlayer';
import ListeLecture from '../components/ListeLecture';
import { useNotifications } from '../hooks/useNotifications';
import { useVideoSync } from '../hooks/useVideoSync';
import { getSalon } from '../services/salons';
import { useLangue } from '../i18n/useLangue';

export default function Video() {
  const [searchParams] = useSearchParams();
  const roomId = (searchParams.get('room') || 'salon-test').toUpperCase();
  const { t } = useLangue();

  const [lienVideo, setLienVideo] = useState('');
  const [salon, setSalon] = useState(null);
  const {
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
  } = useVideoSync(roomId);
  const { notifications } = useNotifications(socket);

  useEffect(() => {
    let annule = false;

    getSalon(roomId)
      .then((data) => {
        if (!annule) setSalon(data.salon);
      })
      .catch(() => {
        if (!annule) setSalon(null);
      });

    return () => {
      annule = true;
    };
  }, [roomId]);

  function handleSubmit(event) {
    event.preventDefault();
    if (ajouterVideo(lienVideo)) {
      setLienVideo('');
    }
  }

  if (exclusion) {
    const messages = {
      banni: {
        titre: t('video.banniTitre'),
        texte: t('video.banniTexte'),
      },
      supprime: {
        titre: t('video.supprimeTitre'),
        texte: t('video.supprimeTexte'),
      },
      expulse: {
        titre: t('video.expulseTitre'),
        texte: t('video.expulseTexte'),
      },
    };

    const message = messages[exclusion] || messages.expulse;

    return (
      <div className="w3-container w3-padding-64 salon-page">
        <div className="card-dark w3-padding-32 w3-round w3-center">
          <h2>{message.titre}</h2>

          <p className="salon-erreur">{message.texte}</p>

          <Link to="/" className="w3-button w3-round btn-blaze">
            {t('common.retourAccueil')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w3-row-padding w3-margin">
      {/*Notifications*/}
      {notifications.length > 0 && (
        <div className="jw-notifs-container">
          {notifications.map((notif) => (
            <div key={notif.id} className="jw-notif-toast">
              {notif.texte}
            </div>
          ))}
        </div>
      )}
      {/* --- COLONNE VIDÉO --- */}
      <div className="w3-twothird w3-padding-16 home-col">
        <div className="card-dark w3-padding home-card-inner">
          <div className="jw-video-header w3-padding-small">
            <h4 className="jw-video-title">
              {t('video.salon', { nom: salon ? salon.nom : roomId })}
            </h4>
            <span className={`jw-status-badge ${estConnecte ? 'jw-status-online' : 'jw-status-offline'}`}>
              {estConnecte ? t('video.synchronise') : t('video.deconnecte')}
            </span>
          </div>

          {estCreateur ? (
            <form onSubmit={handleSubmit} className="jw-url-form w3-margin-top w3-margin-bottom">
              <input
                className="w3-input jw-url-input"
                type="text"
                value={lienVideo}
                onChange={(e) => setLienVideo(e.target.value)}
                placeholder={t('video.lienPlaceholder')}
              />
              <button type="submit" className="w3-button w3-round btn-blaze" disabled={!estConnecte}>
                {t('playlist.ajouter')}
              </button>
            </form>
          ) : (
            <p className="jw-playlist-note w3-margin-top w3-margin-bottom">
              {t('playlist.seulCreateur')}
            </p>
          )}

          {erreur && <p className="jw-error-text">{erreur}</p>}

          <div className="jw-video w3-card w3-round-medium">
            <YouTubePlayer socket={socket} etatVideo={etatVideo} />
          </div>

          <ListeLecture
            playlist={playlist}
            estCreateur={estCreateur}
            onSupprimer={supprimerVideo}
            onReordonner={reordonnerPlaylist}
          />

          <PartageSalon roomId={roomId} />
        </div>
      </div>

      {/* --- COLONNE CHAT --- */}
      <div className="w3-third w3-padding-16 home-col">
        <div className="card-dark w3-padding home-card-inner">
          <ChatBox socket={socket} roomId={roomId} estConnecte={estConnecte} />

          <div className="moderation-bloc">
            <PanneauMembres code={roomId} actifSocket />
          </div>
        </div>
      </div>
    </div>
  );
}
