// Banque de textes de l'Ordinateur : bulletins, salles de débriefing, corrections, félicitations
// et modèles de notes privées. Le système livre une courte banque originale ; le MJ peut remplacer
// chaque liste par la sienne (bouton « Modifier la liste » des macros), enregistrée dans le monde.
// Une ligne = un texte. Corrections et félicitations : effet après « | », par ex. « … | -10 xp, +1 étoile ».
import { ID, loc, fmt, esc, lireFormulaire } from "./commun.mjs";

/** Listes livrées avec le système (textes originaux, sans aucun contenu de livre). */
export const BANQUE_DEFAUT = {
  "bulletin.decret": [
    "Les escaliers montent désormais le matin et descendent le soir. Les citoyens bloqués à mi-hauteur à midi attendront patiemment le soir.",
    "La file d'attente devient obligatoire, même quand il n'y a rien à attendre. Elle forme le caractère.",
    "Tout éternuement doit être déclaré en trois exemplaires. Le troisième exemplaire sert de mouchoir.",
    "Les couloirs se parcourent dorénavant dans le sens des aiguilles d'une montre. Les citoyens sans montre suivront le citoyen de devant.",
  ],
  "bulletin.avis": [
    "Recherché : un citoyen qui fredonnait un air non répertorié dans le couloir 12. Si un air vous trotte dans la tête, signalez-vous.",
    "Recherché : l'auteur anonyme de la suggestion « moins de formulaires ». La suggestion a été classée. L'auteur ne l'est pas encore.",
    "Recherché : un citoyen ayant posé une question. Nature de la question : inconnue. Gravité : certaine.",
    "Un individu a été aperçu en train de ne pas sourire. Signalement : un visage. Comparez avec le vôtre.",
  ],
  "bulletin.alerte": [
    "Le niveau d'enthousiasme du secteur est passé sous le seuil réglementaire. Applaudissez maintenant. Plus fort. Merci.",
    "Une panne d'éclairage imprévue est prévue dans les prochaines minutes. Restez où vous êtes, surtout si vous n'y êtes pas.",
    "Un objet non identifié a été identifié : il s'agit d'un objet non identifié. Éloignez-vous calmement, en courant.",
    "Exercice de vigilance : les portes du secteur s'ouvriront et se fermeront au hasard. Tout citoyen coincé aura brillamment participé.",
  ],
  "bulletin.bonheur": [
    "Le bonheur moyen du secteur a progressé de trois points ce cycle. Les citoyens qui ne l'ont pas remarqué sont priés de le remarquer.",
    "Le concours du plus large sourire a été remporté par un citoyen qui sourit encore. Le jury ne parvient pas à l'arrêter.",
    "Excellente nouvelle : aucun accident n'a été signalé aujourd'hui. Le service des signalements est fermé pour travaux.",
    "Le menu de la cantine a été amélioré : il porte désormais un nom plus joyeux. Le contenu reste fidèle à lui-même.",
  ],
  "bulletin.rappel": [
    "L'Ordinateur est votre ami. Un ami qui sait tout de vous. Ne le décevez pas.",
    "Douter est une étape. L'étape suivante est le formulaire de rétractation.",
    "Vos coéquipiers veillent sur vous. Veillez sur eux en retour, et notez tout.",
    "Le temps libre n'existe pas. Il n'existe que du temps pas encore affecté.",
  ],
  decor: [
    "Une salle de réunion dont toutes les chaises sont vissées face au mur.",
    "Une ancienne laverie : l'officier vous interroge par-dessus le ronronnement d'une machine qui tourne à vide.",
    "Un couloir. Rien qu'un couloir. La salle prévue est « en cours de réservation ».",
    "Une salle de sport où l'officier fait ses étirements pendant tout l'entretien.",
    "Une salle d'archives où chaque réponse est aussitôt rangée dans un tiroir qui ne ferme pas.",
    "Une cabine d'ascenseur en panne ; l'officier est assis sur une caisse de formulaires.",
    "Une salle blanche immaculée. Interdiction de toucher le sol. Personne ne dit comment faire.",
    "Une scène éclairée devant un public de mannequins qui applaudissent sur commande.",
  ],
  correction: [
    "Recopier le règlement intérieur à la main, recto verso, sans rature. Il fait trois cents pages. | -10 xp",
    "Amende pour usure anormale du matériel confié. | -50 xp",
    "Stage d'enthousiasme : douze heures d'hymnes joyeux, debout. | -1 réserve",
    "Inscription au tableau d'honneur inversé du secteur. | +1 étoile",
    "Affectation au nettoyage des conduits d'aération. De l'intérieur. | -25 xp",
    "Port obligatoire d'un brassard « EN OBSERVATION » pendant un cycle. | +1 étoile",
    "Rédaction du rapport de mission de toute l'équipe, signatures comprises.",
    "Désigné volontaire pour le prochain essai de matériel.",
    "Entretien de motivation avec un officier très, très patient. Plusieurs fois. | -10 xp, -1 réserve",
    "Retenue sur ration jusqu'à nouvel ordre. | -20 xp",
  ],
  felicitation: [
    "Une poignée de main officielle, photographiée sous trois angles. | +25 xp",
    "Un badge « Citoyen exemplaire du jour », valable jusqu'à ce soir. | +10 xp",
    "Le droit de passer en premier à la cantine. Une fois. | +1 réserve",
    "Une étoile effacée de son dossier « par erreur administrative ». | -1 étoile",
    "Son nom cité au bulletin du soir, presque correctement orthographié. | +25 xp",
    "Une médaille en plastique qui ne fond presque pas. | +50 xp",
    "Le privilège de choisir qui portera le matériel défectueux la prochaine fois.",
    "Dispense de la prochaine corvée. | +1 réserve",
  ],
  "note.cercle": [
    "Tu as remarqué que {X} prend des notes chaque fois que tu parles.",
    "{X} a changé de place pour mieux te voir. Tu en es presque sûr.",
    "Tu as vu {X} faire un signe de tête vers une caméra, juste après t'avoir regardé.",
    "Quand tu t'es retourné, {X} a fait semblant de lacer une chaussure qui n'a pas de lacets.",
  ],
  "note.societe": [
    "Ton réseau a les yeux sur toi. Reste discret et attends notre signal.",
    "Nous comptons sur toi. Ne nous oblige pas à compter sans toi.",
    "Un membre de la cause est dans ton équipe. Tu ne sauras pas qui. Lui sait qui tu es.",
  ],
  "note.rumeur": [
    "Il paraît que {Y} a demandé une copie de ton dossier. Simple curiosité, sans doute.",
    "On raconte que {Y} a prononcé ton nom devant un terminal. À voix basse.",
    "{Y} aurait parié que tu ne reviendrais pas de cette mission.",
  ],
  "note.ordi": [
    "Citoyen, vous êtes mon préféré aujourd'hui. Ne le dites à personne. Surveillez {Y}.",
    "Je vous observe avec une bienveillance toute particulière. Vous devriez vous en réjouir.",
    "Votre dossier est parfait. C'est précisément ce qui m'inquiète.",
  ],
};

