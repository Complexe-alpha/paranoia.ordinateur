// Jet de compétence natif : fenêtre de préparation, lancer, carte de tchat.
import { ID, CHEMIN, OEIL, texteSeuil, borne } from "./commun.mjs";
import { libelles, STRUCTURE } from "./libelles.mjs";
import { sonPour } from "./sons.mjs";
import { calculerNode, formule, evaluer, verdict } from "./logique-jet.mjs";

const { DialogV2 } = foundry.applications.api;
const rendre = (...a) => foundry.applications.handlebars.renderTemplate(...a);

function contexteDialogue(actor, choix) {
  const L = libelles();
  const s = actor.system;
  const attributs = Object.entries(STRUCTURE).map(([a, comps]) => ({
    cle: a, label: L.attributs[a], value: s.abilities[a].value, choisi: a === choix.attribut,
    competences: comps.map(c => ({
      cle: c, label: L.competences[c], value: s.abilities[a].skills[c].value, choisi: c === choix.competence,
    })),
  }));
  const objets = actor.items.filter(i => i.type === "equipement")
    .map(i => ({ id: i.id, nom: i.name, niveau: i.system.level, choisi: i.id === choix.objetId }));
  return {
    actor, L, attributs, objets,
    blessures: s.blessures,
    seuil: texteSeuil(s.seuilOeil),
    difficultes: [0, 1, 2, 3, 4, 5].map(n => ({ n, choisi: n === (choix.difficulte ?? 0) })),
    modificateur: choix.modificateur ?? 0,
    resume: choix.competence ? `${L.attributs[choix.attribut]} + ${L.competences[choix.competence]}` : (choix.attribut ? L.attributs[choix.attribut] : ""),
  };
}

const lireValeurs = (actor, form) => paramsJet(actor, new foundry.applications.ux.FormDataExtended(form).object);

/** Paramètres complets d'un jet (NODE compris) à partir des choix { attribut, competence, objetId, modificateur,
 *  difficulte, initiative, discret }. Sert à la fenêtre de jet et aux jets demandés par le MJ. */
export function paramsJet(actor, o) {
  const s = actor.system;
  const objet = o.objetId ? actor.items.get(o.objetId) : null;
  const params = {
    attribut: o.attribut, competence: o.competence,
    objetId: objet?.id ?? "",
    modificateur: borne(o.modificateur, -10, 10),
    difficulte: borne(o.difficulte, 0, 10),
    initiative: borne(o.initiative, 0, 10),
    discret: !!o.discret,
  };
  const attrComp = Object.entries(STRUCTURE).find(([, comps]) => comps.includes(params.competence));
  params.node = calculerNode({
    attribut: s.abilities[params.attribut]?.value ?? 0,
    competence: attrComp ? s.abilities[attrComp[0]].skills[params.competence].value : 0,
    objet: objet?.system.level ?? 0,
    modificateur: params.modificateur,
    blessures: s.blessures,
    initiative: params.initiative,
  });
  params.attributCompetence = attrComp?.[0];
  return params;
}

