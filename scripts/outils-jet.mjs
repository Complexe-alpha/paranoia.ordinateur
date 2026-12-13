// 🎲 Demander un jet : le MJ choisit un Clarificateur, une compétence (grille présentée comme sur la fiche)
// et une difficulté ; le joueur reçoit dans le tchat une carte avec un bouton « Lancer les dés ».
// Le jet est public par défaut (chacun peut y dépenser de l'Aplomb) ; « secret » = le joueur et le MJ seulement.
// Difficulté secrète : la carte du jet
// n'affiche pas de verdict, le MJ le reçoit en privé.
import { ID, loc, fmt, esc } from "./commun.mjs";
import { libelles, STRUCTURE } from "./libelles.mjs";
import { paramsJet, lancerJet } from "./jet.mjs";
import { evaluer, verdict } from "./logique-jet.mjs";
import { ORDI, idsMJ, clarificateurs, proprietaires, selection, mjSeul, fenetre, elementDe } from "./outils-ui.mjs";

const DIFFICULTES = [0, 1, 2, 3, 4, 5];

/** « Attribut + Compétence » avec les Libellés du jeu. */
export function titreJet(attribut, competence, L = libelles()) {
  return competence ? `${L.attributs[attribut]} + ${L.competences[competence]}` : L.attributs[attribut];
}

/** Grille des attributs et compétences, comme l'onglet Compétences de la fiche (sans champs modifiables). */
function grille(actor, choix) {  // choix.objetId : l'objet choisi s'ajoute au NODE affiché
  const L = libelles(), s = actor.system;
  return `<div class="pord-grille-attributs pord-demande-grille">${Object.entries(STRUCTURE).map(([a, comps]) => `
    <article class="pord-attribut ${choix.arme === a ? "arme" : ""}">
      <header class="${choix.attribut === a && !choix.competence ? "choisi" : ""}">
        <a class="pord-attribut-nom" data-demande-attribut="${a}">${esc(L.attributs[a])}</a>
        <span class="pord-attribut-valeur">${s.abilities[a].value}</span></header>
      <ol>${comps.map(c => {
        const node = paramsJet(actor, { attribut: choix.arme ?? a, competence: c, objetId: choix.objetId }).node;
        return `<li class="${choix.competence === c ? "choisi" : ""}" data-demande-attribut="${a}" data-demande-competence="${c}">
          <a class="pord-comp-nom">${esc(L.competences[c])}</a>
          <span class="pord-demande-valeur">${s.abilities[a].skills[c].value}</span>
          <span class="pord-node ${node < 0 ? "negatif" : ""}" title="NODE">${node}</span></li>`;
      }).join("")}</ol>
    </article>`).join("")}</div>`;
}

/** Équipement du Clarificateur, avec le niveau de chaque objet (celui qui s'ajoute au NODE). */
const optionsObjets = actor => `<option value="">${loc("PORD.Jet.SansObjet")}</option>`
  + actor.items.filter(i => i.type === "equipement").map(i => `<option value="${i.id}">${esc(i.name)} (${i.system.level})</option>`).join("");

const choixDifficulte = () => `<fieldset class="pord-difficulte"><legend>${loc("PORD.Jet.Difficulte")}</legend>
  ${DIFFICULTES.map(n => `<label><input type="radio" name="difficulte" value="${n}" ${n === 0 ? "checked" : ""}><span>${n || "?"}</span></label>`).join("")}</fieldset>`;