export const CATEGORIES = Object.keys(BANQUE_DEFAUT);

/** Garde les listes connues, une ligne non vide par texte (pur, testable). */
export function nettoyerBanque(b) {
  const out = {};
  for (const cat of CATEGORIES) {
    const l = b?.[cat];
    if (!Array.isArray(l)) continue;
    const propre = l.map(x => String(x ?? "").replace(/\s+/g, " ").trim()).filter(Boolean);
    if (propre.length) out[cat] = propre;
  }
  // Version facultative (fichier perso) : une version plus récente remplace la banque du monde
  if (Number(b?.version) > 0) out.version = Number(b.version);
  return out;
}

export function enregistrerBanque() {
  game.settings.register(ID, "banque", { scope: "world", config: false, type: Object, default: {} });
}

/** Lignes d'une liste : celles du MJ si elles existent, sinon celles du système. */
export function lignes(cat) {
  let perso = {};
  try { perso = nettoyerBanque(game.settings.get(ID, "banque")); } catch { /* avant init */ }
  return perso[cat] ?? BANQUE_DEFAUT[cat] ?? [];
}

/* ---- Effets « | +25 xp, -1 réserve, +1 étoile » ---- */

const sansAccent = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Mots reconnus pour chaque jauge : noms neutres + noms des Libellés du jeu. */
function motsEffets(champs = {}) {
  return {
    xp: ["xp", champs.xp],
    reserve: ["reserve", champs.moxie],
    etoiles: ["etoile", "etoiles", champs.flag],
  };
}

