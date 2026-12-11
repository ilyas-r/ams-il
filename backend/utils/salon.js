import { randomInt } from 'node:crypto';

export const NOM_SALON_MIN = 4;
export const NOM_SALON_MAX = 32;
export const CODE_SALON_LONGUEUR = 8;

// Alphabet sans caractères ambigus (I, O, 0, 1) pour éviter les confusions
// quand un membre recopie un code d'invitation à la main.
const ALPHABET_CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Lettres (accents compris), chiffres, espaces et ponctuation simple.
// Interdit notamment < > / \ " ` et les caractères de contrôle.
const REGEX_NOM = /^[\p{L}\p{N} _'’\-!?.]+$/u;
const REGEX_CONTIENT_LETTRE_OU_CHIFFRE = /[\p{L}\p{N}]/u;

/**
 * Valide et nettoie le nom d'un salon.
 * @param {unknown} nom
 * @returns {{ valide: true, nom: string } | { valide: false, erreur: string }}
 */
export function validerNomSalon(nom) {
  if (typeof nom !== 'string') {
    return {
      valide: false,
      erreur: 'Le nom du salon est obligatoire.',
    };
  }

  // On retire les espaces en trop au début, à la fin et entre les mots.
  const nomNettoye = nom.trim().replace(/\s+/g, ' ');

  if (nomNettoye.length < NOM_SALON_MIN || nomNettoye.length > NOM_SALON_MAX) {
    return {
      valide: false,
      erreur: `Le nom du salon doit faire entre ${NOM_SALON_MIN} et ${NOM_SALON_MAX} caractères.`,
    };
  }

  if (!REGEX_NOM.test(nomNettoye)) {
    return {
      valide: false,
      erreur: 'Le nom du salon contient des caractères interdits.',
    };
  }

  if (!REGEX_CONTIENT_LETTRE_OU_CHIFFRE.test(nomNettoye)) {
    return {
      valide: false,
      erreur: 'Le nom du salon doit contenir au moins une lettre ou un chiffre.',
    };
  }

  return { valide: true, nom: nomNettoye };
}

/**
 * Génère un code d'invitation aléatoire de CODE_SALON_LONGUEUR caractères.
 * @returns {string}
 */
export function genererCodeSalon() {
  let code = '';

  for (let i = 0; i < CODE_SALON_LONGUEUR; i += 1) {
    code += ALPHABET_CODE[randomInt(ALPHABET_CODE.length)];
  }

  return code;
}

export const PSEUDO_MEMBRE_MIN = 1;
export const PSEUDO_MEMBRE_MAX = 16;

const REGEX_PSEUDO = /^[\p{L}\p{N} _'’\-!?.]+$/u;
const REGEX_SESSION_ID = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * Valide et nettoie le pseudo d'un membre invité (sans compte).
 * @param {unknown} pseudo
 * @returns {{ valide: true, pseudo: string } | { valide: false, erreur: string }}
 */
export function validerPseudoMembre(pseudo) {
  if (typeof pseudo !== 'string') {
    return {
      valide: false,
      erreur: 'Le pseudo est obligatoire pour rejoindre en invité.',
    };
  }

  const pseudoNettoye = pseudo.trim().replace(/\s+/g, ' ');

  if (
    pseudoNettoye.length < PSEUDO_MEMBRE_MIN ||
    pseudoNettoye.length > PSEUDO_MEMBRE_MAX
  ) {
    return {
      valide: false,
      erreur: `Le pseudo doit faire entre ${PSEUDO_MEMBRE_MIN} et ${PSEUDO_MEMBRE_MAX} caractères.`,
    };
  }

  if (!REGEX_PSEUDO.test(pseudoNettoye)) {
    return {
      valide: false,
      erreur: 'Le pseudo contient des caractères interdits.',
    };
  }

  return { valide: true, pseudo: pseudoNettoye };
}

/**
 * Vérifie le format d'un identifiant de session de membre.
 * @param {unknown} sessionId
 * @returns {boolean}
 */
export function estSessionValide(sessionId) {
  return typeof sessionId === 'string' && REGEX_SESSION_ID.test(sessionId);
}

/**
 * Transforme un salon Prisma (ou une ligne SQL) en objet JSON pour l'API.
 * @param {object} salon
 * @returns {object}
 */
export function formaterSalon(salon) {
  return {
    id_salon: salon.idSalon ?? salon.id_salon,
    nom: salon.nom,
    code: salon.code,
    status: salon.status,
    created_at: salon.createdAt ?? salon.created_at,
  };
}
