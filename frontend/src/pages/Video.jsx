import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ChatBox from '../components/ChatBox';
import PanneauMembres from '../components/PanneauMembres';
import PartageSalon from '../components/PartageSalon';
import YouTubePlayer from '../components/YouTubePlayer';
import { useNotifications } from '../hooks/useNotifications';
import { useVideoSync } from '../hooks/useVideoSync';
import { getSalon } from '../services/salons';

export default function Video() {
  const [searchParams] = useSearchParams();
  const roomId = (searchParams.get('room') || 'salon-test').toUpperCase();

  const [lienVideo, setLienVideo] = useState('');
  const [salon, setSalon] = useState(null);
  const { socket, estConnecte, etatVideo, erreur, exclusion, chargerVideo } =
    useVideoSync(roomId);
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
    if (chargerVideo(lienVideo)) {
      setLienVideo('');
    }
  }

  if (exclusion) {
    return (
      <div className="w3-container w3-padding-64 salon-page">
        <div className="card-dark w3-padding-32 w3-round w3-center">
          <h2>
            {exclusion === 'banni'
              ? 'TU AS ÉTÉ BANNI'
              : 'TU AS ÉTÉ EXPULSÉ'}
          </h2>

          <p className="salon-erreur">
            {exclusion === 'banni'
              ? "Le créateur de ce salon t'a banni. Tu ne peux plus le rejoindre."
              : "Le créateur de ce salon t'a expulsé. Tu peux le rejoindre à nouveau si l'accès est ouvert."}
          </p>

          <Link to="/" className="w3-button w3-round btn-blaze">
            Retour à l'accueil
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
              SALON : {salon ? salon.nom : roomId}
            </h4>
            <span className={`jw-status-badge ${estConnecte ? 'jw-status-online' : 'jw-status-offline'}`}>
              {estConnecte ? 'Synchronisé' : 'Déconnecté'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="jw-url-form w3-margin-top w3-margin-bottom">
            <input
              className="w3-input jw-url-input"
              type="text"
              value={lienVideo}
              onChange={(e) => setLienVideo(e.target.value)}
              placeholder="Collez un lien YouTube (ex: https://www.youtube.com/watch?v=...)"
            />
            <button type="submit" className="w3-button w3-round btn-blaze" disabled={!estConnecte}>
              Charger
            </button>
          </form>

          {erreur && <p className="jw-error-text">{erreur}</p>}

          <div className="jw-video w3-card w3-round-medium">
            <YouTubePlayer socket={socket} etatVideo={etatVideo} />
          </div>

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
