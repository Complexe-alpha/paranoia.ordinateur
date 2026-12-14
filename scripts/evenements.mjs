// Annonces de l'Ordinateur dans le tchat (Réserve, étoiles, XP, accréditation, clones)
// et boutons d'action sur les cartes (jets et annonces).
import { ID, CHEMIN, ACCREDITATIONS, loc, fmt } from "./commun.mjs";
import { ETOILES_MAX } from "./regles.mjs";
import { evenementSonore, sonPour, jouer } from "./sons.mjs";
import { evaluer } from "./logique-jet.mjs";

const signe = n => (n > 0 ? `+${n}` : `${n}`.replace("-", "−"));

/** Texte court d'un événement, pour le dossier de surveillance. */
export function texteEvenement(e, L, raison = "") {
  const champs = L?.champs ?? {};
  let t;
  switch (e.type) {
    case "aplomb": t = `${champs.moxie ?? "Réserve"} ${e.avant} → ${e.apres}`; break;
    case "etoile": t = `${champs.flag ?? "Étoiles"} ${e.avant} → ${e.apres}${L?.drapeau?.[e.apres] ? ` (${L.drapeau[e.apres]})` : ""}`; break;
    case "xp": t = `${champs.xp ?? "XP"} ${signe(e.apres - e.avant)} (${e.avant} → ${e.apres})`; break;
    case "accreditation": t = `${ACCREDITATIONS[e.avant]?.label ?? e.avant} → ${ACCREDITATIONS[e.apres]?.label ?? e.apres}`; break;
    case "clone": t = `Clone ${e.avant} → ${e.apres}`; break;
    default: t = e.type;
  }
  return raison ? `${t} · ${raison}` : t;
}

/** Prépare une ligne de carte pour un événement. */
function ligne(e, actor, L) {
  const s = actor.system;
  const champs = L.champs;
  const d = { type: e.type, avant: e.avant, apres: e.apres };
  switch (e.type) {
    case "aplomb": {
      const n = e.apres - e.avant;
      Object.assign(d, {
        icone: "fa-solid fa-circle-half-stroke", titre: `${champs.moxie} ${signe(n)}`, valeur: `${e.apres}/${s.moxie.max}`,
        detail: `${e.avant} → ${e.apres}`, baisse: n < 0,
        pastilles: Array.from({ length: s.moxie.max }, (_, i) => ({ plein: i < e.apres, perdu: i >= e.apres && i < e.avant })),
      });
      break;
    }
    case "etoile": {
      const n = e.apres - e.avant;
      Object.assign(d, {
        icone: "fa-solid fa-star", titre: `${champs.flag} ${signe(n)}`, valeur: `${e.apres}/${ETOILES_MAX}`,
        detail: [L.drapeau[e.apres], fmt("PORD.Seuil.Plage", { min: Math.max(2, 6 - Math.min(4, e.apres)) })].filter(Boolean).join(" · "),
        baisse: n > 0,
        etoiles: Array.from({ length: ETOILES_MAX }, (_, i) => ({ active: i < e.apres, nouvelle: i >= e.avant && i < e.apres })),
      });
      if (e.apres < 1) d.detail = [L.drapeau[e.apres], loc("PORD.Seuil.Six")].filter(Boolean).join(" · ");
      break;
    }
    case "xp": {
      const n = e.apres - e.avant;
      Object.assign(d, { icone: "fa-solid fa-coins", titre: `${signe(n)} ${champs.xp}`, valeur: e.apres, detail: `${e.avant} → ${e.apres}`, baisse: n < 0 });
      break;
    }
    case "accreditation": {
      const promo = e.sens > 0;
      Object.assign(d, {
        icone: promo ? "fa-solid fa-angles-up" : "fa-solid fa-angles-down",
        titre: loc(promo ? "PORD.Evt.Promotion" : "PORD.Evt.Retrogradation"), baisse: !promo,
        accAvant: ACCREDITATIONS[e.avant], accApres: ACCREDITATIONS[e.apres],
      });
      break;
    }
    case "clone": {
      Object.assign(d, {
        icone: "fa-solid fa-person-rays", titre: fmt("PORD.Evt.CloneActive", { n: e.apres }),
        detail: fmt("PORD.Evt.ClonesRestants", { n: Math.max(0, s.clonesMax - e.apres) }),
        clones: Array.from({ length: s.clonesMax }, (_, i) => ({ mort: i + 1 < e.apres, actuel: i + 1 === e.apres })),
      });
      break;
    }
    case "plusDeClone":
      Object.assign(d, { icone: "fa-solid fa-skull", titre: loc("PORD.Evt.PlusDeClone"), detail: fmt("PORD.Evt.ClonesUtilises", { n: s.clonesMax }), baisse: true });
      break;
  }
  return d;
}

