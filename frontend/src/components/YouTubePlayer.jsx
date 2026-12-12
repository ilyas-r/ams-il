import { useEffect, useRef } from 'react';
import { useLangue } from '../i18n/useLangue';

const MAX_DELAI = 2;
const VERIF_TIME_MS = 5000;


// Charge le script officiel de l'API YouTube une seule fois, puis appelle le callback.
function chargerApiYoutube(onPret) {
  if (window.YT && window.YT.Player) {
    onPret();
    return;
  }

  window.onYouTubeIframeAPIReady = () => {
    onPret();
  };

  const scriptExiste = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
  if (!scriptExiste) {
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(script);
  }
}

export default function YouTubePlayer({ socket, etatVideo }) {
  const { t } = useLangue();
  const conteneurRef = useRef(null);
  const lecteurRef = useRef(null);
  const lecteurPretRef = useRef(false);
  const videoActuelleRef = useRef(null);
  const etatVideoRef = useRef(etatVideo);

  // ignore les evemenement quand le serveur communique pour eviter une boucle
  const ignoreSynchroRef = useRef(false);
  const timerSynchroRef = useRef(null);

  function bloquerEnvoiTemporairement() {
    ignoreSynchroRef.current = true;
    clearTimeout(timerSynchroRef.current);
    timerSynchroRef.current = setTimeout(() => {
      ignoreSynchroRef.current = false;
    }, 700);
  }

  // Création du lecteur YouTube au montage du composant
  useEffect(() => {
    let annule = false;

    chargerApiYoutube(() => {
      if (annule || !conteneurRef.current) return;

      // creation d'une div dédiée pour l4API de  YouTube
      conteneurRef.current.innerHTML = '';
      const divLecteur = document.createElement('div');
      conteneurRef.current.appendChild(divLecteur);

      const lecteur = new window.YT.Player(divLecteur, {
        width: '100%',
        height: '100%',
        playerVars: {
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: () => {
            if (annule) return;
            lecteurPretRef.current = true;

            // Si une vidéo était déjà en cours dans le salon avant que le lecteur soit prêt, on la charge
            const etat = etatVideoRef.current;
            if (etat && etat.videoId) {
              bloquerEnvoiTemporairement();
              videoActuelleRef.current = etat.videoId;
              if (etat.isPlaying) {
                lecteur.loadVideoById({ videoId: etat.videoId, startSeconds: etat.currentTime });
              } else {
                lecteur.cueVideoById({ videoId: etat.videoId, startSeconds: etat.currentTime });
              }
            }
          },
          onStateChange: (event) => {
            const estFin = event.data === window.YT.PlayerState.ENDED;

            // Si le changement vient d'une synchro reçue du serveur, on ne
            // renvoie rien. La fin de vidéo est l'exception : elle peut arriver
            // pendant la courte fenêtre d'ignorance et doit toujours être
            // signalée pour déclencher la vidéo suivante.
            if (ignoreSynchroRef.current && !estFin) return;

            const tempsActuel = lecteur.getCurrentTime();

            if (event.data === window.YT.PlayerState.PLAYING) {
              socket.emit('video:play', { currentTime: tempsActuel });
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              socket.emit('video:pause', { currentTime: tempsActuel });
            } else if (estFin) {
              const videoId = videoActuelleRef.current;
              if (videoId) {
                socket.emit('video:ended', { videoId });
              }
            }
          },
        },
      });

      lecteurRef.current = lecteur;
    });

    return () => {
      annule = true;
      lecteurPretRef.current = false;
      videoActuelleRef.current = null;
      clearTimeout(timerSynchroRef.current);
      if (lecteurRef.current) {
        lecteurRef.current.destroy();
        lecteurRef.current = null;
      }
    };
  }, [socket]);

  // synchro video (chaque nouvel état reçu du serveur, on synchronise le lecteur)
  useEffect(() => {
    etatVideoRef.current = etatVideo;

    const lecteur = lecteurRef.current;
    if (!lecteur || !lecteurPretRef.current) return;

    // Liste vide ou lecture arrêtée : on stoppe le lecteur.
    if (!etatVideo || !etatVideo.videoId) {
      if (videoActuelleRef.current) {
        videoActuelleRef.current = null;
        bloquerEnvoiTemporairement();
        lecteur.stopVideo();
      }
      return;
    }

    bloquerEnvoiTemporairement();

    // nouvelle vidéo
    if (videoActuelleRef.current !== etatVideo.videoId) {
      videoActuelleRef.current = etatVideo.videoId;
      if (etatVideo.isPlaying) {
        lecteur.loadVideoById({ videoId: etatVideo.videoId, startSeconds: etatVideo.currentTime });
      } else {
        lecteur.cueVideoById({ videoId: etatVideo.videoId, startSeconds: etatVideo.currentTime });
      }
      return;
    }

    // on gere les retards sur la lecture video
    const tempsActuel = lecteur.getCurrentTime();
    const decalage = Math.abs(tempsActuel - etatVideo.currentTime);

    if(decalage > MAX_DELAI) {
      lecteur.seekTo(etatVideo.currentTime, true);
    }

    // on recale la position et l'état lecture/pause
    const etatLecteur = lecteur.getPlayerState();
    if (etatVideo.isPlaying && etatLecteur !== window.YT.PlayerState.PLAYING) {
      lecteur.playVideo();
    } else if (!etatVideo.isPlaying && etatLecteur === window.YT.PlayerState.PLAYING) {
      lecteur.pauseVideo();
    }
  }, [etatVideo]);

  // toutes les 5 secondes on demande l'etat du serveur pour s'il le faut mettre a jour la video
  useEffect(() => {
    const interval = setInterval(() => {
      if(socket.connected && videoActuelleRef.current) {
        socket.emit('video:request-state');
      }
    }, VERIF_TIME_MS);
    return () => clearInterval(interval);
  }, [socket]);

  // Raccourcis clavier : Espace (pause/reprise), Flèche gauche (-5s), Flèche droite (+5s)
  useEffect(() => {
    function gererTouche(event) {
      // On ignore les raccourcis si l'utilisateur écrit dans le chat
      const balise = event.target.tagName;
      if (balise === 'INPUT' || balise === 'TEXTAREA' || balise === 'SELECT') return;

      const lecteur = lecteurRef.current;
      if (!lecteur || !lecteurPretRef.current || !videoActuelleRef.current) return;

      if (event.code === 'Space') {
        event.preventDefault();
        const tempsActuel = lecteur.getCurrentTime();
        bloquerEnvoiTemporairement();

        if (lecteur.getPlayerState() === window.YT.PlayerState.PLAYING) {
          lecteur.pauseVideo();
          socket.emit('video:pause', { currentTime: tempsActuel });
        } else {
          lecteur.playVideo();
          socket.emit('video:play', { currentTime: tempsActuel });
        }
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        const duree = lecteur.getDuration();
        let nouveauTemps = lecteur.getCurrentTime() + 5;
        if (duree > 0 && nouveauTemps > duree) {
          nouveauTemps = duree;
        }

        bloquerEnvoiTemporairement();
        lecteur.seekTo(nouveauTemps, true);
        socket.emit('video:seek', { currentTime: nouveauTemps });
      } else if (event.code === 'ArrowLeft') {
        event.preventDefault();
        const nouveauTemps = Math.max(0, lecteur.getCurrentTime() - 5);

        bloquerEnvoiTemporairement();
        lecteur.seekTo(nouveauTemps, true);
        socket.emit('video:seek', { currentTime: nouveauTemps });
      }
    }

    window.addEventListener('keydown', gererTouche);
    return () => window.removeEventListener('keydown', gererTouche);
  }, [socket]);

  const aUneVideo = Boolean(etatVideo && etatVideo.videoId);

  return (
    <div className="jw-player-wrapper">
      <div className="jw-player-aspect">
        <div ref={conteneurRef} className="jw-player-mount" />
        {!aUneVideo && (
          <div className="jw-player-placeholder">
            <p>{t('player.placeholder')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
