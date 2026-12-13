// Voix de l'Ordinateur : synthèse vocale du navigateur de chaque participant.
// Un « Message de l'Ordinateur » marqué voix est lu à voix haute chez ceux qui le voient
// (toute la table, ou seulement les joueurs visés et le MJ), après le carillon si demandé.
import { ID, DING } from "./commun.mjs";

const loc = k => game.i18n.localize(k);
const esc = s => foundry.utils.escapeHTML?.(String(s ?? "")) ?? String(s ?? "");
export const DELAI_CARILLON = 1300;

/** Réglages de voix bornés (pur, testable). */
export function nettoyerVoix(v = {}) {
  const n = (x, min, max, def) => { const y = Number(x); return Number.isFinite(y) ? Math.min(max, Math.max(min, y)) : def; };
  const out = { nom: String(v.nom ?? "").trim(), vitesse: n(v.vitesse, 0.5, 2, 1), hauteur: n(v.hauteur, 0, 2, 1) };
  if (Number.isInteger(v.version)) out.version = v.version;
  return out;
}

/** Choisit une voix : la première dont le nom contient un des noms donnés (« Eloise, Denise » = par ordre
 *  de préférence), sinon la première voix française (pur, testable). */
export function choisirVoix(voix, nom) {
  const liste = voix ?? [];
  for (const cherche of String(nom ?? "").toLowerCase().split(",").map(x => x.trim()).filter(Boolean)) {
    const v = liste.find(x => x.name?.toLowerCase().includes(cherche));
    if (v) return v;
  }
  return liste.find(x => /^fr/i.test(x.lang ?? "")) ?? null;
}

const reglages = () => nettoyerVoix(game.settings.get(ID, "voix"));

function voixDisponibles() {
  const s = globalThis.speechSynthesis;
  if (!s) return Promise.resolve([]);
  const v = s.getVoices();
  if (v.length) return Promise.resolve(v);
  return new Promise(res => {
    const fin = () => res(s.getVoices());
    s.addEventListener?.("voiceschanged", fin, { once: true });
    setTimeout(fin, 1500);
  });
}

/** Lit un texte avec la voix de l'Ordinateur, ici seulement. */
export async function parler(texte, r = reglages()) {
  const s = globalThis.speechSynthesis;
  const t = String(texte ?? "").trim();
  if (!s || !t) return;
  const u = new SpeechSynthesisUtterance(t);
  const v = choisirVoix(await voixDisponibles(), r.nom);
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "fr-FR";
  u.rate = r.vitesse;
  u.pitch = r.hauteur;
  u.volume = Math.min(1, Math.max(0, game.settings.get(ID, "sons")?.volume ?? 0.8) * 1.25);
  s.speak(u);
}

function carillon() {
  const AH = foundry.audio?.AudioHelper ?? globalThis.AudioHelper;
  try { AH.play({ src: DING, volume: game.settings.get(ID, "sons")?.volume ?? 0.8, autoplay: true, loop: false }, false); }
  catch (e) { console.warn(`${ID} | carillon`, e); }
}

/** Carillon (option) puis lecture, chez ce participant. */
export function annonceVocale({ texte, carillon: avecCarillon = true, voix = true }) {
  if (!game.settings.get(ID, "voixEcoute")) return;
  if (avecCarillon) carillon();
  if (voix) setTimeout(() => parler(texte), avecCarillon ? DELAI_CARILLON : 0);
}

/** Fenêtre de réglage : choix de la voix, vitesse, hauteur, essai.
 *  registerMenu exige une sous-classe d'ApplicationV2 : on garde la classe, mais render ouvre un DialogV2. */
export class FenetreVoix extends foundry.applications.api.ApplicationV2 {
  render() { ouvrirFenetreVoix(); return this; }
}

export async function ouvrirFenetreVoix() {
  {
    const r = reglages();
    const voix = await voixDisponibles();
    const fr = voix.filter(v => /^fr/i.test(v.lang)), autres = voix.filter(v => !/^fr/i.test(v.lang));
    const choisie = r.nom ? choisirVoix(voix, r.nom) : null;
    const opt = v => `<option value="${esc(v.name)}" ${choisie?.name === v.name ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`;
    const content = `<div class="pord-mini-form">
      <p class="pord-aide">${loc("PORD.Voix.Aide")}</p>
      <label class="pord-bloc"><span>${loc("PORD.Voix.Voix")}</span><select name="nom">
        <option value="">${loc("PORD.Voix.Auto")}</option>
        ${fr.length ? `<optgroup label="Français">${fr.map(opt).join("")}</optgroup>` : ""}
        ${autres.length ? `<optgroup label="…">${autres.map(opt).join("")}</optgroup>` : ""}</select></label>
      <label class="pord-bloc"><span>${loc("PORD.Voix.Vitesse")}</span><input type="number" name="vitesse" min="0.5" max="2" step="0.05" value="${r.vitesse}"></label>
      <label class="pord-bloc"><span>${loc("PORD.Voix.Hauteur")}</span><input type="number" name="hauteur" min="0" max="2" step="0.05" value="${r.hauteur}"></label>
      <button type="button" data-pord-essai><i class="fa-solid fa-play"></i> ${loc("PORD.Voix.Essai")}</button>
      ${voix.length ? "" : `<p class="pord-aide">${loc("PORD.Voix.AucuneVoix")}</p>`}</div>`;
    // la version est gardée : un choix fait ici n'est jamais écrasé par le fichier perso
    const lire = form => nettoyerVoix({ ...new foundry.applications.ux.FormDataExtended(form).object, version: r.version });
    const res = await foundry.applications.api.DialogV2.wait({
      window: { title: loc("PORD.Voix.Titre"), icon: "fa-solid fa-microphone" },
      classes: ["pord", "pord-dialogue-mini", "pord-outil"], position: { width: 460 },
      content, rejectClose: false,
      render: (event, dialog) => {
        const el = dialog?.element ?? dialog;
        el.querySelector("[data-pord-essai]")?.addEventListener("click", () => {
          globalThis.speechSynthesis?.cancel();
          parler(loc("PORD.Voix.Phrase"), lire(el.querySelector("form")));
        });
      },
      buttons: [
        { action: "ok", label: "PORD.Libelles.Enregistrer", icon: "fa-solid fa-check", default: true, callback: (e, b) => lire(b.form) },
        { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
      ],
    });
    if (res && typeof res === "object") {
      await game.settings.set(ID, "voix", res);
      ui.notifications.info(loc("PORD.Voix.Enregistree"));
    }
  }
}

export function enregistrerVoix() {
  game.settings.register(ID, "voix", { scope: "world", config: false, type: Object, default: nettoyerVoix() });
  game.settings.register(ID, "voixEcoute", {
    name: "PORD.Voix.Ecoute", hint: "PORD.Voix.EcouteAide",
    scope: "client", config: true, type: Boolean, default: true,
  });
  game.settings.registerMenu(ID, "voixMenu", {
    name: "PORD.Voix.Titre", label: "PORD.Voix.Bouton", hint: "PORD.Voix.Aide",
    icon: "fa-solid fa-microphone", type: FenetreVoix, restricted: true,
  });
  // Chaque participant qui reçoit le message l'entend (le tchat décide déjà qui le voit).
  Hooks.on("createChatMessage", msg => {
    const f = msg.flags?.[ID];
    if (f?.outil !== "message" || !(f.voix || f.carillon)) return;
    if (!msg.visible) return;
    annonceVocale({ texte: f.texte, carillon: !!f.carillon, voix: !!f.voix });
  });
}
