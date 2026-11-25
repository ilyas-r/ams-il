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

  if (domaine === 'youtu.be' || domaine === 'www.youtu.be') {
    videoId = url.pathname.slice(1).split('/')[0];
  } else if (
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
    return null;
  }

  const regexId = /^[a-zA-Z0-9_-]{11}$/;
  if (!videoId || !regexId.test(videoId)) {
    return null;
  }

  return videoId;
}
