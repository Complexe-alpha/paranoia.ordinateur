// Migrations de données.
// 1) Conversions « à la volée » (pures, testables sous Node) appelées par migrateData des modèles :
//    elles réparent une donnée ancienne ou importée au moment où Foundry la charge.
// 2) Migration du monde (MJ, au chargement) : enregistre ces conversions dans la base
//    pour chaque acteur, objet, jeton non lié et compendium du monde, puis note le numéro de schéma.
import { ORDRE_ACCREDITATIONS, ETOILES_MAX, SANTE_MAX, borner } from "./regles.mjs";

export const SCHEMA = 2;                    // 1 = 0.1.x, 2 = 0.2.0
const ID = "paranoia-ordinateur";

const ALIAS = {
  ir: "infrarouge", infrared: "infrarouge", infra: "infrarouge",
  r: "rouge", red: "rouge",
  o: "orange",
  y: "jaune", j: "jaune", yellow: "jaune",
  g: "vert", green: "vert",
  b: "bleu", blue: "bleu",
  i: "indigo",
  v: "violet",
  u: "ultraviolet", uv: "ultraviolet",
};

/** « RED », « Rouge », « R », « ultra-violet »… → clé interne, ou null. */
export function normaliserAccreditation(v) {
  if (typeof v !== "string") return null;
  const k = v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");
  if (ORDRE_ACCREDITATIONS.includes(k)) return k;
  return ALIAS[k] ?? null;
}

const estNombre = v => v !== "" && v !== null && v !== undefined && Number.isFinite(Number(v));

/** Ressource {value, max} : accepte un simple nombre ou des chaînes. */
function ressource(src, cle, plafond, maxForce) {
  const r = src[cle];
  if (r === undefined) return;
  if (typeof r !== "object" || r === null) {
    if (!estNombre(r)) { delete src[cle]; return; }
    src[cle] = { value: borner(r, 0, plafond) };
  }
  const o = src[cle];
  if (o.max !== undefined) o.max = estNombre(o.max) ? borner(o.max, 0, plafond) : undefined;
  if (o.max === undefined) delete o.max;
  if (maxForce !== undefined) o.max = maxForce;
  if (o.value !== undefined) {
    if (!estNombre(o.value)) delete o.value;
    else o.value = borner(o.value, 0, o.max ?? plafond);
  }
  if (o.min !== undefined) o.min = 0;
}

/** Données « system » d'un Clarificateur : répare sans rien inventer. Modifie et renvoie source. */
export function migrerClarificateur(source) {
  if (!source || typeof source !== "object") return source;
  ressource(source, "health", SANTE_MAX, undefined);
  ressource(source, "flag", ETOILES_MAX, ETOILES_MAX);
  ressource(source, "moxie", 20, undefined);
  if (source.xp !== undefined) source.xp = estNombre(source.xp) ? Math.max(0, Math.trunc(Number(source.xp))) : 0;
  for (const k of ["clone", "clonesMax"]) {
    if (source[k] !== undefined) source[k] = estNombre(source[k]) ? borner(source[k], 1, 99) : 1;
  }
  if (source.clone !== undefined && source.clonesMax !== undefined && source.clone > source.clonesMax) source.clonesMax = source.clone;
  if (source.accreditation !== undefined) {
    source.accreditation = normaliserAccreditation(source.accreditation) ?? "rouge";
  }
  // Ancien champ éventuel « clearance » sur l'acteur
  if (source.accreditation === undefined && source.clearance !== undefined) {
    const a = normaliserAccreditation(source.clearance);
    if (a) source.accreditation = a;
  }
  if (source.abilities && typeof source.abilities === "object") {
    for (const a of Object.values(source.abilities)) {
      if (!a || typeof a !== "object") continue;
      if (a.value !== undefined) a.value = estNombre(a.value) ? borner(a.value, 0, 5) : 0;
      for (const c of Object.values(a.skills ?? {})) {
        if (c && typeof c === "object" && c.value !== undefined) c.value = estNombre(c.value) ? borner(c.value, -5, 5) : 0;
      }
    }
  }
  if (source.historique !== undefined && !Array.isArray(source.historique)) source.historique = [];
  return source;
}

/** Données « system » d'un Équipement. */
export function migrerEquipement(source) {
  if (!source || typeof source !== "object") return source;
  if (source.level !== undefined) source.level = estNombre(source.level) ? borner(source.level, -5, 5) : 0;
  if (source.clearance !== undefined) source.clearance = normaliserAccreditation(source.clearance) ?? "rouge";
  if (source.assigned !== undefined && typeof source.assigned !== "boolean") {
    source.assigned = source.assigned === "true" || source.assigned === 1 || source.assigned === "1";
  }
  return source;
}

