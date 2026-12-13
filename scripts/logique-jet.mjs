// Logique pure du jet (sans Foundry), testable sous Node.
// NODE = attribut + compétence + objet + modificateur − blessures − saut d'initiative.
// On lance |NODE| dés normaux + le dé de l'Ordinateur. Réussite sur 5 ou 6.
// NODE négatif : bilan = réussites − échecs. Le dé de l'Ordinateur compte comme les autres
// et attire l'attention de l'Ordinateur quand il atteint le seuil (6 − étoiles, mini 2).

export function calculerNode({ attribut = 0, competence = 0, objet = 0, modificateur = 0, blessures = 0, initiative = 0 }) {
  return attribut + competence + objet + modificateur - blessures - initiative;
}

export function formule(node) {
  const n = Math.abs(node);
  return n > 0 ? `${n}d6 + 1d6` : "1d6";
}

/**
 * @param {number} node
 * @param {number[]} normaux  faces des dés normaux
 * @param {number} ordi       face du dé de l'Ordinateur
 * @param {number} seuil      seuil d'attention (2 à 6)
 */
export function evaluer(node, normaux, ordi, seuil, retournes = []) {
  // retournes : indices des dés retournés (réussite ↔ échec) ; l'attention de l'Ordinateur ne change pas
  const nb = {};
  for (const i of retournes ?? []) nb[i] = (nb[i] ?? 0) + 1;
  const des = [...normaux.map(v => ({ v, ordi: false })), { v: ordi, ordi: true }]
    .map((d, i) => { const ok0 = d.v >= 5; const ret = (nb[i] ?? 0) % 2 === 1; return { ...d, i, ok: ret ? !ok0 : ok0, retourne: ret }; });
  const reussites = des.filter(d => d.ok).length;
  const echecs = des.length - reussites;
  const bilan = node < 0 ? reussites - echecs : reussites;
  return { des, reussites, echecs, bilan, attention: ordi >= seuil, negatif: node < 0 };
}

/** Verdict face à une difficulté (0 = non annoncée). */
export function verdict(bilan, difficulte) {
  if (!difficulte) return null;
  return bilan >= difficulte ? "reussi" : "echec";
}
