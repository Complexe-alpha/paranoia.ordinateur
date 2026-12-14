// Classe d'acteur du système (CONFIG.Actor.documentClass).
// Les règles mécaniques sont codées ICI, une seule fois : la fiche, les cartes de tchat,
// les barres de jeton et les macros passent toutes par ces méthodes ou par update(),
// et _preUpdate / _onUpdate appliquent les mêmes bornes, droits, dossier et annonces.
import { ID } from "./commun.mjs";
import * as R from "./regles.mjs";
import { annoncer, texteEvenement } from "./evenements.mjs";

const { getProperty, setProperty } = foundry.utils;

/** Supprime une clé imbriquée « a.b.c » d'un objet de changements (aplati ou non). */
function retirer(obj, chemin) {
  if (chemin in obj) { delete obj[chemin]; return; }
  const parts = chemin.split(".");
  const fin = parts.pop();
  const parent = parts.reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), obj);
  if (parent && typeof parent === "object") delete parent[fin];
}

const lireReglage = (k, defaut) => { try { return game.settings.get(ID, k); } catch { return defaut; } };

/** Champs que seul le MJ (l'Ordinateur) modifie, sauf réglage contraire. */
export const CHAMPS_MJ = ["system.flag.value", "system.accreditation", "system.xp", "system.clonesMax"];

export class ActeurParanoia extends Actor {
  get estClarificateur() { return this.type === "clarificateur"; }

  /** État mécanique résumé (pour comparer avant / après). */
  get etatMecanique() {
    const s = this.system;
    return { moxie: s.moxie.value, moxieMax: s.moxie.max, flag: s.flag.value, xp: s.xp, accreditation: s.accreditation, clone: s.clone, health: s.health.value };
  }

