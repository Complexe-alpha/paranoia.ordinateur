// Petites fenêtres partagées par la fiche, les cartes de tchat et les macros.
import { ETOILES_MAX } from "./regles.mjs";

const { DialogV2 } = foundry.applications.api;
const loc = k => game.i18n.localize(k);
const fmt = (k, d) => game.i18n.format(k, d);
const esc = s => foundry.utils.escapeHTML?.(String(s ?? "")) ?? String(s ?? "");
const lire = form => new foundry.applications.ux.FormDataExtended(form).object;

/** Créditer des XP (ou infliger une amende) avec un motif. */
export async function dialogueXP(actor, { raison = "", n = "" } = {}) {
  const L = game.system.api.libelles();
  const choix = [-100, -50, -10, 10, 50, 100];
  const content = `
    <div class="pord-mini-form">
      <p class="pord-aide">${fmt("PORD.XP.Aide", { nom: esc(actor.name), champ: esc(L.champs.xp), n: actor.system.xp })}</p>
      <div class="pord-raccourcis">${choix.map(c => `<button type="button" data-pord-xp="${c}" class="${c < 0 ? "moins" : "plus"}">${c > 0 ? "+" : "−"}${Math.abs(c)}</button>`).join("")}</div>
      <label class="pord-bloc"><span>${esc(L.champs.xp)}</span><input type="number" name="n" value="${esc(n)}" step="1" autofocus></label>
      <label class="pord-bloc"><span>${loc("PORD.XP.Motif")}</span><input type="text" name="raison" value="${esc(raison)}" placeholder="${loc("PORD.XP.MotifAide")}"></label>
    </div>`;
  const res = await DialogV2.wait({
    window: { title: fmt("PORD.XP.Titre", { nom: actor.name, champ: L.champs.xp }), icon: "fa-solid fa-coins" },
    classes: ["pord", "pord-dialogue-mini"],
    position: { width: 400 },
    content,
    rejectClose: false,
    buttons: [
      { action: "ok", label: "PORD.XP.Valider", icon: "fa-solid fa-check", default: true, callback: (e, b) => lire(b.form) },
      { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    ],
    render: (event, dialog) => {
      const el = dialog?.element ?? dialog;
      el.querySelectorAll("[data-pord-xp]").forEach(b => b.addEventListener("click", () => {
        const i = el.querySelector('input[name="n"]');
        i.value = (Number(i.value) || 0) + Number(b.dataset.pordXp);
      }));
    },
  });
  if (!res || typeof res !== "object" || !Number(res.n)) return null;
  return actor.crediterXP(Number(res.n), { raison: res.raison ?? "" });
}

/** Passer au clone suivant, avec ce qu'on remet à neuf. */
export async function dialogueClone(actor) {
  const s = actor.system;
  if (s.clone >= s.clonesMax) {
    await DialogV2.prompt({
      window: { title: loc("PORD.Clone.Suivant"), icon: "fa-solid fa-skull" },
      classes: ["pord", "pord-dialogue-mini"],
      content: `<p class="pord-alerte-texte">${fmt("PORD.Regle.PlusDeClone", { nom: esc(actor.name) })}</p>`,
      rejectClose: false,
    });
    return null;
  }
  const L = game.system.api.libelles();
  const mj = game.user.isGM;
  const options = [`<option value="">${fmt("PORD.Clone.EtoilesGarder", { n: s.flag.value })}</option>`]
    .concat(Array.from({ length: ETOILES_MAX }, (_, i) => `<option value="${i}">${fmt("PORD.Clone.EtoilesMettre", { n: i })}</option>`));
  const content = `
    <div class="pord-mini-form">
      <div class="pord-clone-annonce"><b>${fmt("PORD.Clone.Annonce", { avant: s.clone, apres: s.clone + 1 })}</b>
        <small>${fmt("PORD.Evt.ClonesRestants", { n: s.clonesMax - s.clone - 1 })}</small></div>
      <label class="pord-case-ligne"><input type="checkbox" name="sante" checked> ${fmt("PORD.Clone.RemettreMax", { champ: esc(L.champs.health) })}</label>
      <label class="pord-case-ligne"><input type="checkbox" name="aplomb" checked> ${fmt("PORD.Clone.RemettreMax", { champ: esc(L.champs.moxie) })}</label>
      <label class="pord-case-ligne"><input type="checkbox" name="renommer" checked> ${loc("PORD.Clone.Renommer")}</label>
      ${mj ? `<label class="pord-bloc"><span>${esc(L.champs.flag)}</span><select name="etoiles">${options.join("")}</select></label>` : ""}
      <label class="pord-bloc"><span>${loc("PORD.XP.Motif")}</span><input type="text" name="raison" placeholder="${loc("PORD.Clone.MotifAide")}"></label>
    </div>`;
  const res = await DialogV2.wait({
    window: { title: fmt("PORD.Clone.Titre", { nom: actor.name }), icon: "fa-solid fa-person-rays" },
    classes: ["pord", "pord-dialogue-mini"],
    position: { width: 420 },
    content,
    rejectClose: false,
    buttons: [
      { action: "ok", label: "PORD.Clone.Activer", icon: "fa-solid fa-person-rays", default: true, callback: (e, b) => lire(b.form) },
      { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    ],
  });
  if (!res || typeof res !== "object") return null;
  return actor.passerAuCloneSuivant({
    sante: !!res.sante, aplomb: !!res.aplomb, renommer: !!res.renommer,
    etoiles: res.etoiles === "" || res.etoiles === undefined || res.etoiles === null ? null : Number(res.etoiles),
    raison: res.raison ?? "",
  });
}

/** Choisir une accréditation (MJ). */
export async function dialogueAccreditation(actor) {
  const { ACCREDITATIONS } = await import("./commun.mjs");
  const opts = Object.entries(ACCREDITATIONS).map(([k, a]) =>
    `<option value="${k}" ${k === actor.system.accreditation ? "selected" : ""}>${a.label}</option>`).join("");
  const res = await DialogV2.wait({
    window: { title: fmt("PORD.Acc.Titre", { nom: actor.name }), icon: "fa-solid fa-id-badge" },
    classes: ["pord", "pord-dialogue-mini"],
    position: { width: 380 },
    content: `<div class="pord-mini-form">
      <label class="pord-bloc"><span>${loc("PORD.Fiche.Accreditation")}</span><select name="acc">${opts}</select></label>
      <label class="pord-bloc"><span>${loc("PORD.XP.Motif")}</span><input type="text" name="raison"></label></div>`,
    rejectClose: false,
    buttons: [
      { action: "ok", label: "PORD.XP.Valider", icon: "fa-solid fa-check", default: true, callback: (e, b) => lire(b.form) },
      { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    ],
  });
  if (!res || typeof res !== "object") return null;
  return actor.changerAccreditation(res.acc, { raison: res.raison ?? "" });
}
