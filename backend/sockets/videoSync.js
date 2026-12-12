import { prisma } from '../prisma.js';
import { rejoindreSalon } from './presence.js';

// On stocke l'état de chaque salon en mémoire : { [idSalon]: { videoId, isPlaying, currentTime, updatedAt } }
const salons = {};

// Extrait l'identifiant (11 caractères) d'une vidéo YouTube à partir d'un lien.
// Renvoie null si le lien n'est pas un lien YouTube valide.
export function extraireIdYoutube(lien) {
  if (typeof lien !== 'string') return null;

  const texte = lien.trim();
  if (texte === '') return null;

  let url;
  try {
    url = new URL(texte);
  } catch {
    return null;
  }

  const domaine = url.hostname.toLowerCase();
  let videoId = null;

  // Format court : https://youtu.be/VIDEO_ID
  if (domaine === 'youtu.be' || domaine === 'www.youtu.be') {
    videoId = url.pathname.slice(1).split('/')[0];
  }
  // Format classique : https://www.youtube.com/watch?v=VIDEO_ID (ou /shorts/, /embed/)
  else if (
    domaine === 'youtube.com' ||
    domaine === 'www.youtube.com' ||
    domaine === 'm.youtube.com'
  ) {
    if (url.pathname === '/watch') {
      videoId = url.searchParams.get('v');
    } else if (url.pathname.startsWith('/shorts/') || url.pathname.startsWith('/embed/')) {
      videoId = url.pathname.split('/')[2];
    }
  } else {
    // Ce n'est pas un lien YouTube
    return null;
  }

  // Un identifiant YouTube fait toujours 11 caractères (lettres, chiffres, - ou _)
  const regexId = /^[a-zA-Z0-9_-]{11}$/;
  if (!videoId || !regexId.test(videoId)) {
    return null;
  }

  return videoId;
}

// Crée l'état d'un salon s'il n'existe pas encore, puis le renvoie.
function recupererSalon(roomId) {
  if (!salons[roomId]) {
    salons[roomId] = {
      videoId: null,
      isPlaying: false,
      currentTime: 0,
      updatedAt: Date.now(),
    };
  }
  return salons[roomId];
}

// Calcule la position actuelle de la vidéo en tenant compte du temps écoulé depuis la dernière mise à jour.
function calculerEtatSalon(salon) {
  let tempsActuel = salon.currentTime;

  if (salon.isPlaying) {
    const tempsEcoule = (Date.now() - salon.updatedAt) / 1000;
    tempsActuel = salon.currentTime + tempsEcoule;
  }

  return {
    videoId: salon.videoId,
    isPlaying: salon.isPlaying,
    currentTime: Math.max(0, tempsActuel),
  };
}

// Supprime le salon de la mémoire s'il n'y a plus personne dedans.
function nettoyerSalonSiVide(io, roomId) {
  const membres = io.sockets.adapter.rooms.get(roomId);
  if (!membres || membres.size === 0) {
    delete salons[roomId];
  }
}

export function initVideoSync(io) {
  io.on('connection', (socket) => {
    // Un utilisateur rejoint un salon
    socket.on('room:join', async (data) => {
      const acces = await rejoindreSalon(io, socket, data || {});

      if (!acces.ok) {
        socket.emit('salon:refuse', {
          raison: acces.raison,
          message: acces.erreur,
        });
        return;
      }

      const idSalon = acces.code;
      socket.data.roomId = idSalon;
      socket.data.salonIdBdd = acces.salonId;

      // Si le salon n'est pas encore en mémoire, on recharge la dernière vidéo depuis la BDD
      if (!salons[idSalon]) {
        const salon = recupererSalon(idSalon);
        try {
          const videoBdd = await prisma.video.findUnique({
            where: {
              idSalon_rang: {
                idSalon: acces.salonId,
                rang: 1,
              },
            },
          });

          if (videoBdd) {
            const videoId = extraireIdYoutube(videoBdd.url);
            if (videoId) {
              salon.videoId = videoId;
            }
          }
        } catch (err) {
          console.error('Erreur chargement vidéo depuis la BDD :', err);
        }
      }

      // envoie l'état de la vidéo à la personne qui vient de rejoindre le salon
      const salon = recupererSalon(idSalon);
      socket.emit('video:state', calculerEtatSalon(salon));
    });

    socket.on('video:request-state', () => {
      const idSalon = socket.data.roomId;
      if(!idSalon || !salons[idSalon]) return;
      socket.emit('video:state', calculerEtatSalon(salons[idSalon]));
    });

    // Un utilisateur charge une nouvelle vidéo YouTube
    socket.on('video:change', async (data) => {
      const idSalon = socket.data.roomId;
      const salonIdBdd = socket.data.salonIdBdd;
      if (!idSalon) return;

      const urlBrute = data && typeof data.url === 'string' ? data.url.trim() : '';
      const videoId = extraireIdYoutube(urlBrute);
      if (!videoId) {
        socket.emit('video:error', {
          message: 'Lien YouTube invalide. Seules les vidéos YouTube sont acceptées.',
        });
        return;
      }

      const salon = recupererSalon(idSalon);
      salon.videoId = videoId;
      salon.isPlaying = true;
      salon.currentTime = 0;
      salon.updatedAt = Date.now();

      // Enregistre la vidéo en cours dans la table video (rang 1)
      if (salonIdBdd) {
        try {
          await prisma.video.upsert({
            where: {
              idSalon_rang: {
                idSalon: salonIdBdd,
                rang: 1,
              },
            },
            update: { url: urlBrute },
            create: {
              idSalon: salonIdBdd,
              url: urlBrute,
              rang: 1,
            },
          });
        } catch (err) {
          console.error('Erreur enregistrement vidéo en BDD :', err);
        }
      }

      // envoi de la nouvelle video au salon
      io.to(idSalon).emit('video:state', calculerEtatSalon(salon));
    });

    // Un utilisateur lance la lecture
    socket.on('video:play', (data) => {
      const idSalon = socket.data.roomId;
      const salon = salons[idSalon];
      if (!salon || !salon.videoId) return;
      if (!data || typeof data.currentTime !== 'number' || data.currentTime < 0) return;

      salon.isPlaying = true;
      salon.currentTime = data.currentTime;
      salon.updatedAt = Date.now();

      // donne l'etat actuel aux autre utilisateurs
      socket.to(idSalon).emit('video:state', calculerEtatSalon(salon));
    });

    // Un utilisateur met la vidéo en pause
    socket.on('video:pause', (data) => {
      const idSalon = socket.data.roomId;
      const salon = salons[idSalon];
      if (!salon || !salon.videoId) return;
      if (!data || typeof data.currentTime !== 'number' || data.currentTime < 0) return;

      salon.isPlaying = false;
      salon.currentTime = data.currentTime;
      salon.updatedAt = Date.now();

      socket.to(idSalon).emit('video:state', calculerEtatSalon(salon));
    });

    // Un utilisateur avance ou recule dans la vidéo
    socket.on('video:seek', (data) => {
      const idSalon = socket.data.roomId;
      const salon = salons[idSalon];
      if (!salon || !salon.videoId) return;
      if (!data || typeof data.currentTime !== 'number' || data.currentTime < 0) return;

      salon.currentTime = data.currentTime;
      salon.updatedAt = Date.now();

      socket.to(idSalon).emit('video:state', calculerEtatSalon(salon));
    });

    // Quand un utilisateur ferme la page
    socket.on('disconnect', () => {
      const idSalon = socket.data.roomId;
      if (idSalon) {
        nettoyerSalonSiVide(io, idSalon);
      }
    });
  });
}
