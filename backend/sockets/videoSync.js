import { prisma } from '../prisma.js';
import { rejoindreSalon } from './presence.js';
import { enregistrerHistoriqueSalon } from './historique.js';

// On stocke l'état de chaque salon en mémoire :
// { [idSalon]: { playlist, videoId, isPlaying, currentTime, updatedAt, finEnCours } }
// La liste de lecture est ordonnée : le premier élément est la vidéo en cours.
const salons = {};

// La première position de la liste de lecture.
// La contrainte SQL impose rang >= 1.
const RANG_VIDEO_COURANTE = 1;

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
      playlist: [],
      videoId: null,
      isPlaying: false,
      currentTime: 0,
      updatedAt: Date.now(),
      finEnCours: false,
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

// Version envoyée aux clients : uniquement les champs utiles.
function playlistPublique(salon) {
  return salon.playlist.map(({ idVideo, url, videoId }) => ({
    idVideo,
    url,
    videoId,
  }));
}

// Supprime l'état en mémoire d'un salon (liste de lecture, position de la vidéo).
export function oublierSalonEnMemoire(roomId) {
  delete salons[roomId];
}

// Supprime le salon de la mémoire s'il n'y a plus personne dedans.
function nettoyerSalonSiVide(io, roomId) {
  const membres = io.sockets.adapter.rooms.get(roomId);
  if (!membres || membres.size === 0) {
    delete salons[roomId];
  }
}

// Seul le créateur du salon peut gérer la liste de lecture.
function estCreateur(socket) {
  return socket.data.salon?.estCreateur === true;
}

// Recharge la liste de lecture depuis la BDD et met à jour l'état en mémoire.
// - demarrer = false : simple chargement (vidéo prête mais en pause) ;
// - demarrer = true : si la vidéo en cours change, la nouvelle démarre.
async function rechargerPlaylistEnMemoire(roomId, salonId, { demarrer = false, io = null } = {}) {
  const videosBdd = await prisma.video.findMany({
    where: { idSalon: salonId },
    orderBy: { rang: 'asc' },
    select: { idVideo: true, url: true },
  });

  const playlist = videosBdd.map((video) => ({
    idVideo: video.idVideo,
    url: video.url,
    videoId: extraireIdYoutube(video.url),
  }));

  const salon = recupererSalon(roomId);
  const ancienneCourante = salon.playlist[0]?.idVideo ?? null;
  const nouvelleCourante = playlist[0] ?? null;
  const changementDeCourante =
    !nouvelleCourante || ancienneCourante !== nouvelleCourante.idVideo;

  salon.playlist = playlist;

  if (!nouvelleCourante) {
    salon.videoId = null;
    salon.isPlaying = false;
    salon.currentTime = 0;
    salon.updatedAt = Date.now();
    return salon;
  }

  salon.videoId = nouvelleCourante.videoId;

  if (changementDeCourante) {
    salon.currentTime = 0;
    salon.isPlaying = demarrer;
    salon.updatedAt = Date.now();
  }

  // Une nouvelle vidéo démarre : on l'ajoute à l'historique des membres
  // connectés qui possèdent un compte.
  if (changementDeCourante && demarrer && io) {
    enregistrerHistoriqueSalon(io, roomId, {
      idVideo: nouvelleCourante.idVideo,
      url: nouvelleCourante.url,
    }).catch((err) => {
      console.error('[historique]', err.message);
    });
  }

  return salon;
}

// Renumérote les vidéos d'un salon de 1 à N, dans leur ordre actuel.
// La contrainte UNIQUE (id_salon, rang) est DEFERRABLE : les doublons
// temporaires sont acceptés jusqu'au COMMIT de la transaction.
async function renumeroterPlaylist(tx, salonId) {
  const videos = await tx.video.findMany({
    where: { idSalon: salonId },
    orderBy: { rang: 'asc' },
    select: { idVideo: true },
  });

  for (let index = 0; index < videos.length; index += 1) {
    await tx.video.update({
      where: { idVideo: videos[index].idVideo },
      data: { rang: index + 1 },
    });
  }
}

