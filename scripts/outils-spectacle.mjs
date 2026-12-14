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

/** Animation SVG (dessin original) : la page rougit derrière un rayon laser vertical qui balaie tout l'écran,
 *  deux éclairs, puis le nom du citoyen et le titre qui clignote. Animée en CSS (fonctionne dans une <img>). Pur, testable. */
export function svgDesintegration(nom, titre) {
  // Échappement XML propre au SVG (il doit rester valide hors de Foundry, dans une URL data:)
  const t = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const ligne1 = String(nom ?? "").toUpperCase();
  // Taille du nom selon sa longueur ; au-delà de la largeur de l'écran, on comprime
  const taille = Math.round(Math.max(56, Math.min(140, 1450 / (Math.max(1, ligne1.length) * 0.55))));
  const serrer = ligne1.length * taille * 0.62 > 1480 ? ' textLength="1480" lengthAdjust="spacingAndGlyphs"' : "";
  const T = DUREE_DESINTEGRATION / 1000;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<defs>
<filter id="h" x="-200%" y="-10%" width="500%" height="120%"><feGaussianBlur stdDeviation="22"/></filter>
<pattern id="l" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="3" fill="#000" opacity=".35"/></pattern>
</defs>
<style>
*{animation-duration:${T}s;animation-fill-mode:both;animation-timing-function:linear}
.tout{animation-name:tout}@keyframes tout{0%,82%{opacity:1}100%{opacity:0}}
.f1{animation-name:f1}@keyframes f1{0%{opacity:0}2%{opacity:.95}9%,100%{opacity:0}}
.f2{animation-name:f2}@keyframes f2{0%,29%{opacity:0}31%{opacity:.85}38%,100%{opacity:0}}
.ray{animation-name:ray;animation-timing-function:cubic-bezier(.55,0,.45,1)}@keyframes ray{0%,6%{transform:translateX(-250px)}30%,100%{transform:translateX(1850px)}}
.tr{transform-origin:0 0;animation-name:tr;animation-timing-function:cubic-bezier(.55,0,.45,1)}@keyframes tr{0%,6%{transform:scaleX(0)}30%,100%{transform:scaleX(1)}}
.tx{transform-box:fill-box;transform-origin:center;animation-name:tx}
@keyframes tx{0%,30%{opacity:0;transform:scale(1.7)}34%{opacity:1;transform:scale(1)}36%{transform:translate(-14px,4px)}38%{transform:translate(10px,-3px)}40%{transform:translate(-5px,0)}42%,100%{opacity:1;transform:none}}
.cl{animation-name:cl;animation-timing-function:steps(1)}@keyframes cl{0%,45%{opacity:1}48%{opacity:.25}51%,60%{opacity:1}62%{opacity:.4}64%,100%{opacity:1}}
</style>
<g class="tout">
<g class="tr"><rect width="1600" height="900" fill="#b00000" opacity=".42"/><rect width="1600" height="900" fill="url(#l)"/></g>
<g class="ray">
<rect x="-90" y="-40" width="180" height="980" fill="#ff0000" filter="url(#h)"/>
<rect x="-34" y="-40" width="68" height="980" fill="#ff2a2a"/>
<rect x="-11" y="-40" width="22" height="980" fill="#fff"/>
<rect x="-400" y="430" width="400" height="6" fill="#ff5050" opacity=".8"/><rect x="-260" y="210" width="260" height="3" fill="#fff" opacity=".7"/><rect x="-320" y="690" width="320" height="4" fill="#ff8080" opacity=".7"/>
</g>
<rect class="f1" width="1600" height="900" fill="#fff"/>
<rect class="f2" width="1600" height="900" fill="#ff1010"/>
<g class="tx">
<rect x="-60" y="290" width="1720" height="330" fill="#000" opacity=".78"/>
<rect x="-60" y="290" width="1720" height="8" fill="#ffd400"/><rect x="-60" y="612" width="1720" height="8" fill="#ffd400"/>
<text x="800" y="${420 + Math.round(taille / 3)}" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="${taille}" fill="#ffe600" stroke="#000" stroke-width="4" letter-spacing="4"${serrer}>${t(ligne1)}</text>
<text class="cl" x="800" y="585" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="120" fill="#ff2020" stroke="#fff" stroke-width="3" letter-spacing="10" textLength="1400" lengthAdjust="spacingAndGlyphs">${t(titre)}</text>
</g>
</g></svg>`;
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