/** Ouvre la fenêtre de jet pour un acteur, avec attribut / compétence présélectionnés. */
export async function ouvrirJet(actor, choix = {}) {
  if (!actor || actor.type !== "clarificateur") return;
  const donne = !!(choix.attribut || choix.competence);
  if (!choix.attribut && choix.competence) {
    choix.attribut = Object.entries(STRUCTURE).find(([, c]) => c.includes(choix.competence))?.[0];
  }
  choix.attribut ??= "brains";
  choix.competence ??= "";
  const ctxD = contexteDialogue(actor, choix);
  if (!donne) ctxD.resume = "";
  const content = await rendre(`${CHEMIN}/templates/jet/dialogue.hbs`, ctxD);

  const params = await DialogV2.wait({
    window: { title: game.i18n.format("PORD.Jet.Titre", { nom: actor.name }), icon: "fa-solid fa-dice-d6" },
    classes: ["pord", "pord-dialogue-jet"],
    position: { width: 480 },
    content,
    rejectClose: false,
    buttons: [
      { action: "lancer", label: "PORD.Jet.Lancer", icon: "fa-solid fa-dice", default: true,
        callback: (event, button) => lireValeurs(actor, button.form) },
      { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    ],
    render: (event, dialog) => {
      const el = dialog?.element ?? dialog;
      const form = el?.querySelector?.("form") ?? el;
      const maj = () => {
        const p = lireValeurs(actor, form);
        const sortie = el.querySelector(".pord-apercu-node");
        if (!sortie) return;
        const n = Math.abs(p.node);
        sortie.textContent = p.node;
        sortie.classList.toggle("negatif", p.node < 0);
        el.querySelector(".pord-apercu-des").textContent = game.i18n.format(
          p.node < 0 ? "PORD.Jet.ApercuNegatif" : "PORD.Jet.Apercu", { n });
        const L2 = libelles();
        const r = el.querySelector(".pord-jet-resume");
        if (r) r.textContent = p.competence ? `${L2.attributs[p.attribut]} + ${L2.competences[p.competence]}` : L2.attributs[p.attribut];
      };
      form?.addEventListener("change", maj);
      form?.addEventListener("input", maj);
      maj();
    },
  });
  if (!params || typeof params !== "object") return;
  return lancerJet(actor, params);
}

/** Contexte de la carte à partir des données enregistrées dans le message (pour la reconstruire). */
export function contexteCarte(actor, j) {
  const L = libelles();
  const res = evaluer(j.node, j.normaux, j.ordi, j.seuil, j.retournes ?? []);
  const v = verdict(res.bilan, j.difficulte);
  const m = actor?.system?.moxie ?? { value: 0, max: 0 };
  return {
    actor, L, res, verdict: v, reussi: v === "reussi", params: j, details: j.details ?? [], titre: j.titre ?? "",
    des: res.des.map(d => ({ ...d, oeil: d.ordi && d.v === 6 })),
    oeil: OEIL,
    seuil: texteSeuil(j.seuil),
    statut: j.statut ?? "",
    reserve: Array.from({ length: m.max }, (_, i) => ({ plein: i < m.value })),
    retours: j.retours ?? [],
  };
}

export const rendreCarte = (actor, j) => rendre(`${CHEMIN}/templates/jet/carte.hbs`, contexteCarte(actor, j));

/** Lance le jet et publie la carte de tchat. */
export async function lancerJet(actor, params) {
  const L = libelles();
  const s = actor.system;
  const roll = await new Roll(formule(params.node)).evaluate();
  const termes = roll.dice;
  const normaux = termes.length > 1 ? termes[0].results.map(r => r.result) : [];
  const deOrdi = termes.at(-1);
  deOrdi.options.flavor = game.i18n.localize("PORD.Jet.DeOrdinateur");
  // Dice So Nice : couleur rouge pour le dé de l'Ordinateur (si le module est actif)
  deOrdi.options.appearance = { foreground: "#ffffff", background: "#a3000c", outline: "#000000", edge: "#a3000c" };
  const ordi = deOrdi.results[0].result;
  const objet = params.objetId ? actor.items.get(params.objetId) : null;

  const details = [];
  details.push(`${L.attributs[params.attribut]} ${s.abilities[params.attribut].value}`);
  if (params.attributCompetence) {
    const val = s.abilities[params.attributCompetence].skills[params.competence].value;
    details.push(`${L.competences[params.competence]} ${val >= 0 ? "+" : ""}${val}`);
  }
  if (objet) details.push(`${objet.name} ${objet.system.level >= 0 ? "+" : ""}${objet.system.level}`);
  if (params.modificateur) details.push(`${game.i18n.localize("PORD.Jet.Modificateur")} ${params.modificateur > 0 ? "+" : ""}${params.modificateur}`);
  if (s.blessures) details.push(`${game.i18n.localize("PORD.Jet.Blessures")} −${s.blessures}`);
  if (params.initiative) details.push(`${game.i18n.localize("PORD.Jet.Initiative")} −${params.initiative}`);

  const j = {
    ...params, ordi, normaux, seuil: s.seuilOeil, details,
    titre: params.attributCompetence ? `${L.attributs[params.attribut]} + ${L.competences[params.competence]}` : L.attributs[params.attribut],
    statut: L.drapeau[s.flag.value] ?? "",
    retournes: [], retours: [],
  };
  const res = evaluer(j.node, normaux, ordi, j.seuil);
  const data = {
    speaker: ChatMessage.getSpeaker({ actor }),
    content: await rendreCarte(actor, j),
    rolls: [roll],
    flags: { [ID]: { acteur: actor.uuid, jet: j } },
  };
  if (res.attention) { const son = sonPour("vu"); if (son) data.sound = son; }
  if (params.discret) {
    // Jet demandé par le MJ en secret : le joueur (propriétaire du Clarificateur) le voit aussi
    data.whisper = game.users.filter(u => u.isGM || u.id === game.user.id || (params.demande && actor.testUserPermission(u, "OWNER"))).map(u => u.id);
  }
  // Sinon le jet est PUBLIC, quel que soit le mode de jet de Foundry : à la table, tous voient les dés
  // et chacun peut dépenser de l'Aplomb pour en retourner un. Le secret est un choix explicite (discret).
  return ChatMessage.create(data);
}