// Ajoute une vidéo à la fin de la liste.
// On n'utilise pas prisma.upsert : PostgreSQL refuse INSERT ... ON CONFLICT
// sur la contrainte unique DEFERRABLE de la table video.
async function ajouterVideoEnBdd(salonId, url) {
  for (let tentative = 0; tentative < 3; tentative += 1) {
    const { _max } = await prisma.video.aggregate({
      where: { idSalon: salonId },
      _max: { rang: true },
    });

    const rang = _max.rang === null ? RANG_VIDEO_COURANTE : _max.rang + 1;

    try {
      return await prisma.video.create({
        data: {
          idSalon: salonId,
          url,
          rang,
        },
      });
    } catch (err) {
      // Une autre requête a pris la même position : on recalcule le rang.
      if (err.code !== 'P2002') throw err;
    }
  }

  throw new Error("Impossible de déterminer la position de la vidéo dans la liste.");
}

function diffuserEtatSalon(io, roomId) {
  const salon = salons[roomId];
  if (!salon) return;

  io.to(roomId).emit('playlist:state', playlistPublique(salon));
  io.to(roomId).emit('video:state', calculerEtatSalon(salon));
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

      // Si le salon n'est pas encore en mémoire, on recharge sa liste de lecture.
      if (!salons[idSalon]) {
        try {
          await rechargerPlaylistEnMemoire(idSalon, acces.salonId);
        } catch (err) {
          console.error('Erreur chargement liste de lecture depuis la BDD :', err);
          recupererSalon(idSalon);
        }
      }

      const salon = recupererSalon(idSalon);

      // Rôle de l'utilisateur, liste complète et état de lecture.
      socket.emit('salon:role', { estCreateur: estCreateur(socket) });
      socket.emit('playlist:state', playlistPublique(salon));
      socket.emit('video:state', calculerEtatSalon(salon));
    });

    socket.on('video:request-state', () => {
      const idSalon = socket.data.roomId;
      const salon = salons[idSalon];
      if (!salon) return;

      socket.emit('playlist:state', playlistPublique(salon));
      socket.emit('video:state', calculerEtatSalon(salon));
    });

    // Le créateur ajoute une vidéo à la liste
    socket.on('playlist:add', async (data) => {
      if (!estCreateur(socket)) {
        socket.emit('playlist:error', {
          message: 'Seul le créateur du salon peut gérer la liste de lecture.',
        });
        return;
      }

      const idSalon = socket.data.roomId;
      const salonIdBdd = socket.data.salonIdBdd;
      if (!idSalon || !salonIdBdd) return;

      const urlBrute = data && typeof data.url === 'string' ? data.url.trim() : '';
      if (!extraireIdYoutube(urlBrute)) {
        socket.emit('video:error', {
          message: 'Lien YouTube invalide. Seules les vidéos YouTube sont acceptées.',
        });
        return;
      }

      try {
        await ajouterVideoEnBdd(salonIdBdd, urlBrute);
        await rechargerPlaylistEnMemoire(idSalon, salonIdBdd, { demarrer: true, io });
        diffuserEtatSalon(io, idSalon);
      } catch (err) {
        console.error('Erreur ajout vidéo en BDD :', err);
        socket.emit('playlist:error', {
          message: "Impossible d'ajouter la vidéo à la liste.",
        });
      }
    });

    // Le créateur retire une vidéo de la liste
    socket.on('playlist:remove', async (data) => {
      if (!estCreateur(socket)) {
        socket.emit('playlist:error', {
          message: 'Seul le créateur du salon peut gérer la liste de lecture.',
        });
        return;
      }

      const idSalon = socket.data.roomId;
      const salonIdBdd = socket.data.salonIdBdd;
      if (!idSalon || !salonIdBdd) return;

      const idVideo = Number(data && data.idVideo);
      if (!Number.isInteger(idVideo) || idVideo <= 0) return;

      try {
        await prisma.$transaction(async (tx) => {
          const resultat = await tx.video.deleteMany({
            where: { idVideo, idSalon: salonIdBdd },
          });

          if (resultat.count === 0) {
            throw new Error('Vidéo introuvable dans ce salon.');
          }

          await renumeroterPlaylist(tx, salonIdBdd);
        });

        await rechargerPlaylistEnMemoire(idSalon, salonIdBdd, { demarrer: true, io });
        diffuserEtatSalon(io, idSalon);
      } catch (err) {
        console.error('Erreur suppression vidéo en BDD :', err);
        socket.emit('playlist:error', {
          message: 'Impossible de retirer cette vidéo de la liste.',
        });
      }
    });

    // Le créateur réordonne la liste (ids dans le nouvel ordre)
    socket.on('playlist:reorder', async (data) => {
      if (!estCreateur(socket)) {
        socket.emit('playlist:error', {
          message: 'Seul le créateur du salon peut gérer la liste de lecture.',
        });
        return;
      }

      const idSalon = socket.data.roomId;
      const salonIdBdd = socket.data.salonIdBdd;
      if (!idSalon || !salonIdBdd) return;

      const ids = Array.isArray(data && data.ids)
        ? data.ids.map((id) => Number(id))
        : null;

      if (!ids || ids.some((id) => !Number.isInteger(id) || id <= 0)) {
        socket.emit('playlist:error', {
          message: 'Ordre de lecture invalide.',
        });
        return;
      }

      try {
        const videosBdd = await prisma.video.findMany({
          where: { idSalon: salonIdBdd },
          select: { idVideo: true },
        });

        const idsBdd = new Set(videosBdd.map((video) => video.idVideo));
        const idsUniques = new Set(ids);

        if (
          ids.length !== videosBdd.length ||
          idsUniques.size !== ids.length ||
          ids.some((id) => !idsBdd.has(id))
        ) {
          socket.emit('playlist:error', {
            message: 'Ordre de lecture invalide.',
          });
          return;
        }

        await prisma.$transaction(async (tx) => {
          for (let index = 0; index < ids.length; index += 1) {
            await tx.video.update({
              where: { idVideo: ids[index] },
              data: { rang: index + 1 },
            });
          }
        });

        await rechargerPlaylistEnMemoire(idSalon, salonIdBdd, { demarrer: true, io });
        diffuserEtatSalon(io, idSalon);
      } catch (err) {
        console.error('Erreur réordonnancement de la liste :', err);
        socket.emit('playlist:error', {
          message: 'Impossible de réordonner la liste de lecture.',
        });
      }
    });

    // Une vidéo est terminée : on passe à la suivante.
    socket.on('video:ended', async (data) => {
      const idSalon = socket.data.roomId;
      const salonIdBdd = socket.data.salonIdBdd;
      if (!idSalon || !salonIdBdd) return;

      const salon = salons[idSalon];
      if (!salon || salon.finEnCours || !salon.videoId) return;

      const videoId = data && typeof data.videoId === 'string' ? data.videoId : '';

      // Protection contre les doublons : plusieurs membres peuvent recevoir
      // l'événement de fin en même temps.
      if (videoId !== salon.videoId) return;

      const courante = salon.playlist[0];
      if (!courante) return;

      salon.finEnCours = true;

      try {
        await prisma.$transaction(async (tx) => {
          await tx.video.deleteMany({
            where: { idVideo: courante.idVideo, idSalon: salonIdBdd },
          });

          await renumeroterPlaylist(tx, salonIdBdd);
        });

        await rechargerPlaylistEnMemoire(idSalon, salonIdBdd, { demarrer: true, io });
        diffuserEtatSalon(io, idSalon);
      } catch (err) {
        console.error('Erreur passage à la vidéo suivante :', err);
      } finally {
        salon.finEnCours = false;
      }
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
