// Génère un pseudo aléatoire pour les invités (personnes sans compte).
export function genererPseudoInvite() {
  const numero = Math.floor(100 + Math.random() * 900);
  return `Invité-${numero}`;
}