export async function demanderJet() {
  if (!mjSeul()) return null;
  const liste = clarificateurs();
  if (!liste.length) return ui.notifications.warn(loc("PORD.Outils.AucunClarificateur"));
  let actor = selection()[0] ?? liste[0];
  // Comme sur la fiche : clic sur un Attribut = il est « armé » ; le clic suivant sur une Compétence l'utilise
  const choix = { attribut: "brains", competence: "", arme: null };
  const content = `
    <label class="pord-bloc"><span>${loc("PORD.Corrections.Clarificateur")}</span><select name="acteur">
      ${liste.map(a => `<option value="${a.id}" ${a.id === actor.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
    <label class="pord-bloc"><span>${loc("PORD.Jet.Objet")}</span><select name="objetId">${optionsObjets(actor)}</select></label>
    <p class="pord-aide">${loc("PORD.Demande.Aide")}</p>
    <div data-demande="grille">${grille(actor, choix)}</div>
    <input type="hidden" name="attribut" value="${choix.attribut}"><input type="hidden" name="competence" value="">
    <div class="pord-demande-resume" data-demande="resume"></div>
    ${choixDifficulte()}
    <div class="pord-bloc"><span>${loc("PORD.Demande.QuiVoit")}</span><div class="pord-outil-ligne">
      <label class="pord-outil-radio"><input type="radio" name="visibilite" value="public" checked> ${fmt("PORD.Demande.Public", { champ: libelles().champs.moxie })}</label>
      <label class="pord-outil-radio"><input type="radio" name="visibilite" value="secret"> ${loc("PORD.Demande.Secret")}</label></div></div>
    <div class="pord-outil-ligne">
      <label class="pord-outil-radio"><input type="checkbox" name="annoncee"> ${loc("PORD.Demande.Annoncer")}</label>
      <label class="pord-outil-effet"><span>${loc("PORD.Jet.Modificateur")}</span><input type="number" name="modificateur" value="0" min="-10" max="10" step="1"></label>
    </div>`;
  const res = await fenetre({
    titre: loc("PORD.Demande.Nom"), icone: "fa-solid fa-dice-d6", content, ok: "PORD.Demande.Envoyer", largeur: 780,
    boutons: [{ action: "moi", label: "PORD.Demande.MoiMeme", icon: "fa-solid fa-dice" }],
    render: (event, dialog) => {
      const el = elementDe(dialog);
      const champ = n => el.querySelector(`[name="${n}"]`);
      const resume = () => {
        const node = paramsJet(actor, { attribut: choix.attribut, competence: choix.competence, objetId: champ("objetId").value, modificateur: Number(champ("modificateur").value) || 0 }).node;
        el.querySelector("[data-demande=resume]").innerHTML = `<b>${esc(titreJet(choix.attribut, choix.competence))}</b> · NODE <b>${node}</b>`
          + (choix.arme ? ` · <i>${loc("PORD.Demande.Arme")}</i>` : "");
      };
      const dessiner = () => {
        choix.objetId = champ("objetId").value;
        el.querySelector("[data-demande=grille]").innerHTML = grille(actor, choix);
        champ("attribut").value = choix.attribut; champ("competence").value = choix.competence;
        resume();
      };
      el.querySelector("[data-demande=grille]").addEventListener("click", ev => {
        const cible = ev.target.closest("[data-demande-attribut]");
        if (!cible) return;
        const a = cible.dataset.demandeAttribut, c = cible.dataset.demandeCompetence;
        if (!c) {
          // Attribut : armé au 1er clic ; re-clic = jet sur l'attribut seul
          if (choix.arme === a) Object.assign(choix, { attribut: a, competence: "", arme: null });
          else Object.assign(choix, { arme: a, attribut: a, competence: "" });
        } else Object.assign(choix, { attribut: choix.arme ?? a, competence: c, arme: null });
        dessiner();
      });
      champ("acteur").addEventListener("change", () => {
        actor = game.actors.get(champ("acteur").value) ?? actor;
        champ("objetId").innerHTML = optionsObjets(actor);
        dessiner();
      });
      champ("objetId").addEventListener("change", dessiner);
      champ("modificateur").addEventListener("input", resume);
      resume();
    },
  });
  if (!res) return null;
  actor = game.actors.get(res.acteur) ?? actor;
  const demande = {
    attribut: res.attribut || "brains", competence: res.competence || "",
    objetId: actor.items.get(res.objetId) ? res.objetId : "",
    difficulte: Number(res.difficulte) || 0, annoncee: !!res.annoncee,
    modificateur: Number(res.modificateur) || 0, discret: res.visibilite === "secret",
  };
  if (res._action === "moi") return lancerAvecDemande(actor, demande, null);
  return envoyerDemande(actor, demande);
}

/** Carte privée (joueurs du Clarificateur + MJ) avec le bouton « Lancer les dés ». */
async function envoyerDemande(actor, d) {
  const joueurs = proprietaires(actor);
  if (!joueurs.length) ui.notifications.warn(fmt("PORD.Outils.PasDeJoueur", { nom: actor.name }));
  const infos = [esc(titreJet(d.attribut, d.competence))];
  const objet = d.objetId ? actor.items.get(d.objetId) : null;
  if (objet) infos.push(esc(objet.name));
  if (d.difficulte && d.annoncee) infos.push(`${loc("PORD.Jet.Difficulte")} ${d.difficulte}`);
  if (d.modificateur) infos.push(`${loc("PORD.Jet.Modificateur")} ${d.modificateur > 0 ? "+" : ""}${d.modificateur}`);
  return ChatMessage.create({
    speaker: ORDI(),
    whisper: [...joueurs.map(u => u.id), ...idsMJ()],
    content: `<div class="pord-carte pord-outil-texte-carte pord-outil-demande">
      <div class="pord-evt-tete"><i class="fa-solid fa-dice-d6"></i><span>${loc("PORD.Demande.Titre")}</span></div>
      <div class="pord-outil-texte"><b>${esc(actor.name)}</b><br>${infos.join(" · ")}</div>
      <div class="pord-actions"><button type="button" class="pord-demande-lancer" data-pord-action="lancer-demande" data-pord-qui="proprio"><i class="fa-solid fa-dice"></i> ${loc("PORD.Demande.Lancer")}</button></div></div>`,
    flags: { [ID]: { outil: "demande", acteur: actor.uuid, demande: d } },
  });
}

/** Lance le jet demandé. Difficulté secrète : pas de verdict sur la carte (le MJ le reçoit en privé). */
async function lancerAvecDemande(actor, d, idDemande) {
  const p = paramsJet(actor, { ...d, difficulte: d.annoncee ? d.difficulte : 0 });
  if (idDemande) p.demande = idDemande;
  if (!d.annoncee && d.difficulte) p.difficulteSecrete = d.difficulte;
  return lancerJet(actor, p);
}

/** Clic du joueur (ou du MJ) sur « Lancer les dés » d'une carte de demande. */
export async function lancerDemande(message, actor) {
  const d = message.flags?.[ID]?.demande;
  if (!d) return null;
  if (d.fait) return ui.notifications.info(loc("PORD.Demande.DejaFait"));
  return lancerAvecDemande(actor, d, message.id);
}

/** Chez le MJ actif : quand un jet demandé arrive, la carte de demande est close et le verdict secret envoyé au MJ. */
export function suivreDemandes() {
  Hooks.on("createChatMessage", async msg => {
    const j = msg.flags?.[ID]?.jet;
    if (!j || !game.user.isGM || game.users.activeGM?.id !== game.user.id) return;
    if (j.demande) {
      const demande = game.messages.get(j.demande);
      if (demande && !demande.flags?.[ID]?.demande?.fait) {
        const doc = new DOMParser().parseFromString(demande.content, "text/html");
        doc.querySelector(".pord-actions")?.remove();
        doc.querySelector(".pord-carte")?.insertAdjacentHTML("beforeend", `<div class="pord-demande-fait"><i class="fa-solid fa-check"></i> ${loc("PORD.Demande.Fait")}</div>`);
        await demande.update({ content: doc.body.innerHTML, [`flags.${ID}.demande.fait`]: true });
      }
    }
    if (j.difficulteSecrete) {
      const res = evaluer(j.node, j.normaux, j.ordi, j.seuil);
      const v = verdict(res.bilan, j.difficulteSecrete);
      await ChatMessage.create({
        speaker: ORDI(), whisper: idsMJ(),
        content: `<div class="pord-carte pord-outil-texte-carte pord-outil-verdict ${v}">
          <div class="pord-evt-tete"><i class="fa-solid fa-eye-slash"></i><span>${loc("PORD.Demande.Verdict")}</span></div>
          <div class="pord-outil-texte">${fmt("PORD.Demande.VerdictTexte", {
            nom: esc(msg.speaker?.alias ?? ""), titre: esc(j.titre ?? ""), d: j.difficulteSecrete, bilan: res.bilan,
            verdict: loc(v === "reussi" ? "PORD.Carte.Reussi" : "PORD.Carte.Echec") })}</div></div>`,
      });
    }
  });
}
