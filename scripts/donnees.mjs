// Modèles de données. Les noms de champs reprennent ceux du système « paranoia »
// (health, flag, moxie, xp, abilities.*.skills.*, secrets.*) pour que la conversion
// des acteurs existants soit une simple copie. Aucun libellé n'est stocké ici.
import { ACCREDITATIONS, seuilOeil, accreditationDuNom, cloneDuNom } from "./commun.mjs";
import { STRUCTURE } from "./libelles.mjs";
import { migrerClarificateur, migrerEquipement } from "./migration.mjs";

const { SchemaField, NumberField, StringField, BooleanField, ArrayField } = foundry.data.fields;

const entier = (initial, min, max) => new NumberField({ required: true, integer: true, initial, min, max, nullable: false });
const ressource = (value, max, plafond) => new SchemaField({
  min: entier(0, 0, 0),
  value: entier(value, 0, plafond),
  max: entier(max, 0, plafond),
});
const texte = () => new StringField({ required: true, blank: true, initial: "" });

export class ClarificateurData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const abilities = {};
    for (const [a, comps] of Object.entries(STRUCTURE)) {
      const skills = {};
      for (const c of comps) skills[c] = new SchemaField({ value: entier(0, -5, 5) });
      abilities[a] = new SchemaField({ value: entier(0, 0, 5), skills: new SchemaField(skills) });
    }
    return {
      health: ressource(4, 4, 4),
      flag: ressource(0, 5, 5),
      moxie: ressource(8, 8, 20),
      xp: entier(0, 0, undefined),
      accreditation: new StringField({ required: true, initial: "rouge", choices: Object.keys(ACCREDITATIONS) }),
      clone: entier(1, 1, 99),
      clonesMax: entier(6, 1, 99),
      serviceGroup: texte(),
      team: texte(),
      mbd: texte(),
      treasonButton: texte(),
      violenceButton: texte(),
      abilities: new SchemaField(abilities),
      missionObjectives: texte(),
      // Dossier de surveillance : derniers événements (Réserve, étoiles, XP, accréditation, clones)
      historique: new ArrayField(new SchemaField({
        t: new NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        type: texte(),
        texte: texte(),
        auteur: texte(),
      }), { required: true, initial: [] }),
      assignedGear: texte(),
      secrets: new SchemaField({
        aliases: texte(),
        secretObjective: texte(),
        serviceGroupFavors: texte(),
        secretSociety: texte(),
        mutantPower: texte(),
        secretSocietyFavors: texte(),
        treasonousGear: texte(),
        evidence: texte(),
        notes: texte(),
      }),
    };
  }

  static migrateData(source) {
    migrerClarificateur(source);
    return super.migrateData(source);
  }

  prepareDerivedData() {
    // Attribut = nombre de ses compétences strictement positives (calcul automatique)
    for (const a of Object.values(this.abilities)) {
      a.saisi = a.value;
      a.value = Object.values(a.skills).filter(c => c.value > 0).length;
    }
    this.blessures = Math.max(0, this.health.max - this.health.value);
    this.seuilOeil = seuilOeil(this.flag.value);
    this.predecede = this.flag.value >= 5;
    this.clonesRestants = Math.max(0, this.clonesMax - this.clone);
  }

  /** NODE de base d'un couple attribut / compétence (n'importe lesquels), blessures comprises. */
  node(attribut, competence) {
    const a = this.abilities[attribut]?.value ?? 0;
    const groupe = Object.values(this.abilities).find(g => g.skills?.[competence]);
    const c = groupe?.skills[competence].value ?? 0;
    return a + c - this.blessures;
  }

  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);
    if (allowed === false) return false;
    const nom = this.parent?.name;
    const maj = {};
    if (!foundry.utils.hasProperty(data, "system.accreditation")) {
      const acc = accreditationDuNom(nom);
      if (acc) maj["system.accreditation"] = acc;
    }
    if (!foundry.utils.hasProperty(data, "system.clone")) {
      const n = cloneDuNom(nom);
      if (n) maj["system.clone"] = n;
    }
    if (Object.keys(maj).length) this.parent.updateSource(maj);
  }
}

export class EquipementData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: texte(),
      level: entier(0, -5, 5),
      clearance: new StringField({ required: true, initial: "rouge", choices: Object.keys(ACCREDITATIONS) }),
      success: texte(),
      treason: texte(),
      assigned: new BooleanField({ initial: false }),
    };
  }

  static migrateData(source) {
    migrerEquipement(source);
    return super.migrateData(source);
  }
}
