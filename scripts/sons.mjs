// Sons de l'Ordinateur : un ou plusieurs fichiers par événement (choisis par le MJ),
// joués chez toute la table, et une console (pupitre) qui diffuse les sons d'un dossier.
// Le système ne fournit aucun son à part le carillon : chaque MJ branche ses propres fichiers.
import { ID, CHEMIN, DING } from "./commun.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const loc = k => game.i18n.localize(k);

/** Événements sonores, dans l'ordre d'affichage. grave = carillon par défaut. */
export const EVENEMENTS_SON = {
  vu: { icone: "fa-solid fa-eye", grave: true },
  etoile: { icone: "fa-solid fa-star", grave: true },
  dossierClos: { icone: "fa-solid fa-skull", grave: true },
  aplombZero: { icone: "fa-solid fa-battery-empty", grave: false },
  aplombDepense: { icone: "fa-solid fa-circle-minus", grave: false },
  xp: { icone: "fa-solid fa-coins", grave: false },
  amende: { icone: "fa-solid fa-file-invoice-dollar", grave: false },
  promotion: { icone: "fa-solid fa-angles-up", grave: false },
  retrogradation: { icone: "fa-solid fa-angles-down", grave: true },
  clone: { icone: "fa-solid fa-person-rays", grave: false },
  plusDeClone: { icone: "fa-solid fa-ban", grave: true },
};

export const AUDIO = /\.(mp3|ogg|oga|wav|flac|webm|m4a|opus)$/i;

export function sonsNeutres() {
  return { volume: 0.8, carillon: true, console: "", evenements: Object.fromEntries(Object.keys(EVENEMENTS_SON).map(k => [k, []])) };
}

/** Nettoie un objet de réglages (import JSON compris). */
export function nettoyerSons(o) {
  const n = sonsNeutres();
  if (!o || typeof o !== "object") return n;
  const v = Number(o.volume);
  if (Number.isFinite(v)) n.volume = Math.max(0, Math.min(1, v));
  if (typeof o.carillon === "boolean") n.carillon = o.carillon;
  if (typeof o.console === "string") n.console = o.console.trim();
  for (const k of Object.keys(n.evenements)) {
    let l = o.evenements?.[k];
    if (typeof l === "string") l = l.split(/[;\n]/);
    if (Array.isArray(l)) n.evenements[k] = l.map(s => String(s).trim()).filter(s => s && AUDIO.test(s));
  }
  return n;
}

export function reglagesSons() {
  try { return nettoyerSons(game.settings.get(ID, "sons")); } catch { return sonsNeutres(); }
}

/** Événement sonore d'une liste d'événements mécaniques (le plus important l'emporte). */
export function evenementSonore(evs) {
  const a = t => evs.find(e => e.type === t);
  if (a("plusDeClone")) return "plusDeClone";
  if (evs.some(e => e.type === "etoile" && e.predecede)) return "dossierClos";
  if (a("clone")) return "clone";
  const acc = a("accreditation");
  if (acc && acc.sens < 0) return "retrogradation";
  if (evs.some(e => e.type === "etoile" && e.apres > e.avant)) return "etoile";
  const xp = a("xp");
  if (xp && xp.apres < xp.avant) return "amende";
  if (evs.some(e => e.type === "aplomb" && e.apres === 0 && e.avant > 0)) return "aplombZero";
  if (acc && acc.sens > 0) return "promotion";
  if (xp && xp.apres > xp.avant) return "xp";
  if (evs.some(e => e.type === "aplomb" && e.apres < e.avant)) return "aplombDepense";
  return null;
}

/** Son à jouer pour un événement : un fichier tiré au hasard, sinon le carillon pour les événements graves. */
export function sonPour(evt, hasard = Math.random) {
  if (!evt) return null;
  const R = reglagesSons();
  const liste = R.evenements[evt] ?? [];
  if (liste.length) return liste[Math.floor(hasard() * liste.length) % liste.length];
  return R.carillon && EVENEMENTS_SON[evt]?.grave ? DING : null;
}

