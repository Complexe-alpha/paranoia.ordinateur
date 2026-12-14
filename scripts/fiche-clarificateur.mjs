// Fiche de Clarificateur (ActorSheetV2), habillage « terminal du Complexe Alpha ».
import { ID, CHEMIN, ACCREDITATIONS, texteSeuil, borne, texteBrut } from "./commun.mjs";
import { libelles, STRUCTURE } from "./libelles.mjs";
import { ouvrirJet } from "./jet.mjs";
import { dialogueXP, dialogueClone } from "./dialogues.mjs";

const peutMJ = () => { try { return game.user.isGM || game.settings.get(ID, "joueursLibres"); } catch { return game.user.isGM; } };
const ICONES_HISTO = {
  aplomb: "fa-solid fa-circle-half-stroke", etoile: "fa-solid fa-star", xp: "fa-solid fa-coins",
  accreditation: "fa-solid fa-id-badge", clone: "fa-solid fa-person-rays",
};

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;
const T = p => `${CHEMIN}/templates/fiche/${p}.hbs`;

export class FicheClarificateur extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["pord", "pord-fiche", "clarificateur"],
    position: { width: 760, height: 820 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      sante: FicheClarificateur.#sante,
      etoiles: FicheClarificateur.#etoiles,
      aplomb: FicheClarificateur.#aplomb,
      jet: FicheClarificateur.#jet,
      attribut: FicheClarificateur.#attribut,
      portrait: FicheClarificateur.#portrait,
      objetCreer: FicheClarificateur.#objetCreer,
      objetOuvrir: FicheClarificateur.#objetOuvrir,
      objetSupprimer: FicheClarificateur.#objetSupprimer,
      objetJet: FicheClarificateur.#objetJet,
      cloneSuivant: FicheClarificateur.#cloneSuivant,
      xp: FicheClarificateur.#xp,
      promouvoir: FicheClarificateur.#promouvoir,
      retrograder: FicheClarificateur.#retrograder,
    },
  };

  static PARTS = {
    entete: { template: T("entete") },
    onglets: { template: T("onglets") },
    competences: { template: T("competences"), scrollable: [""] },
    equipement: { template: T("equipement"), scrollable: [""] },
    mission: { template: T("mission"), scrollable: [""] },
    dossier: { template: T("dossier"), scrollable: [""] },
    secret: { template: T("secret"), scrollable: [""] },
  };

  static TABS = {
    primary: {
      tabs: [
        { id: "competences", icon: "fa-solid fa-microchip", label: "PORD.Onglet.Competences" },
        { id: "equipement", icon: "fa-solid fa-toolbox", label: "PORD.Onglet.Equipement" },
        { id: "mission", icon: "fa-solid fa-clipboard-list", label: "PORD.Onglet.Mission" },
        { id: "dossier", icon: "fa-solid fa-folder-open", label: "PORD.Onglet.Dossier" },
        { id: "secret", icon: "fa-solid fa-user-secret", label: "PORD.Onglet.Secret" },
      ],
      initial: "competences",
    },
  };

  get title() { return this.actor.name; }

  _configureRenderParts(options) {
    const parts = super._configureRenderParts(options);
    // La face cachée n'est montrée qu'au propriétaire et au MJ
    if (!this.actor.isOwner) delete parts.secret;
    return parts;
  }

  _prepareTabs(group) {
    const tabs = super._prepareTabs(group);
    if (!this.actor.isOwner) delete tabs.secret;
    return tabs;
  }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const actor = this.actor;
    const s = actor.system;
    const L = libelles();
    const acc = ACCREDITATIONS[s.accreditation] ?? ACCREDITATIONS.rouge;
    Object.assign(ctx, {
      actor, system: s, L, ID,
      editable: this.isEditable,
      mj: game.user.isGM,
      peutMJ: this.isEditable && peutMJ(),
      clonePossible: this.isEditable && s.clone < s.clonesMax,
      historique: [...(s.historique ?? [])].reverse().map(h => ({
        ...h, icone: ICONES_HISTO[h.type] ?? "fa-solid fa-circle-info",
        date: h.t ? new Date(h.t).toLocaleString(game.i18n.lang, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "",
      })),
      proprietaire: actor.isOwner,
      acc,
      accreditations: Object.entries(ACCREDITATIONS).map(([k, a]) => ({ k, label: a.label, choisi: k === s.accreditation })),
      tabs: this._prepareTabs("primary"),
      clones: Array.from({ length: s.clonesMax }, (_, i) => ({ n: i + 1, mort: i + 1 < s.clone, actuel: i + 1 === s.clone })),
      sante: Array.from({ length: s.health.max + 1 }, (_, i) => s.health.max - i).map(v => ({
        v, label: L.sante[v] ?? String(v), actif: v === s.health.value, rempli: v <= s.health.value,
      })),
      santeStatut: L.sante[s.health.value] ?? "",
      etoiles: Array.from({ length: 5 }, (_, i) => ({ n: i + 1, active: i < s.flag.value })),
      drapeauStatut: L.drapeau[s.flag.value] ?? "",
      seuil: texteSeuil(s.seuilOeil),
      aplomb: Array.from({ length: s.moxie.max }, (_, i) => ({ n: i + 1, plein: i < s.moxie.value })),
      arme: this._attributArme ? { cle: this._attributArme, label: L.attributs[this._attributArme] } : null,
      attributs: Object.entries(STRUCTURE).map(([a, comps]) => ({
        cle: a, label: L.attributs[a], value: s.abilities[a].value, arme: a === this._attributArme,
        competences: comps.map(c => {
          const value = s.abilities[a].skills[c].value;
          const node = s.node(this._attributArme ?? a, c);
          return { cle: c, label: L.competences[c], value, node, negatif: node < 0 };
        }),
      })),
      objets: actor.items.filter(i => i.type === "equipement").map(i => ({
        id: i.id, nom: i.name, img: i.img, niveau: i.system.level,
        acc: ACCREDITATIONS[i.system.clearance] ?? ACCREDITATIONS.rouge, assigne: i.system.assigned,
      })),
      objectifsMission: texteBrut(s.missionObjectives), equipementMission: texteBrut(s.assignedGear),
      champsSecrets: ["secretSociety", "mutantPower", "secretObjective", "aliases", "secretSocietyFavors",
        "serviceGroupFavors", "treasonousGear", "evidence", "notes"].map(k => ({
        k, label: game.i18n.localize(`PORD.Secret.${k}`), value: texteBrut(s.secrets[k]),
      })),
    });
    return ctx;
  }

  async _preparePartContext(partId, ctx, options) {
    ctx = await super._preparePartContext(partId, ctx, options);
    if (ctx.tabs?.[partId]) ctx.tab = ctx.tabs[partId];
    return ctx;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    // La fenêtre entière prend la couleur de l'accréditation
    const acc = ACCREDITATIONS[this.actor.system.accreditation] ?? ACCREDITATIONS.rouge;
    const st = this.element.style;
    st.setProperty("--acc", acc.couleur); st.setProperty("--acc-texte", acc.texte);
    st.setProperty("--acc-fonce", acc.fonce ?? acc.couleur); st.setProperty("--acc-vif", acc.vif ?? acc.couleur);
    this.element.dataset.accreditation = this.actor.system.accreditation;
    // Glisser-déposer d'objets, seulement si Foundry ne le gère pas déjà
    if (typeof ActorSheetV2.prototype._onDropItem !== "function" && this.isEditable && !this._dropBranche) {
      this._dropBranche = true;
      this.element.addEventListener("dragover", e => e.preventDefault());
      this.element.addEventListener("drop", e => this.#deposer(e));
    }
  }

  async #deposer(event) {
    const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
    if (data?.type !== "Item") return;
    const item = await Item.implementation.fromDropData(data);
    if (!item || item.parent === this.actor) return;
    await this.actor.createEmbeddedDocuments("Item", [item.toObject()]);
  }

  /* ---------- Actions ---------- */
  static async #sante(event, el) {
    const v = borne(el.dataset.valeur, 0, this.actor.system.health.max);
    await this.actor.update({ "system.health.value": v });
  }

  // Étoiles et Réserve passent par les méthodes de l'acteur (règles, dossier, annonces)
  static async #etoiles(event, el) {
    const n = Number(el.dataset.valeur);
    const actuel = this.actor.system.flag.value;
    await this.actor.definirEtoiles(n === actuel ? n - 1 : n);
  }

  static async #aplomb(event, el) {
    const n = Number(el.dataset.valeur);
    const actuel = this.actor.system.moxie.value;
    await this.actor.definirAplomb(n === actuel ? n - 1 : n);
  }

  static #cloneSuivant() { if (this.isEditable) dialogueClone(this.actor); }
  static #xp() { if (this.isEditable) dialogueXP(this.actor); }
  static #promouvoir() { if (this.isEditable) this.actor.promouvoir(); }
  static #retrograder() { if (this.isEditable) this.actor.retrograder(); }

  // Jet comme sur la feuille : clic sur un Attribut (il reste « armé »), puis clic sur
  // n'importe quelle Compétence → fenêtre de jet préremplie. Re-clic sur l'Attribut = jet d'Attribut seul.
  static #attribut(event, el) {
    const a = el.dataset.attribut;
    if (this._attributArme === a) {
      this._attributArme = null;
      this.render({ parts: ["competences"] });
      ouvrirJet(this.actor, { attribut: a, competence: "" });
      return;
    }
    this._attributArme = a;
    this.render({ parts: ["competences"] });
  }

  static #jet(event, el) {
    const attribut = this._attributArme ?? el.dataset.attribut;
    if (this._attributArme) { this._attributArme = null; this.render({ parts: ["competences"] }); }
    ouvrirJet(this.actor, { attribut, competence: el.dataset.competence });
  }

  static #objetJet(event, el) {
    ouvrirJet(this.actor, { objetId: el.closest("[data-item-id]")?.dataset.itemId });
  }

  static #portrait() {
    if (!this.isEditable) return;
    const FP = foundry.applications.apps.FilePicker.implementation;
    new FP({ type: "image", current: this.actor.img, callback: p => this.actor.update({ img: p }) }).browse();
  }

  static async #objetCreer() {
    const [item] = await this.actor.createEmbeddedDocuments("Item", [{
      name: game.i18n.localize("PORD.Objet.Nouveau"), type: "equipement",
    }]);
    item?.sheet.render(true);
  }

  static #objetOuvrir(event, el) {
    this.actor.items.get(el.closest("[data-item-id]")?.dataset.itemId)?.sheet.render(true);
  }

  static async #objetSupprimer(event, el) {
    const item = this.actor.items.get(el.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: game.i18n.localize("PORD.Objet.Supprimer") },
      content: `<p>${game.i18n.format("PORD.Objet.SupprimerConfirmer", { nom: foundry.utils.escapeHTML?.(item.name) ?? item.name })}</p>`,
    });
    if (ok) await item.delete();
  }
}