/* ---------------------------------------------------------------------------
   Migration du monde (exécutée par le MJ actif au chargement)
   ------------------------------------------------------------------------- */

/** Mise à jour à enregistrer pour un acteur (données déjà converties par migrateData). */
function majActeur(actor) {
  const maj = { _id: actor.id, [`flags.${ID}.schema`]: SCHEMA };
  if (actor.type === "clarificateur") maj.system = actor.toObject().system;
  return maj;
}

/** Objets portés par une liste d'acteurs (mis à jour acteur par acteur). */
async function migrerObjetsPortes(actors, pack) {
  let n = 0;
  for (const a of actors) {
    const items = a.items.filter(i => i.type === "equipement").map(majObjet);
    if (!items.length) continue;
    await a.updateEmbeddedDocuments("Item", items, { diff: false, pordMigration: true, ...(pack ? { pack } : {}) });
    n += items.length;
  }
  return n;
}

function majObjet(item) {
  return { _id: item.id, system: item.toObject().system, [`flags.${ID}.schema`]: SCHEMA };
}

export function schemaDuMonde() {
  try { return game.settings.get(ID, "schema") ?? 1; } catch { return 1; }
}

export function enregistrerReglageSchema() {
  game.settings.register(ID, "schema", { scope: "world", config: false, type: Number, default: 0 });
}

/**
 * Migre tout le monde. Sans danger si relancée. Renvoie le nombre de documents mis à jour.
 * @param {object} [o] { force: true } pour relancer même si le schéma est à jour
 */
export async function migrerMonde(o = {}) {
  if (!game.user.isGM) return 0;
  const actuel = game.settings.get(ID, "schema");
  // Monde neuf : rien à convertir
  if (!o.force && actuel === 0 && !game.actors.size && !game.items.size) {
    await game.settings.set(ID, "schema", SCHEMA);
    return 0;
  }
  if (!o.force && actuel >= SCHEMA) return 0;

  const avis = ui.notifications.info(game.i18n.format("PORD.Migration.EnCours", { version: game.system.version }), { permanent: true });
  let total = 0;
  const essai = async (libelle, f) => {
    try { total += (await f()) ?? 0; } catch (e) { console.error(`${ID} | migration ${libelle}`, e); }
  };

  // Acteurs du monde
  await essai("acteurs", async () => {
    const maj = game.actors.map(majActeur);
    if (maj.length) await Actor.implementation.updateDocuments(maj, { diff: false, recursive: true, pordMigration: true });
    return maj.length + await migrerObjetsPortes(game.actors);
  });
  // Objets du monde
  await essai("objets", async () => {
    const maj = game.items.filter(i => i.type === "equipement").map(majObjet);
    if (maj.length) await Item.implementation.updateDocuments(maj, { diff: false, pordMigration: true });
    return maj.length;
  });
  // Jetons non liés (leurs différences propres)
  for (const scene of game.scenes) {
    await essai(`scène ${scene.name}`, async () => {
      const maj = [];
      for (const t of scene.tokens) {
        if (t.actorLink || !t.actor || t.actor.type !== "clarificateur") continue;
        const delta = t.delta?.toObject?.() ?? {};
        if (delta.system) maj.push({ _id: t.id, "delta.system": migrerClarificateur(delta.system) });
      }
      if (maj.length) await scene.updateEmbeddedDocuments("Token", maj, { pordMigration: true });
      return maj.length;
    });
  }
  // Compendiums du monde (non verrouillés)
  for (const pack of game.packs) {
    if (pack.metadata.packageType !== "world" || pack.locked) continue;
    if (!["Actor", "Item"].includes(pack.documentName)) continue;
    await essai(`compendium ${pack.collection}`, async () => {
      const docs = await pack.getDocuments();
      const maj = pack.documentName === "Actor" ? docs.map(majActeur) : docs.filter(i => i.type === "equipement").map(majObjet);
      if (maj.length) await pack.documentClass.updateDocuments(maj, { pack: pack.collection, diff: false, pordMigration: true });
      return maj.length + (pack.documentName === "Actor" ? await migrerObjetsPortes(docs) : 0);
    });
  }

  await game.settings.set(ID, "schema", SCHEMA);
  avis?.remove?.();
  ui.notifications.info(game.i18n.format("PORD.Migration.Terminee", { n: total, version: game.system.version }), { permanent: true });
  console.log(`${ID} | migration vers le schéma ${SCHEMA} : ${total} document(s)`);
  return total;
}
