// Briques communes des fenêtres d'outils du MJ (macros du compendium « Macros de l'Ordinateur ») :
// listes de Clarificateurs et de joueurs à cocher, fenêtre standard, choix de la voix,
// application des gains et pertes à une fiche.
import { loc, esc, lireFormulaire } from "./commun.mjs";

const { DialogV2 } = foundry.applications.api;

export const L = () => game.system.api.libelles();
/** Signature « L'Ordinateur » dans le tchat. */
export const ORDI = () => ({ alias: loc("PORD.Evt.Ordinateur") });
/** Identifiants des MJ (toujours destinataires des messages privés). */
export const idsMJ = () => game.users.filter(u => u.isGM).map(u => u.id);

/** Clarificateurs du monde, triés par nom. */
export const clarificateurs = () => game.actors.filter(a => a.type === "clarificateur").sort((a, b) => a.name.localeCompare(b.name));

/** Joueurs (non MJ) propriétaires d'un acteur. */
export const proprietaires = acteur => game.users.filter(u => !u.isGM && acteur.testUserPermission(u, "OWNER"));

/** Clarificateurs des jetons sélectionnés. */
export function selection() {
  const ids = new Set((canvas?.tokens?.controlled ?? []).map(t => t.actor?.id).filter(Boolean));
  return clarificateurs().filter(a => ids.has(a.id));
}

export function mjSeul() {
  if (game.user.isGM) return true;
  ui.notifications.warn(loc("PORD.Outils.MJSeul"));
  return false;
}

/** Cases à cocher des Clarificateurs (ceux de `cochees` cochés). */
export function casesClarificateurs(cochees, { joueur = false } = {}) {
  const liste = clarificateurs();
  if (!liste.length) return `<p class="pord-aide">${loc("PORD.Outils.AucunClarificateur")}</p>`;
  const sel = new Set(cochees.map(a => a.id));
  const qui = a => {
    if (!joueur) return "";
    const p = proprietaires(a);
    return ` <small>(${p.length ? esc(p.map(u => u.name).join(", ")) : loc("PORD.Outils.SansJoueur")})</small>`;
  };
  return `<div class="pord-outil-cibles">${liste.map(a => `
    <label class="pord-outil-cible"><input type="checkbox" name="cible.${a.id}" ${sel.has(a.id) ? "checked" : ""}>
      <img src="${esc(a.img)}" alt=""><span>${esc(a.name)}${qui(a)}</span></label>`).join("")}</div>`;
}

export const ciblesDe = res => clarificateurs().filter(a => res[`cible.${a.id}`]);

/** Cases à cocher des joueurs. */
export function casesJoueurs(nom = "joueur") {
  const liste = game.users.filter(u => !u.isGM);
  if (!liste.length) return `<p class="pord-aide">${loc("PORD.Outils.AucunJoueur")}</p>`;
  return `<div class="pord-outil-cibles">${liste.map(u => `
    <label class="pord-outil-cible"><input type="checkbox" name="${nom}.${u.id}">
      <span class="pord-outil-pastille" style="background:${esc(u.color?.css ?? u.color ?? "#888")}"></span>
      <span>${esc(u.name)}${u.character ? ` <small>(${esc(u.character.name)})</small>` : ""}</span></label>`).join("")}</div>`;
}
export const joueursDe = (res, nom = "joueur") => game.users.filter(u => !u.isGM && res[`${nom}.${u.id}`]);

/** Menu « Voix » : lu à voix haute, carillon seul, silencieux. */
export function choixVoix(defaut = "voix") {
  const o = v => `<option value="${v}" ${v === defaut ? "selected" : ""}>${loc(`PORD.Outils.Lecture.${v}`)}</option>`;
  return `<label class="pord-bloc"><span>${loc("PORD.Outils.LectureTitre")}</span>
    <select name="voix">${o("voix")}${o("carillon")}${o("silence")}</select></label>`;
}

/** Choix « Pour qui » : toute la table / moi seul (aperçu), ou avec « en privé » (POUR_PRIVE). */
export const POUR_SIMPLE = [["tous", "PORD.Outils.PourTous"], ["moi", "PORD.Outils.PourMoiApercu"]];
export const POUR_PRIVE = [["tous", "PORD.Outils.PourTous"], ["prive", "PORD.Corrections.PourPrive"], ["moi", "PORD.Outils.PourMoiApercu"]];
export const choixPour = (options = POUR_SIMPLE, defaut = "tous") => `<div class="pord-bloc"><span>${loc("PORD.Outils.Pour")}</span>
  <div class="pord-outil-ligne">${options.map(([v, cle]) => `<label class="pord-outil-radio"><input type="radio" name="pour" value="${v}" ${v === defaut ? "checked" : ""}> ${loc(cle)}</label>`).join("")}</div></div>`;

/** Drapeaux d'un message pour la voix (lue chez chaque destinataire par voix.mjs). */
export const drapeauxVoix = (choix, texte) => ({ texte: String(texte ?? "").trim(), voix: choix === "voix", carillon: choix !== "silence" });

/** Fenêtre standard d'outil : renvoie les valeurs du formulaire, ou null si annulée.
 *  `boutons` : boutons supplémentaires { action, label, icon } ; leur action est rendue dans `_action`.
 *  `annuler: false` retire le bouton Annuler (fenêtre qui agit à chaque clic, avec un seul bouton Fermer). */
export async function fenetre({ titre, icone, content, ok, largeur = 460, render, boutons = [], annuler = true }) {
  const lire = action => (e, b) => ({ ...lireFormulaire(b.form), _action: action });
  return DialogV2.wait({
    window: { title: titre, icon: icone },
    classes: ["pord", "pord-dialogue-mini", "pord-outil"],
    position: { width: largeur },
    content: `<div class="pord-mini-form">${content}</div>`,
    rejectClose: false,
    render,
    buttons: [
      { action: "ok", label: ok, icon: "fa-solid fa-check", default: true, callback: lire("ok") },
      ...boutons.map(b => ({ ...b, callback: lire(b.action) })),
      ...(annuler ? [{ action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" }] : []),
    ],
  }).then(r => (r && typeof r === "object" ? r : null));
}

/** Élément HTML d'une fenêtre, quelle que soit la forme passée par Foundry au rendu. */
export const elementDe = dialog => dialog?.element ?? dialog;

/** Applique des gains et pertes { xp, reserve, etoiles, sante } à un Clarificateur.
 *  La classe d'acteur borne les valeurs, vérifie les droits et publie l'annonce (sans son si `muet`). */
export async function appliquerEffets(acteur, d, raison = "", { muet = false } = {}) {
  const s = acteur.system, ch = {};
  if (d.xp) ch["system.xp"] = Math.max(0, s.xp + d.xp);
  if (d.reserve) ch["system.moxie.value"] = s.moxie.value + d.reserve;
  if (d.etoiles) ch["system.flag.value"] = s.flag.value + d.etoiles;
  if (d.sante) ch["system.health.value"] = s.health.value + d.sante;
  if (!Object.keys(ch).length) return false;
  await acteur.update(ch, { pord: { raison, muet } });
  return true;
}
