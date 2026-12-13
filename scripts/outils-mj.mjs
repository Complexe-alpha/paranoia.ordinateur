// Outils du MJ (l'Ordinateur), appelés par les macros du compendium « Macros de l'Ordinateur ».
// Tout passe par la classe d'acteur : mêmes bornes, mêmes droits, mêmes annonces que la fiche.
import { ID, ACCREDITATIONS, texteSeuil } from "./commun.mjs";
import { ETOILES_MAX } from "./regles.mjs";
import { reglagesSons, jouer, ouvrirConsole } from "./sons.mjs";
import { dialogueClone } from "./dialogues.mjs";
import { DING } from "./commun.mjs";

const { DialogV2 } = foundry.applications.api;
const loc = k => game.i18n.localize(k);
const fmt = (k, d) => game.i18n.format(k, d);
const esc = s => foundry.utils.escapeHTML?.(String(s ?? "")) ?? String(s ?? "");
const lire = form => new foundry.applications.ux.FormDataExtended(form).object;
const L = () => game.system.api.libelles();
const ORDI = () => ({ alias: loc("PORD.Evt.Ordinateur") });

/** Clarificateurs du monde, triés par nom. */
export const clarificateurs = () => game.actors.filter(a => a.type === "clarificateur").sort((a, b) => a.name.localeCompare(b.name));

/** Clarificateurs des jetons sélectionnés. */
function selection() {
  const ids = new Set((canvas?.tokens?.controlled ?? []).map(t => t.actor?.id).filter(Boolean));
  return clarificateurs().filter(a => ids.has(a.id));
}

function mjSeul() {
  if (game.user.isGM) return true;
  ui.notifications.warn(loc("PORD.Outils.MJSeul"));
  return false;
}

/** Cases à cocher des Clarificateurs (jetons sélectionnés cochés). */
function casesClarificateurs(cochees) {
  const liste = clarificateurs();
  if (!liste.length) return `<p class="pord-aide">${loc("PORD.Outils.AucunClarificateur")}</p>`;
  const sel = new Set(cochees.map(a => a.id));
  return `<div class="pord-outil-cibles">${liste.map(a => `
    <label class="pord-outil-cible"><input type="checkbox" name="cible.${a.id}" ${sel.has(a.id) ? "checked" : ""}>
      <img src="${esc(a.img)}" alt=""><span>${esc(a.name)}</span></label>`).join("")}</div>`;
}

const ciblesDe = res => clarificateurs().filter(a => res[`cible.${a.id}`]);

/** Cases à cocher des joueurs. */
function casesJoueurs(nom = "joueur") {
  const liste = game.users.filter(u => !u.isGM);
  if (!liste.length) return `<p class="pord-aide">${loc("PORD.Outils.AucunJoueur")}</p>`;
  return `<div class="pord-outil-cibles">${liste.map(u => `
    <label class="pord-outil-cible"><input type="checkbox" name="${nom}.${u.id}">
      <span class="pord-outil-pastille" style="background:${esc(u.color?.css ?? u.color ?? "#888")}"></span>
      <span>${esc(u.name)}${u.character ? ` <small>(${esc(u.character.name)})</small>` : ""}</span></label>`).join("")}</div>`;
}
const joueursDe = (res, nom = "joueur") => game.users.filter(u => !u.isGM && res[`${nom}.${u.id}`]);

