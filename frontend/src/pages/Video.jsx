import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import YouTubePlayer from '../components/YouTubePlayer';
import { useVideoSync } from '../hooks/useVideoSync';

export default function Video() {
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get('room') || 'salon-test';

  const [lienVideo, setLienVideo] = useState('');
  const { socket, estConnecte, etatVideo, erreur, chargerVideo } = useVideoSync(roomId);

  function handleSubmit(event) {
    event.preventDefault();
    if (chargerVideo(lienVideo)) {
      setLienVideo('');
    }
  }

  return (
    <div className="w3-row-padding w3-margin">
      {/* --- COLONNE VIDÉO --- */}
      <div className="w3-twothird w3-padding-16 home-col">
        <div className="card-dark w3-padding home-card-inner">
          <div className="jw-video-header w3-padding-small">
            <h4 className="jw-video-title">SALON : {roomId}</h4>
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
        </div>
      </div>

      {/* --- COLONNE CHAT --- */}
      <div className="w3-third w3-padding-16 home-col">
        <div className="card-dark w3-padding home-card-inner">
          <div className="w3-margin w3-round-large w3-center">
            <h4>CHAT</h4>
          </div>

          <div className="jw-chatbox">
            <p className="jw-chatbox-text w3-card w3-round w3-padding w3-margin-bottom" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
              <b>Ilyes :</b> la video est trop mais nanananananannanannananannananananananan
            </p>

            <p className="jw-chatbox-text w3-card w3-round w3-padding w3-margin-bottom" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
              <b>Ilyes :</b> la video est trop mais nanananananananananan
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