/** Joue un son. tous = diffusé à toute la table. */
export function jouer(src, { tous = true } = {}) {
  if (!src) return;
  const AH = foundry.audio?.AudioHelper ?? globalThis.AudioHelper;
  try { AH.play({ src, volume: reglagesSons().volume, autoplay: true, loop: false }, tous); } catch (e) { console.warn(`${ID} | son`, src, e); }
}

export function enregistrerSons() {
  game.settings.register(ID, "sons", { scope: "world", config: false, type: Object, default: sonsNeutres() });
  game.settings.registerMenu(ID, "sonsMenu", {
    name: "PORD.Sons.Menu", label: "PORD.Sons.Bouton", hint: "PORD.Sons.Aide",
    icon: "fa-solid fa-volume-high", type: FenetreSons, restricted: true,
  });
  game.settings.registerMenu(ID, "consoleMenu", {
    name: "PORD.Console.Menu", label: "PORD.Console.Bouton", hint: "PORD.Console.Aide",
    icon: "fa-solid fa-sliders", type: ConsoleOrdinateur, restricted: true,
  });
  game.keybindings.register(ID, "console", {
    name: "PORD.Console.Raccourci", hint: "PORD.Console.Aide",
    editable: [{ key: "KeyO", modifiers: ["Control", "Shift"] }],
    restricted: true,
    onDown: () => { ouvrirConsole(); return true; },
  });
}

export function ouvrirConsole() {
  if (!game.user.isGM) return;
  const deja = foundry.applications.instances?.get("pord-console");
  if (deja) return deja.bringToFront?.() ?? deja.render(true);
  return new ConsoleOrdinateur().render(true);
}

const FP = () => foundry.applications.apps.FilePicker.implementation;
const nomLisible = chemin => decodeURIComponent(chemin.split("/").pop()).replace(AUDIO, "").replace(/[-_]+/g, " ").trim();

/* ---------------------------------------------------------------------------
   Fenêtre « Sons du jeu »
   ------------------------------------------------------------------------- */
export class FenetreSons extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pord-sons",
    tag: "form",
    classes: ["pord", "pord-libelles", "pord-sons"],
    window: { title: "PORD.Sons.Titre", icon: "fa-solid fa-volume-high", resizable: true },
    position: { width: 680, height: 760 },
    form: { handler: FenetreSons.#enregistrer, closeOnSubmit: true },
    actions: {
      ajouter: FenetreSons.#ajouter,
      ecouter: FenetreSons.#ecouter,
      dossier: FenetreSons.#dossier,
      importer: FenetreSons.#importer,
      exporter: FenetreSons.#exporter,
      neutres: FenetreSons.#neutres,
    },
  };

  static PARTS = { form: { template: `${CHEMIN}/templates/sons.hbs`, scrollable: [".pord-libelles-corps"] } };

  _prepareContext() {
    const R = this._brouillon ?? reglagesSons();
    return {
      R,
      evenements: Object.entries(EVENEMENTS_SON).map(([k, e]) => ({
        cle: k, icone: e.icone, label: loc(`PORD.Sons.Evt.${k}`), grave: e.grave,
        valeur: (R.evenements[k] ?? []).join("\n"), n: (R.evenements[k] ?? []).length,
      })),
    };
  }

  /** Lit le formulaire tel qu'il est affiché (pour ne rien perdre entre deux actions). */
  #lire() {
    const o = foundry.utils.expandObject(new foundry.applications.ux.FormDataExtended(this.element).object);
    return nettoyerSons({ volume: o.volume, carillon: o.carillon, console: o.console, evenements: o.evenements });
  }

  static async #enregistrer(event, form, formData) {
    const o = foundry.utils.expandObject(formData.object);
    await game.settings.set(ID, "sons", nettoyerSons({ volume: o.volume, carillon: o.carillon, console: o.console, evenements: o.evenements }));
    ui.notifications.info(loc("PORD.Sons.Enregistres"));
  }

  static #ajouter(event, el) {
    const cle = el.dataset.cle;
    const R = this.#lire();
    const dernier = R.evenements[cle].at(-1) ?? R.console ?? "";
    new (FP())({
      type: "audio", current: dernier,
      callback: p => { R.evenements[cle].push(p); this._brouillon = nettoyerSons(R); this.render(); },
    }).browse();
  }

  static #ecouter(event, el) {
    const R = this.#lire();
    const src = R.evenements[el.dataset.cle]?.[Math.floor(Math.random() * (R.evenements[el.dataset.cle]?.length || 1))]
      ?? (R.carillon && EVENEMENTS_SON[el.dataset.cle]?.grave ? DING : null);
    if (src) jouer(src, { tous: false });
    else ui.notifications.info(loc("PORD.Sons.Muet"));
  }

  static #dossier() {
    const R = this.#lire();
    new (FP())({
      type: "folder", current: R.console,
      callback: p => { R.console = p; this._brouillon = nettoyerSons(R); this.render(); },
    }).browse();
  }

  static #importer() {
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".json,application/json";
    input.addEventListener("change", async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        this._brouillon = nettoyerSons(JSON.parse(await f.text()));
        this.render();
        ui.notifications.info(loc("PORD.Libelles.Importes"));
      } catch {
        ui.notifications.error(loc("PORD.Sons.FichierInvalide"));
      }
    });
    input.click();
  }

  static #exporter() {
    foundry.utils.saveDataToFile(JSON.stringify(this.#lire(), null, 2), "application/json", "sons-paranoia-ordinateur.json");
  }

  static #neutres() {
    this._brouillon = sonsNeutres();
    this.render();
  }
}

