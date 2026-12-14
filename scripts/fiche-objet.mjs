// Fiche d'équipement (ItemSheetV2), même habillage que la fiche de Clarificateur.
import { CHEMIN, ACCREDITATIONS, texteBrut } from "./commun.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class FicheEquipement extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["pord", "pord-fiche", "pord-objet"],
    position: { width: 520, height: 560 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: { image: FicheEquipement.#image },
  };

  static PARTS = { corps: { template: `${CHEMIN}/templates/fiche/objet.hbs`, scrollable: [""] } };

  get title() { return this.item.name; }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.item.system;
    return Object.assign(ctx, {
      item: this.item, system: s,
      description: texteBrut(s.description), succes: texteBrut(s.success), trahison: texteBrut(s.treason), editable: this.isEditable,
      acc: ACCREDITATIONS[s.clearance] ?? ACCREDITATIONS.rouge,
      accreditations: Object.entries(ACCREDITATIONS).map(([k, a]) => ({ k, label: a.label, choisi: k === s.clearance })),
    });
  }

  static #image() {
    if (!this.isEditable) return;
    const FP = foundry.applications.apps.FilePicker.implementation;
    new FP({ type: "image", current: this.item.img, callback: p => this.item.update({ img: p }) }).browse();
  }
}
