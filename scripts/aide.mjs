// Aide des macros : ouvrir le mode d'emploi sans lancer de macro.
//  1. Guide du système : journal « À lire d'abord » du compendium, page « Les macros de l'Ordinateur ».
//  2. Guide personnel (facultatif) : Data/paranoia-ordinateur-perso/macros/index.json peut nommer un fichier
//     « guide » = { "titre": "…", "pages": [{ "nom": "…", "html": "…" }] }. Le MJ actif en fait un journal
//     du monde (visible du MJ seul), réécrit quand le fichier change.
// Boutons « Aide des macros » : en haut de l'onglet Macros et dans le compendium des macros du système.
import { ID, loc, esc, empreinte } from "./commun.mjs";
import { DOSSIER_PERSO } from "./macros.mjs";

const JOURNAL_SYSTEME = "pordAideLireDabo";
const PAGE_MACROS = "pordAidePage0002";

/** Ouvre le journal du système sur la page des macros. */
export async function ouvrirAideSysteme() {
  const pack = game.packs.get(`${ID}.aide`);
  const journal = await pack?.getDocument(JOURNAL_SYSTEME);
  if (!journal) return ui.notifications.warn(loc("PORD.Aide.Introuvable"));
  return journal.sheet.render(true, { pageId: PAGE_MACROS });
}

/** Journal du guide personnel dans ce monde (ou undefined). */
export const journalPerso = () => game.journal.find(j => j.flags?.[ID]?.guidePerso);

/** Bouton « Aide des macros » : guide du système, ou choix entre les deux guides si le guide perso existe. */
export async function ouvrirAide() {
  const perso = game.user.isGM ? journalPerso() : null;
  if (!perso) return ouvrirAideSysteme();
  const choix = await foundry.applications.api.DialogV2.wait({
    window: { title: loc("PORD.Aide.Titre"), icon: "fa-solid fa-circle-question" },
    classes: ["pord", "pord-dialogue-mini"],
    position: { width: 420 },
    content: `<div class="pord-mini-form"><p class="pord-aide">${loc("PORD.Aide.Choix")}</p></div>`,
    rejectClose: false,
    buttons: [
      { action: "systeme", label: "PORD.Aide.Systeme", icon: "fa-solid fa-book", default: true },
      { action: "perso", label: esc(perso.name), icon: "fa-solid fa-book-bookmark" },
    ],
  });
  if (choix === "systeme") return ouvrirAideSysteme();
  if (choix === "perso") return perso.sheet.render(true);
  return null;
}

function bouton() {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pord-aide-macros";
  b.innerHTML = `<i class="fa-solid fa-circle-question"></i> ${loc("PORD.Aide.Bouton")}`;
  b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); ouvrirAide(); });
  return b;
}

/** Boutons d'aide dans l'onglet Macros et en tête du compendium des macros du système. */
export function brancherAide() {
  Hooks.on("renderMacroDirectory", (app, html) => {
    const el = html instanceof HTMLElement ? html : html?.[0];
    const zone = el?.querySelector(".header-actions");
    if (zone && !zone.querySelector(".pord-aide-macros")) zone.append(bouton());
  });
  Hooks.on("renderCompendium", (app, html) => {
    if (app.collection?.metadata?.id !== `${ID}.macros`) return;
    const el = html instanceof HTMLElement ? html : html?.[0];
    const zone = el?.querySelector(".window-content");
    if (!zone || zone.querySelector(".pord-aide-bandeau")) return;
    const d = document.createElement("div");
    d.className = "pord-aide-bandeau";
    d.innerHTML = `<p><i class="fa-solid fa-triangle-exclamation"></i> ${loc("PORD.Aide.Avertissement")}</p>`;
    d.append(bouton());
    zone.prepend(d);
  });
}

/** Lit le guide personnel (null s'il n'y en a pas). Format : { titre, pages: [{ nom, html }] }. */
export async function lireGuidePerso() {
  const base = foundry.utils.getRoute(DOSSIER_PERSO);
  try {
    const r = await fetch(`${base}/index.json?t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return null;
    const nom = (await r.json())?.guide;
    if (typeof nom !== "string" || !nom || nom.includes("/")) return null;
    const g = await fetch(`${base}/${nom}?t=${Date.now()}`, { cache: "no-store" });
    if (!g.ok) return null;
    const guide = await g.json();
    const pages = (guide?.pages ?? []).filter(p => p?.nom && typeof p.html === "string");
    return pages.length ? { titre: String(guide.titre || loc("PORD.Aide.TitrePerso")), pages } : null;
  } catch (e) {
    console.warn(`${ID} | guide perso`, e);
    return null;
  }
}

/** Crée ou met à jour le journal du guide personnel (MJ actif, à l'ouverture du monde). */
export async function installerGuidePerso() {
  const guide = await lireGuidePerso();
  if (!guide) return null;
  const empr = empreinte(JSON.stringify(guide));
  const pages = guide.pages.map((p, i) => ({
    name: String(p.nom), type: "text", sort: (i + 1) * 100000,
    title: { show: true, level: 1 }, text: { format: 1, content: p.html },
  }));
  const existant = journalPerso();
  if (existant) {
    if (existant.flags[ID].empreinte === empr) return existant;
    await existant.deleteEmbeddedDocuments("JournalEntryPage", existant.pages.map(p => p.id));
    await existant.update({ name: guide.titre, [`flags.${ID}.empreinte`]: empr });
    await existant.createEmbeddedDocuments("JournalEntryPage", pages);
    return existant;
  }
  return JournalEntry.create({
    name: guide.titre, pages, ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE },
    flags: { [ID]: { guidePerso: true, empreinte: empr } },
  });
}