/** Sépare le texte, l'effet et l'éventuel enregistrement d'une ligne (pur, testable). */
export function lireLigne(ligne, champs) {
  const [texte, ...suite] = String(ligne ?? "").split("|");
  // « son: dossier/fichier.mp3 » : enregistrement joué à la place de la voix du navigateur
  const son = suite.map(x => /^\s*son\s*[:=]\s*(\S.*?)\s*$/i.exec(x)?.[1]).find(Boolean) ?? null;
  const effet = suite.filter(x => !/^\s*son\s*[:=]/i.test(x)).join(",");
  const e = { xp: 0, reserve: 0, etoiles: 0 };
  const mots = Object.entries(motsEffets(champs)).map(([k, l]) => [k, l.filter(Boolean).map(sansAccent)]);
  for (const morceau of effet.split(",")) {
    const m = /^\s*([+\-−]?\s*\d+)\s*(.+?)\s*$/.exec(morceau);
    if (!m) continue;
    const n = Number(m[1].replace(/[\s]/g, "").replace("−", "-"));
    const mot = sansAccent(m[2]);
    const cle = mots.find(([, l]) => l.some(x => x === mot || (x.length > 2 && mot.startsWith(x))))?.[0];
    if (cle && Number.isFinite(n)) e[cle] += n;
  }
  return { texte: texte.trim(), effet: e, son };
}

/** « +25 XP, −1 Réserve » avec les noms des Libellés du jeu (pur, testable). */
export function texteEffet(e, champs = {}) {
  const signe = n => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);
  return [["xp", champs.xp ?? "XP"], ["reserve", champs.moxie ?? "Réserve"], ["etoiles", champs.flag ?? "Étoiles"]]
    .filter(([k]) => e?.[k]).map(([k, nom]) => `${signe(e[k])} ${nom}`).join(", ");
}

/** Début d'un texte pour un menu : « Les escaliers montent désormais… » (pur, testable). */
export function apercu(s, n = 60) {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : `${t.slice(0, n).replace(/\s+\S*$/, "").replace(/[\s.,;:!?]+$/, "")}…`;
}

/* ---- Fenêtre « Modifier la liste » ---- */

