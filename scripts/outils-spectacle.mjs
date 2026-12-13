// Outils « spectacle » du MJ : 💥 Désintégration et 📺 Messages vidéo.
// Les deux passent par l'effet plein écran du système (effets.mjs) : chaque destinataire du message
// voit l'animation ou la vidéo, qui se ferme toute seule (fin, clic ou Échap) et ne se rejoue pas au rechargement.
import { ID, CHEMIN, loc, fmt, esc } from "./commun.mjs";
import { dialogueClone } from "./dialogues.mjs";
import { estVideo, EXTENSIONS_VIDEO } from "./effets.mjs";
import { ORDI, idsMJ, clarificateurs, selection, mjSeul, fenetre, elementDe, choixPour } from "./outils-ui.mjs";

const ZAP = `${CHEMIN}/sounds/zap.ogg`;
const DUREE_DESINTEGRATION = 4200;
const EXTENSIONS_VIGNETTE = [".webp", ".jpg", ".jpeg", ".png"];
const FP = () => foundry.applications.apps.FilePicker.implementation;

/* -------------------------------------------------------------------------
   💥 Désintégration
   ----------------------------------------------------------------------- */

/** Animation SVG (dessin original) : éclair, faisceau qui balaie l'écran, poussière, nom du citoyen. Pur, testable. */
export function svgDesintegration(nom, titre) {
  // Échappement XML propre au SVG (il doit rester valide hors de Foundry, dans une URL data:)
  const t = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const grains = Array.from({ length: 36 }, (_, i) => {
    const x = 520 + ((i * 97) % 560), y = 260 + ((i * 53) % 380), dx = ((i * 37) % 200) - 100, r = 3 + (i % 4);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? "#ff3b2f" : "#ffd84a"}" opacity="0">
      <animate attributeName="opacity" values="0;1;0" keyTimes="0;.3;1" begin="${(1.1 + (i % 9) * 0.05).toFixed(2)}s" dur="1.4s" fill="freeze"/>
      <animateTransform attributeName="transform" type="translate" from="0 0" to="${dx} ${-120 - (i % 5) * 30}" begin="1.1s" dur="1.6s" fill="freeze"/></circle>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<rect width="1600" height="900" fill="#000" opacity="0"><animate attributeName="opacity" values="0;.55;.55;0" keyTimes="0;.1;.85;1" dur="4.2s" fill="freeze"/></rect>
<rect width="1600" height="900" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;.9;0" keyTimes="0;.15;1" begin=".05s" dur=".45s" fill="freeze"/></rect>
<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.05;.8;1" begin=".1s" dur="1.5s" fill="freeze"/>
  <rect x="-200" y="405" width="420" height="90" fill="#ff1a1a" opacity=".85"><animate attributeName="x" from="-420" to="1600" begin=".1s" dur="1.3s" fill="freeze"/></rect>
  <rect x="-200" y="438" width="420" height="24" fill="#fff"><animate attributeName="x" from="-420" to="1600" begin=".1s" dur="1.3s" fill="freeze"/></rect></g>
<g fill="#ffd84a" opacity="0"><animate attributeName="opacity" values="0;1;0" keyTimes="0;.2;1" begin=".9s" dur="1s" fill="freeze"/>
  <polygon points="800,330 830,420 920,450 830,480 800,570 770,480 680,450 770,420"/></g>
${grains}
<g opacity="0" font-family="Arial Black, Arial, sans-serif" font-weight="900" text-anchor="middle">
  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" begin="1.4s" dur="2.8s" fill="freeze"/>
  <rect x="300" y="380" width="1000" height="150" fill="#8f0e15" stroke="#fff" stroke-width="6"/>
  <text x="800" y="445" font-size="44" fill="#fff">${t(titre)}</text>
  <text x="800" y="505" font-size="52" fill="#ffd84a">${t(nom)}</text></g></svg>`;
}

const srcSvg = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export async function desintegration() {
  if (!mjSeul()) return null;
  const liste = clarificateurs();
  if (!liste.length) return ui.notifications.warn(loc("PORD.Outils.AucunClarificateur"));
  const choisi = selection()[0]?.id;
  const content = `
    <label class="pord-bloc"><span>${loc("PORD.Corrections.Clarificateur")}</span><select name="acteur">
      ${liste.map(a => `<option value="${a.id}" ${a.id === choisi ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
    <label class="pord-bloc"><span>${loc("PORD.XP.Motif")}</span><input type="text" name="raison" placeholder="${loc("PORD.Desintegration.MotifAide")}"></label>
    ${choixPour()}
    <label class="pord-outil-radio"><input type="checkbox" name="bruit" checked> ${loc("PORD.Desintegration.Bruit")}</label>
    <label class="pord-outil-radio"><input type="checkbox" name="clone" checked> ${loc("PORD.Desintegration.Clone")}</label>`;
  const res = await fenetre({ titre: loc("PORD.Desintegration.Nom"), icone: "fa-solid fa-burst", content, ok: "PORD.Desintegration.Feu" });
  if (!res) return null;
  const acteur = game.actors.get(res.acteur);
  if (!acteur) return null;
  const titre = loc("PORD.Desintegration.Titre");
  const raison = String(res.raison ?? "").trim();
  const data = {
    speaker: ORDI(),
    content: `<div class="pord-carte pord-outil-texte-carte pord-outil-desintegration grave">
      <div class="pord-evt-tete"><i class="fa-solid fa-burst"></i><span>${esc(titre)}</span></div>
      <div class="pord-outil-texte"><b>${esc(acteur.name)}</b>${raison ? `<br>${esc(raison)}` : ""}</div></div>`,
    flags: { [ID]: { outil: "desintegration", effet: { src: srcSvg(svgDesintegration(acteur.name, titre)), duree: DUREE_DESINTEGRATION } } },
  };
  if (res.bruit) data.sound = ZAP;
  if (res.pour === "moi") data.whisper = idsMJ();
  const msg = await ChatMessage.create(data);
  // Le clone suivant, une fois l'animation passée (le MJ peut encore annuler dans la fenêtre)
  if (res.clone && res.pour !== "moi") {
    await new Promise(r => setTimeout(r, DUREE_DESINTEGRATION));
    await dialogueClone(acteur);
  }
  return msg;
}

/* -------------------------------------------------------------------------
   📺 Messages vidéo
   ----------------------------------------------------------------------- */

export function enregistrerVideos() {
  game.settings.register(ID, "videos", { scope: "world", config: false, type: Object, default: { dossier: "" } });
}

/** « fin-de-mission.mp4 » → « Fin de mission » (pur, testable). */
export function titreVideo(chemin) {
  const nom = decodeURIComponent(String(chemin ?? "").split("/").pop()).replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return nom.charAt(0).toUpperCase() + nom.slice(1);
}

/** Associe à chaque vidéo une vignette de même nom, s'il y en a une (pur, testable). */
export function videosDuDossier(fichiers) {
  const base = f => f.replace(/\.[^./]+$/, "").toLowerCase();
  const vignettes = new Map(fichiers.filter(f => EXTENSIONS_VIGNETTE.some(e => f.toLowerCase().endsWith(e))).map(f => [base(f), f]));
  return fichiers.filter(estVideo).sort((a, b) => a.localeCompare(b))
    .map(src => ({ src, titre: titreVideo(src), vignette: vignettes.get(base(src)) ?? null }));
}

async function lireDossier(dossier) {
  if (!dossier) return [];
  try {
    const r = await FP().browse("data", dossier, { extensions: [...EXTENSIONS_VIDEO, ...EXTENSIONS_VIGNETTE] });
    return videosDuDossier(r.files ?? []);
  } catch (e) {
    console.warn(`${ID} | vidéos`, e);
    ui.notifications.warn(fmt("PORD.Videos.DossierIntrouvable", { dossier }));
    return [];
  }
}

async function diffuserVideo(v, { pour, legende }) {
  const texte = String(legende ?? "").trim();
  const data = {
    speaker: ORDI(),
    content: `<div class="pord-carte pord-outil-texte-carte pord-outil-video">
      <div class="pord-evt-tete"><i class="fa-solid fa-tv"></i><span>${esc(v.titre)}</span></div>
      ${texte ? `<div class="pord-outil-texte">${esc(texte)}</div>` : ""}</div>`,
    flags: { [ID]: { outil: "video", effet: { src: v.src } } },
  };
  if (pour === "moi") data.whisper = idsMJ();
  return ChatMessage.create(data);
}

export async function messagesVideo() {
  if (!mjSeul()) return null;
  let dossier = game.settings.get(ID, "videos")?.dossier ?? "";
  let videos = await lireDossier(dossier);
  const grille = () => videos.length
    ? `<div class="pord-outil-videos">${videos.map((v, i) => `<button type="button" class="pord-outil-vignette" data-video="${i}" title="${esc(v.src)}">
        ${v.vignette ? `<img src="${esc(v.vignette)}" alt="">` : `<video src="${esc(v.src)}#t=0.5" muted preload="metadata"></video>`}
        <span>${esc(v.titre)}</span></button>`).join("")}</div>`
    : `<p class="pord-aide">${loc(dossier ? "PORD.Videos.Aucune" : "PORD.Videos.ChoisirDossier")}</p>`;
  const content = `
    <div class="pord-bloc"><span>${loc("PORD.Videos.Dossier")}</span><div class="pord-outil-nav">
      <input type="text" name="dossier" value="${esc(dossier)}" readonly>
      <button type="button" data-videos="dossier"><i class="fa-solid fa-folder-open"></i> ${loc("PORD.Videos.Choisir")}</button></div></div>
    <div data-videos="grille">${grille()}</div>
    <label class="pord-bloc"><span>${loc("PORD.Videos.Legende")}</span><input type="text" name="legende" placeholder="${loc("PORD.Videos.LegendeAide")}"></label>
    ${choixPour()}
    <p class="pord-aide">${loc("PORD.Videos.Aide")}</p>`;
  return fenetre({
    titre: loc("PORD.Videos.Nom"), icone: "fa-solid fa-tv", content, ok: "PORD.Videos.Fermer", largeur: 640, annuler: false,
    render: (event, dialog) => {
      const el = elementDe(dialog);
      const valeur = nom => el.querySelector(`[name="${nom}"]:checked, input[name="${nom}"][type="text"]`)?.value;
      const brancher = () => el.querySelectorAll("[data-video]").forEach(b => b.addEventListener("click", async () => {
        await diffuserVideo(videos[Number(b.dataset.video)], { pour: valeur("pour"), legende: valeur("legende") });
      }));
      el.querySelector("[data-videos=dossier]").addEventListener("click", () => new (FP())({
        type: "folder", current: dossier,
        callback: async p => {
          dossier = p;
          el.querySelector("[name=dossier]").value = p;
          await game.settings.set(ID, "videos", { dossier: p });
          videos = await lireDossier(p);
          el.querySelector("[data-videos=grille]").innerHTML = grille();
          brancher();
        },
      }).browse());
      brancher();
    },
  });
}
