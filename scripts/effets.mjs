// Effets plein écran (image animée, SVG ou autre) montrés chez chaque participant qui reçoit
// un message du tchat marqué flags[ID].effet = { src, duree }. L'effet s'affiche dans la « couche
// supérieure » du navigateur (popover) : au-dessus de toute l'interface, hors du tchat.
// Il ne se rejoue pas au rechargement (seulement les messages de moins de 20 s).
// Une vidéo (.mp4, .webm…) se joue avec son propre son et se ferme toute seule à la fin.
import { ID } from "./commun.mjs";

export const FRAICHEUR = 20_000;
export const EXTENSIONS_VIDEO = [".mp4", ".webm", ".m4v", ".ogv"];
/** Le fichier est-il une vidéo ? (pur, testable ; ignore un éventuel « ?v=… ») */
export const estVideo = src => EXTENSIONS_VIDEO.some(e => String(src ?? "").toLowerCase().split("?")[0].endsWith(e));

/** Faut-il montrer l'effet de ce message ? (pur, testable) */
export function effetAMontrer(msg, maintenant = Date.now()) {
  const f = msg?.flags?.[ID]?.effet;
  if (!f?.src || typeof f.src !== "string") return null;
  if (msg.visible === false) return null;
  if (msg.timestamp && maintenant - msg.timestamp > FRAICHEUR) return null;
  // Image : 15 s au plus. Vidéo : fermée à sa fin, au plus tard après 2 minutes.
  const video = estVideo(f.src);
  const max = video ? 120_000 : 15_000;
  return { src: f.src, video, duree: Math.min(max, Math.max(500, Number(f.duree) || (video ? max : 4500))) };
}

/** Montre un effet plein écran ici seulement. Clic ou Échap : couper. */
export function montrerEffet({ src, duree = 4500, video = estVideo(src) } = {}) {
  if (!src) return null;
  document.getElementById("pord-effet")?.remove();
  const div = document.createElement("div");
  div.id = "pord-effet";
  div.className = "pord-effet";
  div.title = game.i18n?.localize?.("PORD.Effet.Couper") ?? "";
  const media = document.createElement(video ? "video" : "img");
  if (video) {
    div.classList.add("video");
    Object.assign(media, { autoplay: true, playsInline: true });
    media.volume = Math.min(1, Math.max(0, game.settings.get(ID, "sons")?.volume ?? 0.8));
    media.addEventListener("ended", () => couper());
    media.addEventListener("error", () => couper());
  } else media.alt = "";
  media.src = src;
  div.append(media);
  const couper = () => {
    document.removeEventListener("keydown", touche, true);
    if (video) media.pause();
    try { div.hidePopover?.(); } catch { /* déjà fermé */ }
    div.remove();
  };
  const touche = e => { if (e.key === "Escape") { e.stopPropagation(); couper(); } };
  div.addEventListener("click", couper);
  document.addEventListener("keydown", touche, true);
  document.body.append(div);
  if (typeof div.showPopover === "function") {
    div.setAttribute("popover", "manual");
    try { div.showPopover(); } catch { /* repli : position fixe */ }
  }
  setTimeout(couper, duree + 150);
  return div;
}

export function enregistrerEffets() {
  Hooks.on("createChatMessage", msg => {
    const e = effetAMontrer(msg);
    if (e) montrerEffet(e);
  });
}
