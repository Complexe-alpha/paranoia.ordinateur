// Outils « textes » du MJ : 📢 Bulletin de l'Ordinateur, 🎖️ Corrections / Félicitations, 🔒 Note privée.
// Les textes viennent de la banque (banque.mjs), modifiable par le MJ ; la voix est celle du système (voix.mjs).
import { ID, loc, fmt, esc } from "./commun.mjs";
import { lignes, lireLigne, texteEffet, apercu, NAV_HTML, brancherNavigation, noterVu, modifierListe } from "./banque.mjs";
import {
  L, ORDI, idsMJ, clarificateurs, proprietaires, selection, mjSeul, casesClarificateurs, ciblesDe,
  choixVoix, drapeauxVoix, fenetre, elementDe, appliquerEffets, choixPour, POUR_PRIVE,
} from "./outils-ui.mjs";

const br = s => esc(s).replace(/\n/g, "<br>");
const pareil = (a, b) => String(a ?? "").replace(/\s+/g, " ").trim() === String(b ?? "").replace(/\s+/g, " ").trim();

/** Drapeaux de lecture d'un texte de la banque. Si sa ligne porte un enregistrement (« | son: … ») et que
 *  le texte n'a pas été modifié, l'enregistrement est joué (son du message) au lieu de la voix du navigateur. */
function lecture(choix, cat, idx, texteEnvoye, texteLu = texteEnvoye) {
  const ligne = cat && idx !== "" && idx != null ? lireLigne(lignes(cat)[Number(idx)]) : null;
  if (choix === "voix" && ligne?.son && pareil(ligne.texte, texteEnvoye)) {
    return { sound: ligne.son, drapeaux: drapeauxVoix("silence", texteLu) };
  }
  return { sound: null, drapeaux: drapeauxVoix(choix, texteLu) };
}
const hasard = l => l[Math.floor(Math.random() * l.length)];
const q = (el, nom) => el.querySelector(`[name="${nom}"]`);

/** Carte de tchat commune aux outils textes. */
function carte({ classe = "", icone, titre, sous = "", corps, pied = "" }) {
  return `<div class="pord-carte pord-outil-texte-carte ${classe}">
    <div class="pord-evt-tete"><i class="${icone}"></i><span>${esc(titre)}</span></div>
    ${sous ? `<div class="pord-outil-sous">${esc(sous)}</div>` : ""}
    <div class="pord-outil-texte">${corps}</div>
    ${pied ? `<div class="pord-outil-auto">${pied}</div>` : ""}</div>`;
}

/* -------------------------------------------------------------------------
   📢 Bulletin de l'Ordinateur
   ----------------------------------------------------------------------- */
const GENRES = {
  decret: "fa-solid fa-scroll",
  avis: "fa-solid fa-crosshairs",
  alerte: "fa-solid fa-triangle-exclamation",
  bonheur: "fa-solid fa-face-smile",
  rappel: "fa-solid fa-hand-point-up",
};
const catGenre = g => `bulletin.${g}`;

