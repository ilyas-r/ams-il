const CLE_SESSION = 'sessionSalon';

// Identifiant de session stable pour un invité : il permet de retrouver
// le même membre si la personne recharge la page ou revient plus tard.
export function obtenirSessionId() {
  let sessionId = localStorage.getItem(CLE_SESSION);

  if (!sessionId) {
    sessionId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    localStorage.setItem(CLE_SESSION, sessionId);
  }

  return sessionId;
}
