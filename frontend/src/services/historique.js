import { requete } from './salons';

// Historique des vidéos regardées par l'utilisateur connecté.
export function monHistorique() {
  return requete('/api/historique');
}