export async function bulletin() {
  if (!mjSeul()) return null;
  const optGenre = `<option value="">${loc("PORD.Bulletin.TousGenres")}</option>`
    + Object.keys(GENRES).map(g => `<option value="${g}">${loc(`PORD.Bulletin.Genre.${g}`)} (${lignes(catGenre(g)).length})</option>`).join("");
  const content = `
    <label class="pord-bloc"><span>${loc("PORD.Bulletin.GenreTitre")}</span><select name="genre">${optGenre}</select></label>
    <div class="pord-bloc"><span>${loc("PORD.Banque.Numero")}</span>${NAV_HTML()}</div>
    <label class="pord-bloc"><span>${loc("PORD.Bulletin.Titre")}</span><input type="text" name="titre"></label>
    <label class="pord-bloc"><span>${loc("PORD.Banque.TexteModifiable")}</span><textarea name="texte" rows="4"></textarea></label>
    <input type="hidden" name="cat"><input type="hidden" name="idx">
    ${choixPour()}
    ${choixVoix("voix")}`;
  const res = await fenetre({
    titre: loc("PORD.Bulletin.Nom"), icone: "fa-solid fa-bullhorn", content, ok: "PORD.Bulletin.Diffuser", largeur: 620,
    render: (event, dialog) => {
      const el = elementDe(dialog);
      const recharger = brancherNavigation(el, {
        textes: () => {
          const g = q(el, "genre").value;
          return (g ? [g] : Object.keys(GENRES)).flatMap(x => lignes(catGenre(x)).map((t, i) => [catGenre(x), i, apercu(lireLigne(t).texte)]));
        },
        afficher: (cat, i) => {
          const g = cat.split(".")[1];
          q(el, "titre").value = loc(`PORD.Bulletin.Genre.${g}`).toUpperCase();
          q(el, "texte").value = lireLigne(lignes(cat)[i]).texte;
          q(el, "cat").value = cat; q(el, "idx").value = i;
        },
        aModifier: () => q(el, "cat").value || catGenre(q(el, "genre").value || "decret"),
      });
      q(el, "genre").addEventListener("change", recharger);
      recharger();
    },
  });
  if (!res) return null;
  const texte = String(res.texte ?? "").trim();
  if (!texte) return ui.notifications.warn(loc("PORD.Outils.TexteVide"));
  const genre = String(res.cat ?? "").split(".")[1];
  const moi = res.pour === "moi";
  const lu = lecture(res.voix, res.cat, res.idx, texte);
  const heure = new Date().toLocaleTimeString(game.i18n.lang, { hour: "2-digit", minute: "2-digit" });
  const data = {
    speaker: ORDI(),
    content: carte({
      classe: `pord-outil-bulletin ${genre === "alerte" ? "grave" : ""}`, icone: GENRES[genre] ?? "fa-solid fa-bullhorn",
      titre: String(res.titre ?? "").trim() || loc("PORD.Bulletin.Nom"),
      sous: fmt("PORD.Bulletin.Sous", { cycle: 100 + Math.floor(Math.random() * 900), heure }) + (moi ? ` · ${loc("PORD.Outils.Apercu")}` : ""),
      corps: br(texte),
    }),
    flags: { [ID]: { outil: "bulletin", ...lu.drapeaux } },
  };
  if (lu.sound) data.sound = lu.sound;
  if (moi) data.whisper = idsMJ();
  if (res.cat) await noterVu(res.cat, Number(res.idx), 12);
  return ChatMessage.create(data);
}

/* -------------------------------------------------------------------------
   🎖️ Corrections / Félicitations (débriefing)
   ----------------------------------------------------------------------- */
const MODES = {
  decor: { icone: "fa-solid fa-building", effet: false },
  correction: { icone: "fa-solid fa-screwdriver-wrench", effet: true },
  felicitation: { icone: "fa-solid fa-medal", effet: true },
};

