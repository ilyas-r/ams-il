const DELAI_MAX_MS = 3000;
const LONGUEUR_MAX_TITRE = 200;

/**
 * Récupère le titre d'une vidéo YouTube via l'endpoint public oEmbed.
 * Renvoie null si le titre est indisponible (pas de réseau, vidéo privée…).
 * @param {string} url
 * @returns {Promise<string | null>}
 */
export async function recupererTitreYoutube(url) {
  if (typeof url !== 'string' || url.trim() === '') return null;

  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), DELAI_MAX_MS);

  try {
    const adresse =
      'https://www.youtube.com/oembed?format=json&url=' +
      encodeURIComponent(url.trim());

    const reponse = await fetch(adresse, { signal: controleur.signal });

    if (!reponse.ok) return null;

    const donnees = await reponse.json();

    if (typeof donnees.title !== 'string' || donnees.title.trim() === '') {
      return null;
    }

    return donnees.title.trim().slice(0, LONGUEUR_MAX_TITRE);

  } catch {
    return null;

  } finally {
    clearTimeout(minuteur);
  }
}
