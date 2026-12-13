// Règles mécaniques pures (sans Foundry), testables sous Node.
// Elles ne contiennent aucun texte de règles : seulement des bornes et des calculs.
// La classe d'acteur (acteur.mjs) les appelle ; la fiche, les cartes et les macros
// passent toujours par la classe d'acteur.

export const ETOILES_MAX = 5;       // 5 étoiles = prédécédé
export const SANTE_MAX = 4;
export const HISTORIQUE_MAX = 40;   // nombre d'entrées gardées dans le dossier

/** Ordre des accréditations, de la plus basse à la plus haute. */
export const ORDRE_ACCREDITATIONS = ["infrarouge", "rouge", "orange", "jaune", "vert", "bleu", "indigo", "violet", "ultraviolet"];

const entier = v => {
  const n = Math.trunc(Number(v));
  return Number.isFinite(n) ? n : 0;
};
export const borner = (v, min, max) => Math.max(min, Math.min(max, entier(v)));

/** Nouvelle valeur de Réserve (Aplomb) après un changement de delta. */
export function aplombApres(valeur, max, delta) {
  const avant = borner(valeur, 0, max);
  const apres = borner(avant + entier(delta), 0, max);
  return { avant, apres, ecart: apres - avant, epuise: apres === 0 && avant > 0, manque: avant + entier(delta) < 0 };
}

/** Nouvelle valeur d'étoiles après un changement de delta (0 à 5). */
export function etoilesApres(valeur, delta) {
  const avant = borner(valeur, 0, ETOILES_MAX);
  const apres = borner(avant + entier(delta), 0, ETOILES_MAX);
  return { avant, apres, ecart: apres - avant, predecede: apres >= ETOILES_MAX && avant < ETOILES_MAX };
}

/** XP après crédit (positif) ou amende (négatif). Les XP ne descendent pas sous 0. */
export function xpApres(valeur, delta) {
  const avant = Math.max(0, entier(valeur));
  const voulu = avant + entier(delta);
  const apres = Math.max(0, voulu);
  return { avant, apres, ecart: apres - avant, insuffisant: voulu < 0 };
}

/** Accréditation voisine : pas = +1 (promotion) ou −1 (rétrogradation). */
export function accreditationVoisine(cle, pas) {
  const i = ORDRE_ACCREDITATIONS.indexOf(cle);
  const j = (i < 0 ? 1 : i) + Math.sign(entier(pas));
  if (j < 0 || j >= ORDRE_ACCREDITATIONS.length) return null;
  return ORDRE_ACCREDITATIONS[j];
}

/** Sens d'un changement d'accréditation : 1 promotion, −1 rétrogradation, 0 rien. */
export function sensAccreditation(avant, apres) {
  return Math.sign(ORDRE_ACCREDITATIONS.indexOf(apres) - ORDRE_ACCREDITATIONS.indexOf(avant));
}

/** Nom du clone suivant : « Prénom-X-ABC-2 » → « Prénom-X-ABC-3 ». Sinon, nom inchangé. */
export function nomCloneSuivant(nom, numero) {
  if (!nom) return nom;
  const m = /^(.*-)(\d{1,2})$/.exec(nom);
  return m ? `${m[1]}${numero}` : nom;
}

/**
 * Calcule les changements pour passer au clone suivant.
 * @param {object} s  données system de l'acteur
 * @param {object} o  options : sante (remettre au max), aplomb (remettre au max), etoiles (null = garder, sinon valeur)
 * @returns {{ok:boolean, raison?:string, changements?:object, numero?:number}}
 */
export function cloneSuivant(s, o = {}) {
  const actuel = borner(s.clone, 1, 99);
  const max = borner(s.clonesMax, 1, 99);
  if (actuel >= max) return { ok: false, raison: "plusDeClone", numero: actuel };
  const numero = actuel + 1;
  const ch = { "system.clone": numero };
  if (o.sante !== false) ch["system.health.value"] = s.health?.max ?? SANTE_MAX;
  if (o.aplomb !== false) ch["system.moxie.value"] = s.moxie?.max ?? 0;
  if (o.etoiles !== null && o.etoiles !== undefined) ch["system.flag.value"] = borner(o.etoiles, 0, ETOILES_MAX);
  return { ok: true, numero, changements: ch };
}

/** Ajoute une entrée au dossier, en gardant les HISTORIQUE_MAX plus récentes. */
export function ajouterHistorique(liste, entree) {
  const l = Array.isArray(liste) ? [...liste] : [];
  l.push(entree);
  return l.slice(-HISTORIQUE_MAX);
}

/**
 * Compare l'état avant / après d'un Clarificateur et liste les événements à annoncer.
 * avant / apres : { moxie, moxieMax, flag, xp, accreditation, clone }
 */
export function evenements(avant, apres) {
  const ev = [];
  if (apres.clone !== undefined && apres.clone !== avant.clone) {
    ev.push({ type: "clone", avant: avant.clone, apres: apres.clone });
  }
  if (apres.moxie !== undefined && apres.moxie !== avant.moxie) {
    ev.push({ type: "aplomb", avant: avant.moxie, apres: apres.moxie, epuise: apres.moxie === 0 });
  }
  if (apres.flag !== undefined && apres.flag !== avant.flag) {
    ev.push({ type: "etoile", avant: avant.flag, apres: apres.flag, predecede: apres.flag >= ETOILES_MAX && avant.flag < ETOILES_MAX });
  }
  if (apres.xp !== undefined && apres.xp !== avant.xp) {
    ev.push({ type: "xp", avant: avant.xp, apres: apres.xp });
  }
  if (apres.accreditation !== undefined && apres.accreditation !== avant.accreditation) {
    ev.push({ type: "accreditation", avant: avant.accreditation, apres: apres.accreditation, sens: sensAccreditation(avant.accreditation, apres.accreditation) });
  }
  return ev;
}