  #verifierMJ() {
    if (game.user.isGM || lireReglage("joueursLibres", false)) return true;
    ui.notifications.warn(game.i18n.localize("PORD.Regle.ReserveMJ"));
    return false;
  }

  /* ---------- Réserve (Aplomb) ---------- */

  /** Change la Réserve de delta. Refuse une dépense supérieure à ce qui reste. */
  async modifierAplomb(delta, { raison = "", silence = false } = {}) {
    if (!this.estClarificateur) return null;
    const r = R.aplombApres(this.system.moxie.value, this.system.moxie.max, delta);
    if (r.manque) {
      ui.notifications.warn(game.i18n.format("PORD.Regle.ReserveInsuffisante", { nom: this.name, champ: this.#L().champs.moxie, n: r.avant }));
      return null;
    }
    // silence : pas de carte d'annonce (la carte du jet montre déjà la dépense), sauf à zéro
    if (r.ecart) await this.update({ "system.moxie.value": r.apres }, { pord: { raison }, pordSilence: silence && r.apres > 0 });
    return r;
  }
  depenserAplomb(n = 1, o) { return this.modifierAplomb(-Math.abs(Number(n) || 1), o); }
  gagnerAplomb(n = 1, o) { return this.modifierAplomb(Math.abs(Number(n) || 1), o); }
  definirAplomb(v, o) { return this.modifierAplomb(R.borner(v, 0, this.system.moxie.max) - this.system.moxie.value, o); }

  /* ---------- Étoiles ---------- */

  /** Ajoute (ou retire si négatif) des étoiles. La 5e rend le clone prédécédé. */
  async ajouterEtoile(n = 1, { raison = "" } = {}) {
    if (!this.estClarificateur || !this.#verifierMJ()) return null;
    const r = R.etoilesApres(this.system.flag.value, n);
    if (r.ecart) await this.update({ "system.flag.value": r.apres }, { pord: { raison } });
    return r;
  }
  retirerEtoile(n = 1, o) { return this.ajouterEtoile(-Math.abs(Number(n) || 1), o); }
  definirEtoiles(v, o) { return this.ajouterEtoile(R.borner(v, 0, R.ETOILES_MAX) - this.system.flag.value, o); }

  /* ---------- XP ---------- */

  /** Crédite des XP (négatif = amende). Les XP ne descendent pas sous 0. */
  async crediterXP(n, { raison = "" } = {}) {
    if (!this.estClarificateur || !this.#verifierMJ()) return null;
    const r = R.xpApres(this.system.xp, n);
    if (r.insuffisant) ui.notifications.warn(game.i18n.format("PORD.Regle.XPInsuffisants", { nom: this.name, n: r.avant }));
    if (r.ecart) await this.update({ "system.xp": r.apres }, { pord: { raison } });
    return r;
  }

  /* ---------- Accréditation ---------- */

  async changerAccreditation(cle, { raison = "" } = {}) {
    if (!this.estClarificateur || !this.#verifierMJ()) return null;
    if (!R.ORDRE_ACCREDITATIONS.includes(cle) || cle === this.system.accreditation) return null;
    const avant = this.system.accreditation;
    await this.update({ "system.accreditation": cle }, { pord: { raison } });
    return { avant, apres: cle, sens: R.sensAccreditation(avant, cle) };
  }
  promouvoir(o) { const c = R.accreditationVoisine(this.system.accreditation, 1); return c ? this.changerAccreditation(c, o) : null; }
  retrograder(o) { const c = R.accreditationVoisine(this.system.accreditation, -1); return c ? this.changerAccreditation(c, o) : null; }

  /* ---------- Clones ---------- */

  /**
   * Active le clone suivant : numéro +1, nom « …-n » mis à jour, Santé et Réserve remises au maximum.
   * @param {object} o { sante: bool, aplomb: bool, etoiles: null|0..5, renommer: bool, raison }
   */
  async passerAuCloneSuivant(o = {}) {
    if (!this.estClarificateur) return null;
    const r = R.cloneSuivant(this.system, o);
    if (!r.ok) {
      ui.notifications.error(game.i18n.format("PORD.Regle.PlusDeClone", { nom: this.name }));
      await annoncer(this, [{ type: "plusDeClone", avant: this.system.clone, apres: this.system.clone }], o.raison);
      return r;
    }
    const ch = { ...r.changements };
    if (ch["system.flag.value"] !== undefined && !game.user.isGM && !lireReglage("joueursLibres", false)) delete ch["system.flag.value"];
    const ancien = this.name;
    const nouveau = o.renommer === false ? ancien : R.nomCloneSuivant(ancien, r.numero);
    if (nouveau !== ancien) {
      ch.name = nouveau;
      if (this.prototypeToken?.name === ancien) ch["prototypeToken.name"] = nouveau;
    }
    await this.update(ch, { pord: { raison: o.raison ?? "", clone: true } });
    // Jetons liés déjà posés sur les scènes (le MJ seul peut les renommer)
    if (nouveau !== ancien && game.user.isGM) {
      for (const scene of game.scenes) {
        const maj = scene.tokens.filter(t => t.actorLink && t.actorId === this.id && t.name === ancien).map(t => ({ _id: t.id, name: nouveau }));
        if (maj.length) await scene.updateEmbeddedDocuments("Token", maj);
      }
    }
    return r;
  }

  /* ---------- Cycle de mise à jour : bornes, droits, dossier ---------- */

  #L() { return game.system.api?.libelles?.() ?? { champs: { moxie: "Réserve", flag: "Étoiles", xp: "XP" }, drapeau: [] }; }

  async _preUpdate(changes, options, user) {
    if ((await super._preUpdate(changes, options, user)) === false) return false;
    if (!this.estClarificateur || options.pordMigration) return;
    const s = this.system;
    const val = c => getProperty(changes, c);

    // 1. Bornes (saisies de la fiche, barres de jeton, macros)
    const max = val("system.moxie.max") ?? s.moxie.max;
    if (val("system.moxie.value") !== undefined) setProperty(changes, "system.moxie.value", R.borner(val("system.moxie.value"), 0, max));
    else if (max < s.moxie.value) setProperty(changes, "system.moxie.value", max);
    if (val("system.flag.value") !== undefined) setProperty(changes, "system.flag.value", R.borner(val("system.flag.value"), 0, R.ETOILES_MAX));
    if (val("system.health.value") !== undefined) setProperty(changes, "system.health.value", R.borner(val("system.health.value"), 0, s.health.max));
    if (val("system.xp") !== undefined) setProperty(changes, "system.xp", Math.max(0, R.borner(val("system.xp"), 0, Number.MAX_SAFE_INTEGER)));
    const cmax = val("system.clonesMax") ?? s.clonesMax;
    if (val("system.clone") !== undefined) setProperty(changes, "system.clone", R.borner(val("system.clone"), 1, cmax));

    // 2. Droits : étoiles, accréditation, XP et nombre de clones sont l'affaire du MJ
    if (!user.isGM && !lireReglage("joueursLibres", false)) {
      let refuse = false;
      for (const c of CHAMPS_MJ) {
        const v = val(c);
        if (v !== undefined && v !== getProperty(this, c)) { retirer(changes, c); refuse = true; }
      }
      if (refuse && user.id === game.user.id) ui.notifications.warn(game.i18n.localize("PORD.Regle.ReserveMJ"));
    }

    // 3. Événements : dossier de surveillance et annonces
    const avant = this.etatMecanique;
    const apres = {
      moxie: val("system.moxie.value") ?? avant.moxie,
      flag: val("system.flag.value") ?? avant.flag,
      xp: val("system.xp") ?? avant.xp,
      accreditation: val("system.accreditation") ?? avant.accreditation,
      clone: val("system.clone") ?? avant.clone,
    };
    const ev = R.evenements(avant, apres);
    if (!ev.length) return;
    const raison = options.pord?.raison ?? "";
    const L = this.#L();
    let hist = foundry.utils.deepClone(this._source.system.historique ?? []);
    for (const e of ev) {
      hist = R.ajouterHistorique(hist, { t: Date.now(), type: e.type, texte: texteEvenement(e, L, raison), auteur: user.name ?? "" });
    }
    setProperty(changes, "system.historique", hist);
    options.pordEvenements ??= {};
    options.pordEvenements[this.id] = ev;
  }

  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    const ev = options.pordEvenements?.[this.id];
    if (userId !== game.user.id || !ev?.length || options.pordSilence) return;
    annoncer(this, ev, options.pord?.raison ?? "", { muet: !!options.pord?.muet });
  }
}
