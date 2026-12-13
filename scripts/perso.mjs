// Réglages personnels automatiques.
// Si le MJ dépose un fichier Data/paranoia-ordinateur-perso/reglages.json (hors du système,
// jamais distribué), ses libellés, ses sons, sa banque de textes et son dossier de vidéos sont appliqués tout seuls à chaque monde
// qui n'a pas encore ses propres réglages. Un réglage déjà enregistré dans le monde n'est jamais écrasé.
import { ID } from "./commun.mjs";
import { nettoyer } from "./libelles.mjs";
import { nettoyerSons } from "./sons.mjs";
import { nettoyerVoix } from "./voix.mjs";
import { nettoyerBanque } from "./banque.mjs";

export const FICHIER_PERSO = "paranoia-ordinateur-perso/reglages.json";

/** Le réglage a-t-il déjà été enregistré dans ce monde ? */
export function dejaRegle(cle, valeur) {
  try {
    const st = game.settings.storage.get("world");
    const s = st?.getSetting?.(`${ID}.${cle}`) ?? st?.find?.(x => x.key === `${ID}.${cle}`);
    if (s) return true;
  } catch { /* stockage inaccessible : on se fie à la valeur */ }
  if (valeur && typeof valeur === "object") {
    if (cle === "libelles") return Object.keys(valeur).length > 0;
    if (cle === "banque") return Object.keys(valeur).length > 0;
    if (cle === "videos") return !!valeur.dossier;
    if (cle === "sons") return Object.values(valeur.evenements ?? {}).some(l => l?.length) || !!valeur.console;
  }
  return false;
}

/** Ce qu'il faut appliquer (pur, testable). */
export function aAppliquer(perso, etat) {
  const out = {};
  if (perso?.libelles && !etat.libelles) out.libelles = nettoyer(perso.libelles);
  if (perso?.sons && !etat.sons) out.sons = nettoyerSons(perso.sons);
  // banque : comme la voix, réappliquée si le fichier perso porte une version plus récente
  if (perso?.banque && (!etat.banque || (Number(perso.banque.version) || 0) > (Number(etat.versionBanque) || 0))) out.banque = nettoyerBanque(perso.banque);
  if (typeof perso?.videos?.dossier === "string" && perso.videos.dossier.trim() && !etat.videos) out.videos = { dossier: perso.videos.dossier.trim() };
  // voix : appliquée si le monde n'a rien, ou si le fichier perso porte une version plus récente
  if (perso?.voix && (!etat.voix || (Number(perso.voix.version) || 0) > (Number(etat.versionVoix) || 0))) out.voix = nettoyerVoix(perso.voix);
  return out;
}

export async function appliquerReglagesPerso() {
  if (!game.user.isGM) return;
  let perso;
  try {
    const url = foundry.utils.getRoute(FICHIER_PERSO);
    const r = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return;
    perso = await r.json();
  } catch { return; }
  const etat = {
    libelles: dejaRegle("libelles", game.settings.get(ID, "libelles")),
    sons: dejaRegle("sons", game.settings.get(ID, "sons")),
    banque: dejaRegle("banque", game.settings.get(ID, "banque")),
    versionBanque: game.settings.get(ID, "banque")?.version ?? 0,
    videos: dejaRegle("videos", game.settings.get(ID, "videos")),
    voix: dejaRegle("voix", null),
    versionVoix: game.settings.get(ID, "voix")?.version ?? 0,
  };
  const maj = aAppliquer(perso, etat);
  const faits = [];
  if (maj.libelles) { await game.settings.set(ID, "libelles", maj.libelles); faits.push(game.i18n.localize("PORD.Perso.Libelles")); }
  if (maj.sons) { await game.settings.set(ID, "sons", maj.sons); faits.push(game.i18n.localize("PORD.Perso.Sons")); }
  if (maj.banque) { await game.settings.set(ID, "banque", maj.banque); faits.push(game.i18n.localize("PORD.Perso.Banque")); }
  if (maj.videos) { await game.settings.set(ID, "videos", maj.videos); faits.push(game.i18n.localize("PORD.Perso.Videos")); }
  if (maj.voix) { await game.settings.set(ID, "voix", maj.voix); faits.push(game.i18n.localize("PORD.Perso.Voix")); }
  if (faits.length) ui.notifications.info(game.i18n.format("PORD.Perso.Appliques", { quoi: faits.join(", ") }));
}