/** Publie la carte d'annonce de l'Ordinateur pour une liste d'événements. */
export async function annoncer(actor, evs, raison = "", { muet = false } = {}) {
  const mode = (() => { try { return game.settings.get(ID, "annonces"); } catch { return "tous"; } })();
  if (!evs?.length) return null;
  // muet : la carte sans son (un outil vient déjà de faire parler l'Ordinateur)
  const son = muet ? null : sonPour(evenementSonore(evs));
  if (mode === "aucune") { jouer(son, { tous: true }); return null; }
  const L = game.system.api.libelles();
  // Un changement de clone englobe la remise à zéro de la Réserve
  let liste = evs;
  if (evs.some(e => e.type === "clone")) liste = evs.filter(e => e.type !== "aplomb");
  const lignes = liste.map(e => ligne(e, actor, L));
  const predecede = evs.some(e => e.type === "etoile" && e.predecede);
  const aZero = evs.some(e => e.type === "aplomb" && e.apres === 0 && e.avant > 0);
  const grave = predecede || evs.some(e => (e.type === "etoile" && e.apres > e.avant) || (e.type === "accreditation" && e.sens < 0) || e.type === "plusDeClone");

  const alertes = [];
  if (predecede) alertes.push({ titre: loc("PORD.Evt.Predecede"), texte: loc("PORD.Evt.PredecedeAide") });
  if (aZero) alertes.push({ titre: fmt("PORD.Evt.AZero", { champ: L.champs.moxie }), texte: loc("PORD.Evt.AZeroAide") });

  const boutons = [];
  if (predecede && actor.system.clone < actor.system.clonesMax) {
    boutons.push({ action: "clone", qui: "proprio", icone: "fa-solid fa-person-rays", label: loc("PORD.Clone.Suivant") });
  }
  const acc = ACCREDITATIONS[actor.system.accreditation] ?? ACCREDITATIONS.rouge;
  const content = await foundry.applications.handlebars.renderTemplate(`${CHEMIN}/templates/evenement.hbs`, {
    actor, acc, lignes, raison, alertes, boutons, grave,
    classes: [...new Set(liste.map(e => `type-${e.type}`))].join(" "),
  });
  const data = {
    speaker: { ...ChatMessage.getSpeaker({ actor }), alias: loc("PORD.Evt.Ordinateur") },
    content,
    flags: { [ID]: { evenement: liste.map(e => ({ type: e.type, avant: e.avant, apres: e.apres })), acteur: actor.uuid } },
  };
  if (son) data.sound = son;
  if (mode === "mj") {
    data.whisper = game.users.filter(u => u.isGM || actor.testUserPermission(u, "OWNER")).map(u => u.id);
  }
  return ChatMessage.create(data);
}

/* ---------------------------------------------------------------------------
   Boutons sur les cartes de tchat
   ------------------------------------------------------------------------- */

function acteurDuMessage(message) {
  const uuid = message.flags?.[ID]?.acteur;
  if (uuid) { try { const a = fromUuidSync(uuid); if (a) return a; } catch { /* acteur supprimé */ } }
  return ChatMessage.getSpeakerActor?.(message.speaker) ?? game.actors.get(message.speaker?.actor);
}