export async function corrections() {
  if (!mjSeul()) return null;
  const l = L();
  const liste = clarificateurs();
  if (!liste.length) return ui.notifications.warn(loc("PORD.Outils.AucunClarificateur"));
  const choisi = selection()[0]?.id;
  const champ = (nom, label) => `<label class="pord-outil-effet"><span>${esc(label)}</span><input type="number" name="${nom}" value="0" step="1"></label>`;
  const content = `
    <div class="pord-bloc"><span>${loc("PORD.Corrections.Tirer")}</span><div class="pord-outil-ligne">
      ${Object.keys(MODES).map((m, i) => `<label class="pord-outil-radio"><input type="radio" name="mode" value="${m}" ${i === 0 ? "checked" : ""}> <i class="${MODES[m].icone}"></i> ${loc(`PORD.Banque.Cat.${m}`)}</label>`).join("")}</div></div>
    <label class="pord-bloc" data-si-effet><span>${loc("PORD.Corrections.Clarificateur")}</span><select name="acteur">
      ${liste.map(a => `<option value="${a.id}" ${a.id === choisi ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
    <div class="pord-bloc"><span>${loc("PORD.Banque.Numero")}</span>${NAV_HTML()}</div>
    <label class="pord-bloc"><span>${loc("PORD.Banque.TexteModifiable")}</span><textarea name="texte" rows="3"></textarea></label>
    <input type="hidden" name="idx">
    <div class="pord-bloc" data-si-effet><span>${loc("PORD.Corrections.Effet")}</span><div class="pord-outil-ligne">
      ${champ("xp", l.champs.xp)}${champ("reserve", l.champs.moxie)}${champ("etoiles", l.champs.flag)}</div>
      <label class="pord-outil-radio"><input type="checkbox" name="appliquer" checked> ${loc("PORD.Corrections.Appliquer")}</label></div>
    ${choixPour(POUR_PRIVE)}
    ${choixVoix("voix")}`;
  const res = await fenetre({
    titre: loc("PORD.Corrections.Nom"), icone: "fa-solid fa-medal", content, ok: "PORD.Corrections.Annoncer", largeur: 620,
    render: (event, dialog) => {
      const el = elementDe(dialog);
      const mode = () => el.querySelector("[name=mode]:checked")?.value ?? "decor";
      const recharger = brancherNavigation(el, {
        textes: () => lignes(mode()).map((t, i) => [mode(), i, apercu(lireLigne(t).texte)]),
        afficher: (cat, i) => {
          const { texte, effet } = lireLigne(lignes(cat)[i], l.champs);
          q(el, "texte").value = texte; q(el, "idx").value = i;
          for (const k of ["xp", "reserve", "etoiles"]) q(el, k).value = effet[k];
        },
        aModifier: mode,
      });
      const changerMode = () => {
        el.querySelectorAll("[data-si-effet]").forEach(x => { x.hidden = !MODES[mode()].effet; });
        recharger();
      };
      el.querySelectorAll("[name=mode]").forEach(x => x.addEventListener("change", changerMode));
      changerMode();
    },
  });
  if (!res) return null;
  const texte = String(res.texte ?? "").trim();
  if (!texte) return ui.notifications.warn(loc("PORD.Outils.TexteVide"));
  const mode = MODES[res.mode] ? res.mode : "decor";
  const acteur = MODES[mode].effet ? game.actors.get(res.acteur) : null;
  const effet = acteur ? { xp: Number(res.xp) || 0, reserve: Number(res.reserve) || 0, etoiles: Number(res.etoiles) || 0 } : {};
  const resume = texteEffet(effet, l.champs);
  const titre = loc(`PORD.Corrections.Titre.${mode}`);
  const lu = lecture(res.voix, mode, res.idx, texte, acteur ? `${titre} : ${acteur.name}. ${texte}` : texte);

  const data = {
    speaker: ORDI(),
    content: carte({
      classe: `pord-outil-debriefing ${mode}`, icone: MODES[mode].icone, titre,
      sous: (acteur?.name ?? loc("PORD.Corrections.Salle")) + (res.pour === "moi" ? ` · ${loc("PORD.Outils.Apercu")}` : ""),
      corps: br(texte) + (resume ? `<div class="pord-outil-effet-resume">${esc(resume)}</div>` : ""),
    }),
    flags: { [ID]: { outil: "debriefing", ...lu.drapeaux } },
  };
  if (lu.sound) data.sound = lu.sound;
  if (res.pour === "moi") data.whisper = idsMJ();
  else if (res.pour === "prive" && acteur) {
    const joueurs = proprietaires(acteur);
    if (!joueurs.length) ui.notifications.warn(fmt("PORD.Outils.PasDeJoueur", { nom: acteur.name }));
    data.whisper = [...joueurs.map(u => u.id), ...idsMJ()];
  }
  if (res.idx !== "") await noterVu(mode, Number(res.idx), 6);
  const msg = await ChatMessage.create(data);
  // Effet appliqué après la carte : l'annonce de la fiche (XP, étoiles…) suit dans le tchat
  // Si l'Ordinateur vient de parler, l'annonce de la fiche reste muette (pas deux voix l'une sur l'autre)
  if (acteur && res.appliquer && res.pour !== "moi") await appliquerEffets(acteur, effet, `${titre} : ${texte}`, { muet: res.voix === "voix" });
  return msg;
}

/* -------------------------------------------------------------------------
   🔒 Note privée (modèles, cercle de surveillance, autodestruction)
   ----------------------------------------------------------------------- */
const MODELES = ["libre", "cercle", "societe", "rumeur", "ordi"];
const EXPEDITEURS = ["anonyme", "societe", "ordi", "autre", "moi"];
const DELAIS = [30, 60, 120, 300];

/** Remplace {X} (le suivant dans le cercle) et {Y} (un autre au hasard) (pur, testable). */
export function remplirModele(texte, { suivant, autre }) {
  const nom = n => n ?? loc("PORD.Note.Quelquun");
  return String(texte ?? "").replaceAll("{X}", nom(suivant)).replaceAll("{Y}", nom(autre));
}

/** Suivant de chaque destinataire dans un cercle (le dernier surveille le premier) (pur, testable). */
export function cercle(ids) {
  return Object.fromEntries(ids.map((id, i) => [id, ids[(i + 1) % ids.length]]));
}

/** Mélange une copie d'une liste (pur si `hasard` est fourni). */
export function melanger(l, hasardFn = Math.random) {
  const out = [...l];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(hasardFn() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export async function notePrivee() {
  const gm = game.user.isGM;
  const content = `
    <div class="pord-bloc"><span>${loc("PORD.Outils.Destinataires")}</span>${casesClarificateurs(selection(), { joueur: true })}</div>
    <div class="pord-bloc"><span>${loc("PORD.Note.Modele")}</span><div class="pord-outil-nav">
      <select name="modele">${MODELES.map(m => `<option value="${m}">${loc(`PORD.Note.Modeles.${m}`)}</option>`).join("")}</select>
      <button type="button" data-note="autre" title="${loc("PORD.Note.AutreAide")}"><i class="fa-solid fa-dice"></i> ${loc("PORD.Note.Autre")}</button>
      ${gm ? `<button type="button" data-note="modifier" title="${loc("PORD.Banque.ModifierAide")}"><i class="fa-solid fa-pen-to-square"></i></button>` : ""}</div></div>
    <label class="pord-bloc"><span>${loc("PORD.Note.DeLaPart")}</span><div class="pord-outil-nav">
      <select name="de">${EXPEDITEURS.map(d => `<option value="${d}">${loc(`PORD.Note.De.${d}`)}</option>`).join("")}</select>
      <input type="text" name="autre" placeholder="${loc("PORD.Note.AutreNom")}"></div></label>
    <label class="pord-bloc"><span>${loc("PORD.Note.Message")}</span><textarea name="texte" rows="4" autofocus></textarea>
      <small>${loc("PORD.Note.Jokers")}</small></label>
    <div class="pord-outil-ligne">
      <label class="pord-outil-radio"><input type="checkbox" name="carillon" checked> ${loc("PORD.Note.Carillon")}</label>
      <label class="pord-bloc pord-outil-court"><span>${loc("PORD.Outils.Autodestruction")}</span>
        <select name="delai"><option value="0">${loc("PORD.Outils.Jamais")}</option>
        ${DELAIS.map(s => `<option value="${s}" ${s === 60 ? "selected" : ""}>${fmt("PORD.Outils.Secondes", { n: s })}</option>`).join("")}</select></label></div>
    ${gm ? `<p class="pord-aide">${loc("PORD.Note.CercleAide")}</p>` : ""}`;
  const res = await fenetre({
    titre: loc("PORD.Outils.Note"), icone: "fa-solid fa-lock", content, ok: "PORD.Outils.Envoyer", largeur: 600,
    boutons: gm ? [{ action: "cercle", label: "PORD.Note.Cercle", icon: "fa-solid fa-eye" }] : [],
    render: (event, dialog) => {
      const el = elementDe(dialog);
      let n = -1;
      const remplir = (suivant = false) => {
        const m = q(el, "modele").value;
        if (m === "libre") { q(el, "texte").value = ""; q(el, "de").value = "anonyme"; return; }
        const l = lignes(`note.${m}`);
        n = suivant ? (n + 1) % l.length : Math.floor(Math.random() * l.length);
        q(el, "texte").value = l[n] ?? "";
        q(el, "de").value = m === "ordi" ? "ordi" : m === "societe" ? "societe" : "anonyme";
      };
      q(el, "modele").addEventListener("change", () => remplir());
      el.querySelector("[data-note=autre]").addEventListener("click", () => remplir(true));
      el.querySelector("[data-note=modifier]")?.addEventListener("click", async () => {
        const m = q(el, "modele").value;
        if (m === "libre") return ui.notifications.warn(loc("PORD.Note.ChoisirModele"));
        if (await modifierListe(`note.${m}`)) remplir();
      });
    },
  });
  if (!res) return null;
  if (res._action === "cercle") return envoyerCercle(res);
  const texte = String(res.texte ?? "").trim();
  if (!texte) return ui.notifications.warn(loc("PORD.Outils.TexteVide"));
  const dest = ciblesDe(res);
  if (!dest.length) return ui.notifications.warn(loc("PORD.Outils.ChoisirClarificateur"));
  const suivants = cercle(dest.map(a => a.id));
  const envois = dest.map(a => ({ acteur: a, texte: remplirModele(texte, autour(a, suivants[a.id], dest)) }));
  return envoyerNotes(envois, res);
}

/** Noms pour {X} et {Y} : le suivant parmi les destinataires, un autre Clarificateur au hasard. */
function autour(acteur, idSuivant, groupe) {
  const autres = clarificateurs().filter(a => a.id !== acteur.id);
  return {
    suivant: idSuivant && idSuivant !== acteur.id ? game.actors.get(idSuivant)?.name : null,
    autre: autres.length ? hasard(groupe.length > 1 ? groupe.filter(a => a.id !== acteur.id) : autres).name : null,
  };
}

/** Cercle de surveillance : chacun des cochés (sinon tous ceux qui ont un joueur) surprend le suivant. */
async function envoyerCercle(res) {
  let groupe = ciblesDe(res);
  if (groupe.length < 2) groupe = clarificateurs().filter(a => proprietaires(a).length);
  if (groupe.length < 2) return ui.notifications.warn(loc("PORD.Note.CercleTrop"));
  groupe = melanger(groupe);
  const suivants = cercle(groupe.map(a => a.id));
  const textes = melanger(lignes("note.cercle"));
  const envois = groupe.map((a, i) => ({ acteur: a, texte: remplirModele(textes[i % textes.length], autour(a, suivants[a.id], groupe)) }));
  await envoyerNotes(envois, { ...res, de: "anonyme" });
  // Récapitulatif pour le MJ seul : qui surveille qui
  const ordre = [...groupe, groupe[0]].map(a => esc(a.name)).join(" → ");
  return ChatMessage.create({ speaker: ORDI(), whisper: idsMJ(), content: carte({ icone: "fa-solid fa-eye", titre: loc("PORD.Note.CercleRecap"), corps: ordre }) });
}

/** Une carte par destinataire, visible par ses joueurs, le MJ et l'expéditeur. */
async function envoyerNotes(envois, res) {
  const delai = Number(res.delai) || 0;
  const sansJoueur = [];
  const messages = [];
  for (const { acteur, texte } of envois) {
    const joueurs = proprietaires(acteur);
    if (!joueurs.length) sansJoueur.push(acteur.name);
    const de = EXPEDITEURS.includes(res.de) ? res.de : "anonyme";
    const exp = de === "societe" ? (acteur.system.secrets?.secretSociety || loc("PORD.Note.De.societe"))
      : de === "autre" ? (String(res.autre ?? "").trim() || loc("PORD.Note.De.anonyme"))
      : de === "moi" ? game.user.name : loc(`PORD.Note.De.${de}`);
    const msg = await ChatMessage.create({
      speaker: de === "ordi" ? ORDI() : de === "moi" ? ChatMessage.getSpeaker() : { alias: loc("PORD.Note.Chiffre") },
      whisper: [...new Set([...joueurs.map(u => u.id), ...idsMJ(), game.user.id])],
      content: carte({
        classe: "pord-outil-note", icone: "fa-solid fa-lock", titre: loc("PORD.Outils.NoteTitre"),
        sous: `${fmt("PORD.Note.Pour", { nom: acteur.name })} · ${fmt("PORD.Note.DeQui", { nom: exp })}`,
        corps: br(texte),
        pied: delai ? `<i class="fa-solid fa-fire"></i> ${fmt("PORD.Outils.AutoTexte", { n: delai })}` : "",
      }),
      flags: { [ID]: { outil: "note", autodestruction: delai ? Date.now() + delai * 1000 : 0, carillon: !!res.carillon } },
    });
    if (delai && msg) setTimeout(() => msg.delete().catch(() => null), delai * 1000);
    messages.push(msg);
  }
  ui.notifications.info(fmt("PORD.Note.Envoyees", { n: envois.length, noms: envois.map(e => e.acteur.name).join(", ") }));
  if (sansJoueur.length) ui.notifications.warn(fmt("PORD.Outils.PasDeJoueur", { nom: sansJoueur.join(", ") }), { permanent: true });
  return messages;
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

/* -------------------------------------------------------------------------
   📨 Message au MJ : le joueur chuchote au MJ seul (question, action secrète, rapport de trahison…)
   ----------------------------------------------------------------------- */
const OBJETS_MJ = ["question", "action", "trahison", "confidence", "libre"];

/** Clarificateur qui « parle » : jeton sélectionné, sinon personnage du joueur (null si aucun). */
function expediteurMJ() {
  const a = canvas?.tokens?.controlled?.[0]?.actor ?? game.user.character;
  return a?.type === "clarificateur" ? a : null;
}

export async function messageMJ() {
  const acteur = expediteurMJ();
  const content = `
    <p class="pord-aide">${loc("PORD.MessageMJ.Intro")}</p>
    <label class="pord-bloc"><span>${loc("PORD.MessageMJ.Objet")}</span>
      <select name="objet">${OBJETS_MJ.map(o => `<option value="${o}">${loc(`PORD.MessageMJ.Objets.${o}`)}</option>`).join("")}</select></label>
    <label class="pord-bloc"><span>${loc("PORD.Note.Message")}</span><textarea name="texte" rows="5" autofocus></textarea></label>
    <div class="pord-outil-ligne"><label class="pord-outil-radio"><input type="checkbox" name="urgent"> ${loc("PORD.MessageMJ.Urgent")}</label></div>
    <p class="pord-aide">${fmt("PORD.MessageMJ.Signe", { nom: acteur?.name ?? game.user.name })}</p>`;
  const res = await fenetre({ titre: loc("PORD.MessageMJ.Nom"), icone: "fa-solid fa-envelope", content, ok: "PORD.Outils.Envoyer", largeur: 520 });
  if (!res) return null;
  const texte = String(res.texte ?? "").trim();
  if (!texte) return ui.notifications.warn(loc("PORD.Outils.TexteVide"));
  const objet = OBJETS_MJ.includes(res.objet) ? res.objet : "libre";
  const de = acteur ? `${game.user.name} (${acteur.name})` : game.user.name;
  const msg = await ChatMessage.create({
    speaker: { alias: loc("PORD.Note.Chiffre") },
    whisper: [...new Set([...idsMJ(), game.user.id])],
    content: carte({
      classe: "pord-outil-note", icone: "fa-solid fa-envelope", titre: loc("PORD.MessageMJ.Titre"),
      sous: `${fmt("PORD.Note.DeQui", { nom: de })} · ${loc(`PORD.MessageMJ.Objets.${objet}`)}${res.urgent ? ` · ${loc("PORD.MessageMJ.UrgentMot")}` : ""}`,
      corps: br(texte),
    }),
    flags: { [ID]: { outil: "messagemj", carillon: !!res.urgent } },
  });
  if (game.users.some(u => u.isGM && u.active)) ui.notifications.info(loc("PORD.MessageMJ.Envoye"));
  else ui.notifications.warn(loc("PORD.MessageMJ.MJAbsent"));
  return msg;
}
