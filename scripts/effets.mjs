// Effets plein écran (image animée, SVG ou autre) montrés chez chaque participant qui reçoit
// un message du tchat marqué flags[ID].effet = { src, duree }. L'effet s'affiche dans la « couche
// supérieure » du navigateur (popover) : au-dessus de toute l'interface, hors du tchat.
// Il ne se rejoue pas au rechargement (seulement les messages de moins de 20 s).
import { ID } from "./commun.mjs";

export const FRAICHEUR = 20_000;

/** Faut-il montrer l'effet de ce message ? (pur, testable) */
export function effetAMontrer(msg, maintenant = Date.now()) {
  const f = msg?.flags?.[ID]?.effet;
  if (!f?.src || typeof f.src !== "string") return null;
  if (msg.visible === false) return null;
  if (msg.timestamp && maintenant - msg.timestamp > FRAICHEUR) return null;
  return { src: f.src, duree: Math.min(15_000, Math.max(500, Number(f.duree) || 4500)) };
}

/** Montre un effet plein écran ici seulement. Clic ou Échap : couper. */
export function montrerEffet({ src, duree = 4500 } = {}) {
  if (!src) return null;
  document.getElementById("pord-effet")?.remove();
  const div = document.createElement("div");
  div.id = "pord-effet";
  div.className = "pord-effet";
  div.title = game.i18n?.localize?.("PORD.Effet.Couper") ?? "";
  const img = document.createElement("img");
  img.src = src; img.alt = "";
  div.append(img);
  const couper = () => {
    document.removeEventListener("keydown", touche, true);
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