/* ---------------------------------------------------------------------------
   Console de l'Ordinateur (pupitre du MJ)
   ------------------------------------------------------------------------- */
export class ConsoleOrdinateur extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pord-console",
    classes: ["pord", "pord-console"],
    window: { title: "PORD.Console.Titre", icon: "fa-solid fa-sliders", resizable: true },
    position: { width: 560, height: 640 },
    actions: {
      diffuser: ConsoleOrdinateur.#diffuser,
      ecouter: ConsoleOrdinateur.#ecouter,
      dossier: ConsoleOrdinateur.#dossier,
      section: ConsoleOrdinateur.#section,
      recharger: ConsoleOrdinateur.#recharger,
    },
  };

  static PARTS = { corps: { template: `${CHEMIN}/templates/console.hbs`, scrollable: [".pord-console-liste"] } };

  constructor(options) {
    super(options);
    this._section = null;
  }

  async #lister(dossier) {
    if (!dossier) return { sections: [] };
    const source = dossier.startsWith("http") ? "forgevtt" : "data";
    const lire = async d => { try { return await FP().browse(source, d); } catch { return { files: [], dirs: [] }; } };
    const racine = await lire(dossier);
    const sections = [{ id: dossier, nom: nomLisible(dossier) || dossier, sons: racine.files.filter(f => AUDIO.test(f)) }];
    for (const d of racine.dirs ?? []) {
      const r = await lire(d);
      const sons = r.files.filter(f => AUDIO.test(f));
      if (sons.length) sections.push({ id: d, nom: nomLisible(d), sons });
    }
    return { sections: sections.filter(s => s.sons.length) };
  }

  async _prepareContext() {
    const R = reglagesSons();
    this._liste ??= await this.#lister(R.console);
    const sections = this._liste.sections;
    const choisie = sections.find(s => s.id === this._section) ?? sections[0];
    return {
      dossier: R.console,
      sections: sections.map(s => ({ id: s.id, nom: s.nom, n: s.sons.length, active: s === choisie })),
      sons: (choisie?.sons ?? []).map(src => ({ src, nom: nomLisible(src) })),
      vide: !sections.length,
    };
  }

  static #diffuser(event, el) { jouer(el.dataset.src, { tous: true }); el.classList.add("joue"); setTimeout(() => el.classList.remove("joue"), 900); }
  static #ecouter(event, el) { jouer(el.dataset.src, { tous: false }); }
  static #section(event, el) { this._section = el.dataset.id; this.render(); }
  static #recharger() { this._liste = null; this.render(); }

  static #dossier() {
    new (FP())({
      type: "folder", current: reglagesSons().console,
      callback: async p => {
        await game.settings.set(ID, "sons", { ...reglagesSons(), console: p });
        this._liste = null; this._section = null; this.render();
      },
    }).browse();
  }
}
