// Constantes et petites fonctions partagées.
export const ID = "paranoia-ordinateur";
export const CHEMIN = `systems/${ID}`;
export const OEIL = `${CHEMIN}/images/oeil.webp`;
export const DING = `${CHEMIN}/sounds/ding.ogg`;

// Niveaux d'accréditation : couleurs génériques (clé interne → libellé, couleur, lettre de nom)
export const ACCREDITATIONS = {
  infrarouge: { label: "Infrarouge", couleur: "#2a2a2e", texte: "#d9d9d9", fonce: "#2a2a2e", vif: "#a3a3ae", lettres: [] },
  rouge: { label: "Rouge", couleur: "#e0262e", texte: "#fff", fonce: "#a3101a", vif: "#e0262e", lettres: ["R"] },
  orange: { label: "Orange", couleur: "#f28c1e", texte: "#111", fonce: "#9a4a00", vif: "#f28c1e", lettres: ["O"] },
  jaune: { label: "Jaune", couleur: "#f2d21e", texte: "#111", fonce: "#7a6400", vif: "#f2d21e", lettres: ["Y", "J"] },
  vert: { label: "Vert", couleur: "#46c37a", texte: "#111", fonce: "#1d6b3e", vif: "#46c37a", lettres: ["G"] },
  bleu: { label: "Bleu", couleur: "#3a86e8", texte: "#fff", fonce: "#1b55a6", vif: "#5a9cf0", lettres: ["B"] },
  indigo: { label: "Indigo", couleur: "#5b3fd6", texte: "#fff", fonce: "#3d27a0", vif: "#8b75f0", lettres: ["I"] },
  violet: { label: "Violet", couleur: "#a03fd6", texte: "#fff", fonce: "#74239e", vif: "#c07ae8", lettres: [] },
  ultraviolet: { label: "Ultraviolet", couleur: "#ecebff", texte: "#111", fonce: "#5b4fb0", vif: "#d8d4ff", lettres: ["U"] },
};

/** Devine l'accréditation à partir d'un nom de clone « Prénom-X-SEC-n ». */
export function accreditationDuNom(nom) {
  const m = /^[^-]+-([A-Za-z])-/.exec(nom ?? "");
  if (!m) return null;
  const l = m[1].toUpperCase();
  return Object.entries(ACCREDITATIONS).find(([, a]) => a.lettres.includes(l))?.[0] ?? null;
}

/** Numéro de clone en fin de nom « …-2 ». */
export function cloneDuNom(nom) {
  const m = /-(\d)$/.exec(nom ?? "");
  return m ? Number(m[1]) : null;
}

/** Seuil du dé de l'Ordinateur selon les étoiles : 0 → 6, 1 → 5, … 4 et plus → 2. */
export function seuilOeil(etoiles) {
  const e = Math.max(0, Math.min(4, Number(etoiles) || 0));
  return 6 - e;
}

export function texteSeuil(seuil) {
  return seuil >= 6
    ? game.i18n.localize("PORD.Seuil.Six")
    : game.i18n.format("PORD.Seuil.Plage", { min: seuil });
}

export const borne = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));

/* ---- Petits outils partagés ---- */
export const loc = k => game.i18n.localize(k);
export const fmt = (k, d) => game.i18n.format(k, d);
// Texte brut pour les zones de saisie : retire les balises HTML (<p>, <br>…) venues d'un import ou d'un collage.
export function texteBrut(s) {
  const t = String(s ?? "");
  if (!/<\/?[a-z][^>]*>/i.test(t)) return t;
  const d = document.createElement("div");
  d.innerHTML = t.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h[1-6])>/gi, "\n");
  return d.textContent.replace(/\n{3,}/g, "\n\n").trim();
}
export const esc = s => foundry.utils.escapeHTML?.(String(s ?? "")) ?? String(s ?? "");
/** Valeurs d'un formulaire (DialogV2, ApplicationV2). */
export const lireFormulaire = form => new foundry.applications.ux.FormDataExtended(form).object;

/** Empreinte courte d'un texte (djb2, base 36) : macro modifiée à la main, titres du PDF. */
export function empreinte(txt) {
  let h = 5381;
  const s = String(txt ?? "");
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