async function fenetre({ titre, icone, content, ok, largeur = 460, render }) {
  return DialogV2.wait({
    window: { title: titre, icon: icone },
    classes: ["pord", "pord-dialogue-mini", "pord-outil"],
    position: { width: largeur },
    content: `<div class="pord-mini-form">${content}</div>`,
    rejectClose: false,
    render,
    buttons: [
      { action: "ok", label: ok, icon: "fa-solid fa-check", default: true, callback: (e, b) => lire(b.form) },
      { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    ],
  }).then(r => (r && typeof r === "object" ? r : null));
}

/** Fichiers sonores déjà branchés dans « Sons du jeu » (sans doublon). */
function sonsConnus() {
  const R = reglagesSons();
  return [...new Set(Object.values(R.evenements).flat())];
}
const nomFichier = s => decodeURIComponent(String(s).split("/").pop()).replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ");

/** Joue un son chez certains utilisateurs seulement (ou tous). */
function jouerPour(src, ids) {
  if (!src) return;
  if (!ids) return jouer(src, { tous: true });
  const AH = foundry.audio?.AudioHelper ?? globalThis.AudioHelper;
  const data = { src, volume: reglagesSons().volume, autoplay: true, loop: false };
  try {
    AH.play(data, false);
    const autres = ids.filter(id => id !== game.user.id);
    if (autres.length) AH.play(data, { recipients: autres });
  } catch (e) { console.warn(`${ID} | son`, e); }
}

/* -------------------------------------------------------------------------
   🔔 Message de l'Ordinateur
   ----------------------------------------------------------------------- */
export async function messageOrdinateur() {
  if (!mjSeul()) return null;
  const sons = sonsConnus();
  const content = `
    <label class="pord-bloc"><span>${loc("PORD.Outils.Texte")}</span>
      <textarea name="texte" rows="4" placeholder="${loc("PORD.Outils.TexteAide")}" autofocus></textarea></label>
    <div class="pord-bloc"><span>${loc("PORD.Outils.Pour")}</span>
      <label class="pord-outil-radio"><input type="radio" name="pour" value="tous" checked> ${loc("PORD.Outils.PourTous")}</label>
      <label class="pord-outil-radio"><input type="radio" name="pour" value="choix"> ${loc("PORD.Outils.PourChoix")}</label>
      ${casesJoueurs()}</div>
    <label class="pord-bloc"><span>${loc("PORD.Outils.Son")}</span>
      <select name="son">
        <option value="ding">${loc("PORD.Outils.SonCarillon")}</option>
        <option value="">${loc("PORD.Outils.SonAucun")}</option>
        ${sons.map(s => `<option value="${esc(s)}">${esc(nomFichier(s))}</option>`).join("")}
      </select></label>
    <label class="pord-outil-radio"><input type="checkbox" name="alerte"> ${loc("PORD.Outils.Alerte")}</label>`;
  const res = await fenetre({ titre: loc("PORD.Outils.Message"), icone: "fa-solid fa-bell", content, ok: "PORD.Outils.Envoyer" });
  if (!res || !String(res.texte ?? "").trim()) return null;
  const joueurs = res.pour === "choix" ? joueursDe(res) : null;
  if (joueurs && !joueurs.length) return ui.notifications.warn(loc("PORD.Outils.ChoisirJoueur"));
  const texte = esc(res.texte).replace(/\n/g, "<br>");
  const content2 = `<div class="pord-carte pord-outil-message ${res.alerte ? "grave" : ""}">
    <div class="pord-evt-tete"><span class="pord-oeil-mini"></span><span>${loc("PORD.Evt.Communique")}</span></div>
    <div class="pord-outil-texte">${texte}</div></div>`;
  const data = { speaker: ORDI(), content: content2, flags: { [ID]: { outil: "message" } } };
  let ids = null;
  if (joueurs) { ids = [...joueurs.map(u => u.id), ...game.users.filter(u => u.isGM).map(u => u.id)]; data.whisper = ids; }
  const son = res.son === "ding" ? DING : res.son;
  jouerPour(son, ids);
  return ChatMessage.create(data);
}

/* -------------------------------------------------------------------------
   ⚖️ Récompense / sanction
   ----------------------------------------------------------------------- */
export async function recompense() {
  if (!mjSeul()) return null;
  const l = L();
  const champ = (nom, label, aide, rac) => `
    <label class="pord-bloc pord-outil-champ"><span>${esc(label)}</span>
      <span class="pord-raccourcis">${rac.map(c => `<button type="button" data-pord-plus="${nom}" data-n="${c}" class="${c < 0 ? "moins" : "plus"}">${c > 0 ? "+" : "−"}${Math.abs(c)}</button>`).join("")}</span>
      <input type="number" name="${nom}" value="0" step="1">${aide ? `<small>${esc(aide)}</small>` : ""}</label>`;
  const content = `
    <p class="pord-aide">${loc("PORD.Outils.RecompenseAide")}</p>
    ${casesClarificateurs(selection())}
    ${champ("xp", l.champs.xp, "", [-50, -10, 10, 50, 100])}
    ${champ("aplomb", l.champs.moxie, "", [-1, 1, 2])}
    ${champ("etoiles", l.champs.flag, fmt("PORD.Outils.EtoilesAide", { n: ETOILES_MAX }), [-1, 1])}
    ${champ("sante", l.champs.health, loc("PORD.Outils.SanteAide"), [-1, 1])}
    <label class="pord-bloc"><span>${loc("PORD.XP.Motif")}</span><input type="text" name="raison" placeholder="${loc("PORD.XP.MotifAide")}"></label>`;
  const res = await fenetre({
    titre: loc("PORD.Outils.Recompense"), icone: "fa-solid fa-scale-balanced", content, ok: "PORD.Outils.Appliquer", largeur: 500,
    render: (event, dialog) => {
      const el = dialog?.element ?? dialog;
      el.querySelectorAll("[data-pord-plus]").forEach(b => b.addEventListener("click", () => {
        const i = el.querySelector(`input[name="${b.dataset.pordPlus}"]`);
        i.value = (Number(i.value) || 0) + Number(b.dataset.n);
      }));
    },
  });
  if (!res) return null;
  const cibles = ciblesDe(res);
  if (!cibles.length) return ui.notifications.warn(loc("PORD.Outils.ChoisirClarificateur"));
  const d = { xp: Number(res.xp) || 0, aplomb: Number(res.aplomb) || 0, etoiles: Number(res.etoiles) || 0, sante: Number(res.sante) || 0 };
  if (!d.xp && !d.aplomb && !d.etoiles && !d.sante) return null;
  for (const a of cibles) {
    const s = a.system, ch = {};
    if (d.xp) ch["system.xp"] = Math.max(0, s.xp + d.xp);
    if (d.aplomb) ch["system.moxie.value"] = s.moxie.value + d.aplomb;
    if (d.etoiles) ch["system.flag.value"] = s.flag.value + d.etoiles;
    if (d.sante) ch["system.health.value"] = s.health.value + d.sante;
    await a.update(ch, { pord: { raison: res.raison ?? "" } });
  }
  return cibles;
}

/* -------------------------------------------------------------------------
   ☠️ Clone suivant
   ----------------------------------------------------------------------- */
export async function cloneSuivant() {
  let cibles = selection();
  if (!cibles.length) {
    if (!game.user.isGM) cibles = game.user.character?.type === "clarificateur" ? [game.user.character] : [];
    else {
      const res = await fenetre({ titre: loc("PORD.Clone.Suivant"), icone: "fa-solid fa-person-rays", content: casesClarificateurs([]), ok: "PORD.Outils.Continuer" });
      if (!res) return null;
      cibles = ciblesDe(res);
    }
  }
  if (!cibles.length) return ui.notifications.warn(loc("PORD.Outils.ChoisirClarificateur"));
  for (const a of cibles) await dialogueClone(a);
  return cibles;
}

/* -------------------------------------------------------------------------
   📊 Rapport rapide
   ----------------------------------------------------------------------- */
export function carteRapport(liste) {
  const l = L();
  const lignes = liste.map(a => {
    const s = a.system;
    const acc = ACCREDITATIONS[s.accreditation] ?? ACCREDITATIONS.rouge;
    const etoiles = Array.from({ length: ETOILES_MAX }, (_, i) => `<i class="fa-solid fa-star ${i < s.flag.value ? "active" : ""}"></i>`).join("");
    const pastilles = Array.from({ length: s.moxie.max }, (_, i) => `<span class="${i < s.moxie.value ? "plein" : ""}"></span>`).join("");
    const clones = Array.from({ length: s.clonesMax }, (_, i) => `<span class="${i + 1 < s.clone ? "mort" : ""} ${i + 1 === s.clone ? "actuel" : ""}"></span>`).join("");
    return `<div class="pord-outil-rapport-ligne ${s.flag.value >= ETOILES_MAX ? "predecede" : ""}" style="--acc:${acc.couleur};--acc-texte:${acc.texte}">
      <img src="${esc(a.img)}" alt="">
      <div class="pord-outil-rapport-corps">
        <div><b>${esc(a.name)}</b> <span class="pord-badge">${esc(acc.label)}</span></div>
        <div><span class="pord-evt-etoiles">${etoiles}</span> <small>${esc(l.drapeau[s.flag.value] ?? "")} · ${esc(texteSeuil(6 - Math.min(4, s.flag.value)))}</small></div>
        <div><small>${esc(l.champs.moxie)}</small> <span class="pord-evt-pastilles">${pastilles}</span> <small>${s.moxie.value}/${s.moxie.max}</small></div>
        <div><small>${esc(l.champs.health)} : ${esc(l.sante[s.health.value] ?? s.health.value)} · ${esc(l.champs.xp)} : ${s.xp} · ${loc("PORD.Outils.Clone")} ${s.clone}/${s.clonesMax}</small>
          <span class="pord-clone-pastilles">${clones}</span></div>
      </div></div>`;
  }).join("");
  return `<div class="pord-carte pord-outil-rapport">
    <div class="pord-evt-tete"><span class="pord-oeil-mini"></span><span>${loc("PORD.Outils.Rapport")}</span></div>${lignes}</div>`;
}

export async function rapport() {
  if (!mjSeul()) return null;
  const content = `${casesClarificateurs(selection().length ? selection() : clarificateurs())}
    <div class="pord-bloc"><span>${loc("PORD.Outils.Pour")}</span>
      <label class="pord-outil-radio"><input type="radio" name="pour" value="moi" checked> ${loc("PORD.Outils.PourMoi")}</label>
      <label class="pord-outil-radio"><input type="radio" name="pour" value="tous"> ${loc("PORD.Outils.PourTous")}</label>
      <label class="pord-outil-radio"><input type="radio" name="pour" value="chacun"> ${loc("PORD.Outils.PourChacun")}</label></div>`;
  const res = await fenetre({ titre: loc("PORD.Outils.Rapport"), icone: "fa-solid fa-chart-column", content, ok: "PORD.Outils.Envoyer" });
  if (!res) return null;
  const cibles = ciblesDe(res);
  if (!cibles.length) return ui.notifications.warn(loc("PORD.Outils.ChoisirClarificateur"));
  const mj = game.users.filter(u => u.isGM).map(u => u.id);
  if (res.pour === "chacun") {
    for (const a of cibles) {
      const proprios = game.users.filter(u => !u.isGM && a.testUserPermission(u, "OWNER")).map(u => u.id);
      await ChatMessage.create({ speaker: ORDI(), content: carteRapport([a]), whisper: [...proprios, ...mj] });
    }
    return cibles;
  }
  const data = { speaker: ORDI(), content: carteRapport(cibles) };
  if (res.pour === "moi") data.whisper = mj;
  await ChatMessage.create(data);
  return cibles;
}

/* -------------------------------------------------------------------------
   🔒 Note privée (avec autodestruction possible)
   ----------------------------------------------------------------------- */
export async function notePrivee() {
  const content = `
    <div class="pord-bloc"><span>${loc("PORD.Outils.Destinataires")}</span>${casesJoueurs()}</div>
    <label class="pord-bloc"><span>${loc("PORD.Outils.Texte")}</span><textarea name="texte" rows="4" autofocus></textarea></label>
    <label class="pord-bloc"><span>${loc("PORD.Outils.Autodestruction")}</span>
      <select name="delai"><option value="0">${loc("PORD.Outils.Jamais")}</option>
      ${[30, 60, 120, 300].map(s => `<option value="${s}" ${s === 60 ? "selected" : ""}>${fmt("PORD.Outils.Secondes", { n: s })}</option>`).join("")}</select></label>
    <label class="pord-outil-radio"><input type="checkbox" name="anonyme" ${game.user.isGM ? "checked" : ""}> ${loc("PORD.Outils.SigneOrdinateur")}</label>`;
  const res = await fenetre({ titre: loc("PORD.Outils.Note"), icone: "fa-solid fa-lock", content, ok: "PORD.Outils.Envoyer" });
  if (!res || !String(res.texte ?? "").trim()) return null;
  const joueurs = joueursDe(res);
  if (!joueurs.length) return ui.notifications.warn(loc("PORD.Outils.ChoisirJoueur"));
  const delai = Number(res.delai) || 0;
  const content2 = `<div class="pord-carte pord-outil-note">
    <div class="pord-evt-tete"><i class="fa-solid fa-lock"></i><span>${loc("PORD.Outils.NoteTitre")}</span></div>
    <div class="pord-outil-texte">${esc(res.texte).replace(/\n/g, "<br>")}</div>
    ${delai ? `<div class="pord-outil-auto"><i class="fa-solid fa-fire"></i> ${fmt("PORD.Outils.AutoTexte", { n: delai })}</div>` : ""}</div>`;
  const ids = [...new Set([...joueurs.map(u => u.id), ...game.users.filter(u => u.isGM).map(u => u.id), game.user.id])];
  const msg = await ChatMessage.create({
    speaker: res.anonyme ? ORDI() : ChatMessage.getSpeaker(),
    content: content2, whisper: ids, flags: { [ID]: { outil: "note", autodestruction: delai ? Date.now() + delai * 1000 : 0 } },
  });
  if (delai && msg) setTimeout(() => msg.delete().catch(() => null), delai * 1000);
  return msg;
}

/** Au chargement, le MJ efface les notes dont le délai est passé (après un F5 par exemple). */
export function nettoyerNotes() {
  if (!game.user.isGM || game.users.activeGM?.id !== game.user.id) return;
  const now = Date.now();
  for (const m of game.messages.contents) {
    const t = m.flags?.[ID]?.autodestruction;
    if (!t) continue;
    if (t <= now) m.delete().catch(() => null);
    else setTimeout(() => m.delete().catch(() => null), t - now);
  }
}

export const outils = { messageOrdinateur, recompense, cloneSuivant, rapport, notePrivee, ouvrirConsole, clarificateurs };