/** Ouvre l'éditeur d'une liste ; renvoie true si elle a changé. */
export async function modifierListe(cat) {
  if (!game.user.isGM) { ui.notifications.warn(loc("PORD.Outils.MJSeul")); return false; }
  const actuel = lignes(cat).join("\n");
  const avecEffet = cat === "correction" || cat === "felicitation";
  const res = await foundry.applications.api.DialogV2.wait({
    window: { title: fmt("PORD.Banque.Titre", { liste: loc(`PORD.Banque.Cat.${cat}`) }), icon: "fa-solid fa-pen-to-square" },
    classes: ["pord", "pord-dialogue-mini", "pord-outil"], position: { width: 640 },
    content: `<div class="pord-mini-form">
      <p class="pord-aide">${loc("PORD.Banque.Aide")}${avecEffet ? ` ${loc("PORD.Banque.AideEffet")}` : ""}${cat.startsWith("note.") ? ` ${loc("PORD.Banque.AideNote")}` : ""}</p>
      <textarea name="liste" rows="14" class="pord-banque-liste">${esc(actuel)}</textarea></div>`,
    rejectClose: false,
    buttons: [
      { action: "ok", label: "PORD.Libelles.Enregistrer", icon: "fa-solid fa-check", default: true, callback: (e, b) => ({ liste: lireFormulaire(b.form).liste }) },
      { action: "origine", label: "PORD.Banque.Origine", icon: "fa-solid fa-rotate-left", callback: () => ({ origine: true }) },
      { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    ],
  });
  if (!res || typeof res !== "object") return false;
  const banque = nettoyerBanque(game.settings.get(ID, "banque"));
  if (res.origine) delete banque[cat];
  else {
    const l = nettoyerBanque({ [cat]: String(res.liste ?? "").split("\n") })[cat];
    if (l) banque[cat] = l; else delete banque[cat];
  }
  await game.settings.set(ID, "banque", banque);
  ui.notifications.info(loc("PORD.Banque.Enregistree"));
  return true;
}

/* ---- Navigation dans une liste : ◀ menu ▶, compteur « 3 / 7 », 🎲 au hasard ---- */

export const NAV_HTML = () => `<div class="pord-outil-nav">
  <button type="button" data-nav="prec" title="${loc("PORD.Banque.Precedent")}"><i class="fa-solid fa-caret-left"></i></button>
  <select name="choix" title="${loc("PORD.Banque.Choisir")}"></select>
  <button type="button" data-nav="suiv" title="${loc("PORD.Banque.Suivant")}"><i class="fa-solid fa-caret-right"></i></button>
  <span class="pord-outil-compteur" data-nav="compteur"></span>
  <button type="button" data-nav="hasard" title="${loc("PORD.Banque.HasardAide")}"><i class="fa-solid fa-dice"></i> ${loc("PORD.Banque.Hasard")}</button>
  <button type="button" data-nav="modifier" title="${loc("PORD.Banque.ModifierAide")}"><i class="fa-solid fa-pen-to-square"></i></button></div>`;

/** Textes récemment joués par ce MJ (évités par le tirage au hasard). */
const vus = () => game.user.getFlag(ID, "vus") ?? {};

export async function noterVu(cat, i, garder = 8) {
  const tout = foundry.utils.deepClone(vus());
  tout[cat] = [i, ...(tout[cat] ?? []).filter(x => x !== i)].slice(0, garder);
  await game.user.setFlag(ID, "vus", tout);
}

/** Tire un index au hasard en évitant les derniers joués (pur, testable). */
export function tirage(ids, dejaVus = [], hasard = Math.random) {
  const frais = ids.filter(i => !dejaVus.includes(i));
  const l = frais.length ? frais : ids;
  return l[Math.floor(hasard() * l.length)];
}

/**
 * Branche NAV_HTML dans une fenêtre.
 * textes() → [[cat, index, libellé]] ; afficher(cat, index) remplit la fenêtre ; aModifier() → liste ouverte par ✏️.
 * Renvoie recharger(), à appeler quand la liste affichée change.
 */
export function brancherNavigation(el, { textes, afficher, aModifier }) {
  const sel = el.querySelector("[name=choix]"), cpt = el.querySelector("[data-nav=compteur]");
  let liste = [];
  const montrer = p => {
    if (!liste.length) { sel.innerHTML = ""; cpt.textContent = "0 / 0"; return; }
    sel.value = String(p);
    cpt.textContent = `${p + 1} / ${liste.length}`;
    afficher(liste[p][0], liste[p][1]);
  };
  const auHasard = () => {
    if (!liste.length) return montrer(0);
    const positions = liste.map((_, p) => p);
    const dejaVus = positions.filter(p => (vus()[liste[p][0]] ?? []).includes(liste[p][1]));
    montrer(tirage(positions, dejaVus));
  };
  const pas = d => montrer((Number(sel.value) + d + liste.length) % liste.length);
  const recharger = () => {
    liste = textes();
    sel.innerHTML = liste.map(([, , lib], p) => `<option value="${p}">${p + 1}. ${esc(lib)}</option>`).join("");
    auHasard();
  };
  el.querySelector("[data-nav=prec]").addEventListener("click", () => pas(-1));
  el.querySelector("[data-nav=suiv]").addEventListener("click", () => pas(1));
  el.querySelector("[data-nav=hasard]").addEventListener("click", auHasard);
  el.querySelector("[data-nav=modifier]").addEventListener("click", async () => {
    if (await modifierListe(aModifier())) recharger();
  });
  sel.addEventListener("change", () => montrer(Number(sel.value)));
  return recharger;
}
