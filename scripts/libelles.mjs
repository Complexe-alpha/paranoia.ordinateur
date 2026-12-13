// Libellés du jeu : noms d'attributs, de compétences, de statuts…
// Ce sont des termes de règles : le système n'en livre que des versions NEUTRES.
// Le MJ saisit (ou importe en JSON) les termes de son propre livre dans
// Paramètres > Paranoia : l'Ordinateur > Libellés du jeu.
import { ID } from "./commun.mjs";

// Clés internes (identiques au système « paranoia » d'origine, pour la conversion)
export const STRUCTURE = {
  brains: ["alphaComplex", "bureaucracy", "psychology", "science"],
  chutzpah: ["bluff", "charm", "intimidate", "stealth"],
  mechanics: ["demolitions", "engineer", "operate", "program"],
  violence: ["athletics", "guns", "melee", "throw"],
};

export function libellesNeutres() {
  const attributs = {}, competences = {};
  Object.entries(STRUCTURE).forEach(([a, comps], i) => {
    attributs[a] = `Attribut ${i + 1}`;
    comps.forEach((c, j) => { competences[c] = `Compétence ${i + 1}.${j + 1}`; });
  });
  return {
    nomJeu: "Paranoia : l'Ordinateur",
    attributs,
    competences,
    champs: {
      health: "Santé",
      flag: "Étoiles",
      moxie: "Réserve",
      xp: "XP",
      mbd: "Charge annexe",
      treasonButton: "Plomb 1",
      violenceButton: "Plomb 2",
      serviceGroup: "Groupe de service",
      team: "Équipe",
    },
    // Index = valeur de santé (0 à 4)
    sante: ["Santé 0", "Santé 1", "Santé 2", "Santé 3", "Santé 4"],
    // Index = nombre d'étoiles (0 à 5)
    drapeau: ["0 étoile", "1 étoile", "2 étoiles", "3 étoiles", "4 étoiles", "5 étoiles"],
  };
}

/** Fusionne profondément b dans a (b gagne), sans toucher aux clés inconnues. */
function fusion(base, ajout) {
  if (!ajout || typeof ajout !== "object") return base;
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const k of Object.keys(base)) {
    const v = ajout[k];
    if (v === undefined || v === null) continue;
    if (Array.isArray(base[k])) out[k] = base[k].map((x, i) => (typeof v[i] === "string" && v[i].trim() ? v[i] : x));
    else if (typeof base[k] === "object") out[k] = fusion(base[k], v);
    else if (typeof v === "string" && v.trim()) out[k] = v;
  }
  return out;
}

export function libelles() {
  let reglage = {};
  try { reglage = game.settings.get(ID, "libelles") ?? {}; } catch { /* avant init */ }
  return fusion(libellesNeutres(), reglage);
}

export function nettoyer(obj) { return fusion(libellesNeutres(), obj); }

export function enregistrerReglageLibelles() {
  game.settings.register(ID, "libelles", {
    scope: "world", config: false, type: Object, default: {},
    onChange: () => Array.from(foundry.applications.instances?.values?.() ?? []).forEach(app => {
      if (app.document?.documentName === "Actor" || app.options?.classes?.includes("pord")) app.render();
    }),
  });
  game.settings.registerMenu(ID, "libellesMenu", {
    name: "PORD.Libelles.Menu",
    label: "PORD.Libelles.Bouton",
    hint: "PORD.Libelles.Aide",
    icon: "fa-solid fa-tags",
    type: FenetreLibelles,
    restricted: true,
  });
}

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class FenetreLibelles extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pord-libelles",
    tag: "form",
    classes: ["pord", "pord-libelles"],
    window: { title: "PORD.Libelles.Titre", icon: "fa-solid fa-tags", resizable: true },
    position: { width: 640, height: 720 },
    form: { handler: FenetreLibelles.#enregistrer, closeOnSubmit: true },
    actions: {
      importer: FenetreLibelles.#importer,
      exporter: FenetreLibelles.#exporter,
      neutres: FenetreLibelles.#neutres,
    },
  };

  static PARTS = { form: { template: `systems/${ID}/templates/libelles.hbs`, scrollable: [".pord-libelles-corps"] } };

  _prepareContext() {
    const L = this._brouillon ?? libelles();
    const N = libellesNeutres();
    return {
      L, N,
      attributs: Object.entries(STRUCTURE).map(([a, comps]) => ({
        cle: a, valeur: L.attributs[a], neutre: N.attributs[a],
        competences: comps.map(c => ({ cle: c, valeur: L.competences[c], neutre: N.competences[c] })),
      })),
      champs: Object.keys(N.champs).map(k => ({ cle: k, valeur: L.champs[k], neutre: N.champs[k] })),
      sante: L.sante.map((v, i) => ({ i, valeur: v, neutre: N.sante[i] })),
      drapeau: L.drapeau.map((v, i) => ({ i, valeur: v, neutre: N.drapeau[i] })),
    };
  }

  static async #enregistrer(event, form, formData) {
    const o = foundry.utils.expandObject(formData.object);
    const L = nettoyer({
      nomJeu: o.nomJeu,
      attributs: o.attributs, competences: o.competences, champs: o.champs,
      sante: Object.values(o.sante ?? {}), drapeau: Object.values(o.drapeau ?? {}),
    });
    await game.settings.set(ID, "libelles", L);
    ui.notifications.info(game.i18n.localize("PORD.Libelles.Enregistres"));
  }

  static #importer() {
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".json,application/json";
    input.addEventListener("change", async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        this._brouillon = nettoyer(JSON.parse(await f.text()));
        this.render();
        ui.notifications.info(game.i18n.localize("PORD.Libelles.Importes"));
      } catch (e) {
        ui.notifications.error(game.i18n.localize("PORD.Libelles.FichierInvalide"));
      }
    });
    input.click();
  }

  static #exporter() {
    const data = JSON.stringify(libelles(), null, 2);
    foundry.utils.saveDataToFile(data, "application/json", "libelles-paranoia-ordinateur.json");
  }

  static #neutres() {
    this._brouillon = libellesNeutres();
    this.render();
  }
}
