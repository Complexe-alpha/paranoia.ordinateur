// Outils du MJ (l'Ordinateur), appelés par les macros du compendium « Macros de l'Ordinateur ».
// Tout passe par la classe d'acteur : mêmes bornes, mêmes droits, mêmes annonces que la fiche.
import { ID, ACCREDITATIONS, texteSeuil, loc, fmt, esc } from "./commun.mjs";
import { ETOILES_MAX } from "./regles.mjs";
import { ouvrirConsole } from "./sons.mjs";
import { dialogueClone } from "./dialogues.mjs";
import {
  L, ORDI, idsMJ, clarificateurs, proprietaires, selection, mjSeul, casesClarificateurs, ciblesDe,
  casesJoueurs, joueursDe, fenetre, elementDe, appliquerEffets,
} from "./outils-ui.mjs";
import { bulletin, corrections, notePrivee } from "./outils-textes.mjs";

/* -------------------------------------------------------------------------
   🔔 Message de l'Ordinateur
   ----------------------------------------------------------------------- */
export async function messageOrdinateur() {
  if (!mjSeul()) return null;
  const content = `
    <label class="pord-bloc"><span>${loc("PORD.Outils.Texte")}</span>
      <textarea name="texte" rows="4" placeholder="${loc("PORD.Outils.TexteAide")}" autofocus></textarea></label>
    <div class="pord-bloc"><span>${loc("PORD.Outils.Pour")}</span>
      <label class="pord-outil-radio"><input type="radio" name="pour" value="tous" checked> ${loc("PORD.Outils.PourTous")}</label>
      <label class="pord-outil-radio"><input type="radio" name="pour" value="choix"> ${loc("PORD.Outils.PourChoix")}</label>
      ${casesJoueurs()}</div>
    <label class="pord-outil-radio"><input type="checkbox" name="voix" checked> ${loc("PORD.Outils.Voix")}</label>
    <label class="pord-outil-radio"><input type="checkbox" name="carillon" checked> ${loc("PORD.Outils.Carillon")}</label>
    <label class="pord-outil-radio"><input type="checkbox" name="alerte"> ${loc("PORD.Outils.Alerte")}</label>`;
  const res = await fenetre({ titre: loc("PORD.Outils.Message"), icone: "fa-solid fa-bell", content, ok: "PORD.Outils.Envoyer" });
  if (!res || !String(res.texte ?? "").trim()) return null;
  const joueurs = res.pour === "choix" ? joueursDe(res) : null;
  if (joueurs && !joueurs.length) return ui.notifications.warn(loc("PORD.Outils.ChoisirJoueur"));
  const texte = esc(res.texte).replace(/\n/g, "<br>");
  const content2 = `<div class="pord-carte pord-outil-message ${res.alerte ? "grave" : ""}">
    <div class="pord-evt-tete"><span class="pord-oeil-mini"></span><span>${loc("PORD.Evt.Communique")}</span></div>
    <div class="pord-outil-texte">${texte}</div></div>`;
  // Le son est joué par chaque destinataire à la réception (voix.mjs) : carillon puis lecture du texte.
  const data = { speaker: ORDI(), content: content2,
    flags: { [ID]: { outil: "message", texte: String(res.texte).trim(), voix: !!res.voix, carillon: !!res.carillon } } };
  if (joueurs) data.whisper = [...joueurs.map(u => u.id), ...idsMJ()];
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
    ${champ("reserve", l.champs.moxie, "", [-1, 1, 2])}
    ${champ("etoiles", l.champs.flag, fmt("PORD.Outils.EtoilesAide", { n: ETOILES_MAX }), [-1, 1])}
    ${champ("sante", l.champs.health, loc("PORD.Outils.SanteAide"), [-1, 1])}
    <label class="pord-bloc"><span>${loc("PORD.XP.Motif")}</span><input type="text" name="raison" placeholder="${loc("PORD.XP.MotifAide")}"></label>`;
  const res = await fenetre({
    titre: loc("PORD.Outils.Recompense"), icone: "fa-solid fa-scale-balanced", content, ok: "PORD.Outils.Appliquer", largeur: 500,
    render: (event, dialog) => {
      const el = elementDe(dialog);
      el.querySelectorAll("[data-pord-plus]").forEach(b => b.addEventListener("click", () => {
        const i = el.querySelector(`input[name="${b.dataset.pordPlus}"]`);
        i.value = (Number(i.value) || 0) + Number(b.dataset.n);
      }));
    },
  });
  if (!res) return null;
  const cibles = ciblesDe(res);
  if (!cibles.length) return ui.notifications.warn(loc("PORD.Outils.ChoisirClarificateur"));
  const d = { xp: Number(res.xp) || 0, reserve: Number(res.reserve) || 0, etoiles: Number(res.etoiles) || 0, sante: Number(res.sante) || 0 };
  if (!Object.values(d).some(Boolean)) return null;
  for (const a of cibles) await appliquerEffets(a, d, res.raison ?? "");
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
  const mj = idsMJ();
  if (res.pour === "chacun") {
    for (const a of cibles) {
      await ChatMessage.create({ speaker: ORDI(), content: carteRapport([a]), whisper: [...proprietaires(a).map(u => u.id), ...mj] });
    }
    return cibles;
  }
  const data = { speaker: ORDI(), content: carteRapport(cibles) };
  if (res.pour === "moi") data.whisper = mj;
  await ChatMessage.create(data);
  return cibles;
}

export const outils = { messageOrdinateur, recompense, cloneSuivant, rapport, notePrivee, bulletin, corrections, ouvrirConsole, clarificateurs };
