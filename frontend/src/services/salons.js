import { traduire } from '../i18n/traductions';

const API_URL = import.meta.env.VITE_API_URL || '';

function jeton() {
  return localStorage.getItem('token');
}

async function requete(chemin, options = {}) {
  const entetes = { ...(options.headers || {}) };

  if (options.body) {
    entetes['Content-Type'] = 'application/json';
  }

  const token = jeton();

  if (token) {
    entetes.Authorization = `Bearer ${token}`;
  }

  const reponse = await fetch(`${API_URL}${chemin}`, {
    ...options,
    headers: entetes,
  });

  const data = await reponse.json().catch(() => ({}));

  // Si le jeton expire, on renvoie vers la page de connexion.
  if (reponse.status === 401 && token) {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    window.dispatchEvent(new Event('connexion'));
    window.location.assign('/login');
  }

  if (!reponse.ok) {
    const erreur = new Error(data.erreur || traduire('common.erreurServeur'));
    erreur.status = reponse.status;
    throw erreur;
  }

  return data;
}

export function creerSalon(nom, slots) {
  return requete('/api/salons', {
    method: 'POST',
    body: JSON.stringify({ nom, slots }),
  });
}

export function mesSalons() {
  return requete('/api/salons/mine');
}

export function getSalon(code) {
  return requete(`/api/salons/${encodeURIComponent(code)}`);
}

export function rejoindreSalon(code, { pseudo, sessionId } = {}) {
  return requete(`/api/salons/${encodeURIComponent(code)}/rejoindre`, {
    method: 'POST',
    body: JSON.stringify({ pseudo, sessionId }),
  });
}

export function listerMembres(code, sessionId) {
  const parametre = sessionId
    ? `?sessionId=${encodeURIComponent(sessionId)}`
    : '';

  return requete(
    `/api/salons/${encodeURIComponent(code)}/membres${parametre}`
  );
}

export function expulserMembre(code, idMembre) {
  return requete(
    `/api/salons/${encodeURIComponent(code)}/membres/${idMembre}/expulser`,
    { method: 'POST' }
  );
}

export function bannirMembre(code, idMembre) {
  return requete(
    `/api/salons/${encodeURIComponent(code)}/membres/${idMembre}/bannir`,
    { method: 'POST' }
  );
}

export function debannirMembre(code, idBannissement) {
  return requete(
    `/api/salons/${encodeURIComponent(code)}/bannis/${idBannissement}`,
    { method: 'DELETE' }
  );
}

export function changerStatutSalon(code, status) {
  return requete(`/api/salons/${encodeURIComponent(code)}/statut`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function supprimerSalon(code) {
  return requete(`/api/salons/${encodeURIComponent(code)}`, { method: 'DELETE',});
}