async function agir(message, bouton) {
  const actor = acteurDuMessage(message);
  if (!actor) return ui.notifications.warn(loc("PORD.Evt.ActeurIntrouvable"));
  const { dialogueClone } = await import("./dialogues.mjs");
  bouton.disabled = true;
  try {
    switch (bouton.dataset.pordAction) {
      case "clone": await dialogueClone(actor); break;
      case "retourner": await demanderRetournement(message); break;
      case "lancer-demande": await (await import("./outils-jet.mjs")).lancerDemande(message, actor); break;
    }
  } finally {
    bouton.disabled = false;
  }
}

/** Montre à chacun les boutons qui le concernent, et les branche. */
export function brancherTchat() {
  Hooks.on("renderChatMessageHTML", (message, html) => {
    const racine = html?.querySelector ? html : html?.[0];
    const carte = racine?.querySelector?.(".pord-carte");
    if (!carte) return;
    const f = message.flags?.[ID] ?? {};
    const actor = acteurDuMessage(message);
    racine.querySelectorAll("[data-pord-qui]").forEach(b => {
      const qui = b.dataset.pordQui;
      const ok = qui === "mj" ? game.user.isGM : qui === "proprio" ? (actor?.isOwner ?? false) : true;
      if (!ok) b.remove();
    });
    // Réserve à jour (la carte de jet montre l'état actuel, pas celui du moment du jet)
    const reserve = racine.querySelector(".pord-reserve-ligne");
    if (reserve && actor?.system?.moxie) {
      const m = actor.system.moxie;
      reserve.querySelector(".pord-evt-pastilles").innerHTML = Array.from({ length: m.max }, (_, i) => `<span class="${i < m.value ? "plein" : ""}"></span>`).join("");
      reserve.querySelector(".pord-reserve-n").textContent = `${m.value}/${m.max}`;
    }
    // Dés cliquables : retourner un dé contre 1 point de réserve
    if (f.jet) {
      racine.querySelectorAll("[data-pord-de]").forEach(d => {
        d.classList.add("cliquable");
        d.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); demanderRetournement(message, Number(d.dataset.pordDe)); });
      });
    }
    racine.querySelectorAll(".pord-actions").forEach(g => { if (!g.querySelector("button")) g.remove(); });
    racine.querySelectorAll("[data-pord-action]").forEach(b => b.addEventListener("click", ev => {
      ev.preventDefault(); ev.stopPropagation();
      agir(message, b);
    }));
  });
}

/* ---------------------------------------------------------------------------
   Retourner un dé (1 point de réserve = 1 dé réussite ↔ échec)
   N'importe quel joueur, sur n'importe quel jet, autant de fois qu'il a de points.
   Le MJ connecté applique (il est le seul à pouvoir modifier tous les messages et acteurs).
   ------------------------------------------------------------------------- */
const SOCKET = `system.${ID}`;

/** Acteurs qui peuvent payer pour cet utilisateur (le sien d'abord, puis ceux qu'il possède). */
function payeursPossibles(user, acteurJet) {
  const liste = game.actors.filter(a => a.type === "clarificateur" && a.testUserPermission(user, "OWNER"));
  const ordre = a => (a.id === user.character?.id ? 0 : a.id === acteurJet?.id ? 1 : 2);
  return liste.sort((x, y) => ordre(x) - ordre(y) || x.name.localeCompare(y.name));
}

