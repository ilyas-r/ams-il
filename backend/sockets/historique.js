import { prisma } from '../prisma.js';
import { recupererTitreYoutube } from '../utils/youtube.js';

/**
 * Enregistre une vidéo dans l'historique de chaque compte connecté au salon.
 *
 * @param {import('socket.io').Server} io
 * @param {string} roomId code du salon
 * @param {{ idVideo?: number | null, url: string }} video
 * @returns {Promise<number>} nombre d'entrées créées
 */
export async function enregistrerHistoriqueSalon(io, roomId, video) {
  if (!video || typeof video.url !== 'string' || video.url.trim() === '') {
    return 0;
  }

  const sockets = await io.in(roomId).fetchSockets();
  const comptes = new Set();

  for (const distant of sockets) {
    const idCompte = distant.data && distant.data.salon
      ? distant.data.salon.idCompte
      : null;

    if (Number.isInteger(idCompte)) {
      comptes.add(idCompte);
    }
  }

  if (comptes.size === 0) {
    return 0;
  }

  const titre = await recupererTitreYoutube(video.url);
  const watchedAt = new Date();

  const { count } = await prisma.historique.createMany({
    data: [...comptes].map((idCompte) => ({
      idCompte,
      idVideo: Number.isInteger(video.idVideo) ? video.idVideo : null,
      videoUrl: video.url,
      titre,
      watchedAt,
    })),
  });

  return count;
}