/** Retourne un dé de la carte contre 1 point de Réserve. `index` : dé cliqué ; null (bouton de la carte) = le choisir dans la fenêtre. */
async function demanderRetournement(message, index = null) {
  const acteurJet = acteurDuMessage(message);
  const payeurs = payeursPossibles(game.user, acteurJet).filter(a => a.system.moxie.value > 0);
  const L = game.system.api.libelles();
  if (!payeurs.length) return ui.notifications.warn(fmt("PORD.Retour.Aucun", { champ: L.champs.moxie }));
  const j = message.flags[ID].jet;
  const faces = evaluer(j.node, j.normaux, j.ordi, j.seuil, j.retournes ?? []).des;
  const choixDe = index === null
    ? `<label class="pord-bloc"><span>${loc("PORD.Retour.Quel")}</span><select name="de">${faces.map(d =>
        `<option value="${d.i}">${d.ordi ? loc("PORD.Retour.DeOrdi") : fmt("PORD.Retour.DeN", { n: d.i + 1 })} : ${d.v} (${loc(d.ok ? "PORD.Retour.Reussite" : "PORD.Retour.Echec")})</option>`).join("")}</select></label>`
    : "";
  const v = index === null ? "" : (index < j.normaux.length ? j.normaux[index] : j.ordi);
  const options = payeurs.map(a => `<option value="${a.uuid}">${foundry.utils.escapeHTML?.(a.name) ?? a.name} (${a.system.moxie.value})</option>`).join("");
  const res = await foundry.applications.api.DialogV2.wait({
    window: { title: fmt("PORD.Retour.Titre", { champ: L.champs.moxie }), icon: "fa-solid fa-rotate" },
    classes: ["pord", "pord-dialogue-mini"],
    position: { width: 380 },
    content: `<div class="pord-mini-form"><p class="pord-aide">${fmt(index === null ? "PORD.Retour.QuestionChoix" : "PORD.Retour.Question", { v, champ: L.champs.moxie })}</p>
      ${choixDe}<label class="pord-bloc"><span>${loc("PORD.Retour.Payeur")}</span><select name="payeur">${options}</select></label></div>`,
    rejectClose: false,
    buttons: [
      { action: "ok", label: "PORD.Retour.Valider", icon: "fa-solid fa-rotate", default: true,
        callback: (e, b) => new foundry.applications.ux.FormDataExtended(b.form).object },
      { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    ],
  });
  if (!res || typeof res !== "object") return;
  if (index === null) index = Number(res.de);
  const demande = { type: "retourner", messageId: message.id, index, payeur: res.payeur, userId: game.user.id };
  if (game.user.isGM) return appliquerRetournement(demande);
  if (!game.users.activeGM) return ui.notifications.warn(loc("PORD.Retour.PasDeMJ"));
  game.socket.emit(SOCKET, demande);
  ui.notifications.info(loc("PORD.Retour.Envoye"));
}

/** Exécuté par le MJ : débite le payeur, retourne le dé, met la carte à jour. */
export async function appliquerRetournement({ messageId, index, payeur, userId }) {
  const message = game.messages.get(messageId);
  const user = game.users.get(userId);
  const acteurPayeur = await fromUuid(payeur);
  if (!message?.flags?.[ID]?.jet || !user || !acteurPayeur) return;
  if (!acteurPayeur.testUserPermission(user, "OWNER")) return;
  const j = foundry.utils.deepClone(message.flags[ID].jet);
  if (!(index >= 0 && index <= j.normaux.length)) return;
  const L = game.system.api.libelles();
  const r = await acteurPayeur.depenserAplomb(1, { raison: fmt("PORD.Retour.Raison", { jet: j.titre ?? "" }), silence: true });
  if (!r) return;
  const v = index < j.normaux.length ? j.normaux[index] : j.ordi;
  j.retournes = [...(j.retournes ?? []), index];
  const etat = (j.retournes.filter(i => i === index).length % 2 === 1) !== (v >= 5) ? "✓" : "✗";
  j.retours = [...(j.retours ?? []), fmt("PORD.Retour.Ligne", { nom: acteurPayeur.name, champ: L.champs.moxie, v, etat })];
  const { rendreCarte } = await import("./jet.mjs");
  const acteurJet = acteurDuMessage(message);
  await message.update({ [`flags.${ID}.jet`]: j, content: await rendreCarte(acteurJet, j) });
}

export function brancherSocket() {
  game.socket.on(SOCKET, data => {
    if (data?.type !== "retourner") return;
    if (!game.user.isGM || game.users.activeGM?.id !== game.user.id) return;
    appliquerRetournement(data);
  });
}
